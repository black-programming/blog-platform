import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import multer from 'multer';
import { fileURLToPath } from 'url';
import { ApiError } from '../utils/ApiError.js';
import { hasValidImageSignature } from '../utils/fileSignature.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOADS_DIR = path.resolve(__dirname, '../../uploads');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const ALLOWED_MIME_TYPES = new Map([
  ['image/jpeg', '.jpg'],
  ['image/jpg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
]);

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    // Never trust original filename — generate a random safe filename
    const ext = ALLOWED_MIME_TYPES.get(file.mimetype) || '.img';
    cb(null, `upload_${crypto.randomBytes(16).toString('hex')}${ext}`);
  },
});

const fileFilter = (_req, file, cb) => {
  if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
    return cb(
      new ApiError(
        400,
        'Unsupported file type. Only JPG, JPEG, PNG, and WebP images are allowed.',
        'INVALID_FILE_TYPE'
      )
    );
  }
  return cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 1,
  },
});

function createSingleImageMiddleware(fieldName) {
  return (req, res, next) => {
    upload.single(fieldName)(req, res, async (err) => {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return next(
            new ApiError(400, 'Image size must not exceed 5 MB.', 'FILE_TOO_LARGE')
          );
        }
        return next(new ApiError(400, err.message, 'UPLOAD_ERROR'));
      }
      if (err) {
        return next(err);
      }
      if (req.file) {
        const validSig = await hasValidImageSignature(req.file.path, { allowGif: false });
        if (!validSig) {
          await removeTempFile(req.file.path);
          return next(
            new ApiError(
              400,
              'Uploaded file content does not match a valid JPG, PNG, or WebP image.',
              'INVALID_FILE_SIGNATURE'
            )
          );
        }
      }
      return next();
    });
  };
}

const MEDIA_MIME_TYPES = new Map([
  ['image/jpeg', '.jpg'],
  ['image/jpg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
  ['image/gif', '.gif'],
]);

const mediaStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = MEDIA_MIME_TYPES.get(file.mimetype) || '.img';
    cb(null, `media_${crypto.randomBytes(16).toString('hex')}${ext}`);
  },
});

const mediaUpload = multer({
  storage: mediaStorage,
  fileFilter: (_req, file, cb) => {
    if (!MEDIA_MIME_TYPES.has(file.mimetype)) {
      return cb(
        new ApiError(
          400,
          'Unsupported file type. Only JPG, JPEG, PNG, WebP, and GIF images are allowed.',
          'INVALID_FILE_TYPE'
        )
      );
    }
    return cb(null, true);
  },
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 1,
  },
});

export function mediaUploadMiddleware(req, res, next) {
  mediaUpload.single('file')(req, res, async (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return next(new ApiError(400, 'Image size must not exceed 5 MB.', 'FILE_TOO_LARGE'));
      }
      return next(new ApiError(400, err.message, 'UPLOAD_ERROR'));
    }
    if (err) return next(err);
    if (req.file) {
      const validSig = await hasValidImageSignature(req.file.path, { allowGif: true });
      if (!validSig) {
        await removeTempFile(req.file.path);
        return next(
          new ApiError(
            400,
            'Uploaded file content does not match a valid JPG, PNG, WebP, or GIF image.',
            'INVALID_FILE_SIGNATURE'
          )
        );
      }
    }
    return next();
  });
}

export const avatarUploadMiddleware = createSingleImageMiddleware('avatar');
export const coverUploadMiddleware = createSingleImageMiddleware('cover');

export async function removeTempFile(filePath) {
  if (!filePath) return;
  try {
    await fs.promises.unlink(filePath);
  } catch {
    // Ignore cleanup errors if file is already removed
  }
}
