import path from 'path';
import { prisma } from '../config/database.js';
import {
  deleteAssetFromCloudinary,
  isCloudinaryConfigured,
  uploadMediaToCloudinary,
} from '../config/cloudinary.js';
import { removeTempFile } from '../middleware/uploadMiddleware.js';
import { ApiError } from '../utils/ApiError.js';

const TYPE_TO_MIMES = {
  jpeg: ['image/jpeg', 'image/jpg'],
  png: ['image/png'],
  webp: ['image/webp'],
  gif: ['image/gif'],
};

function getSafeDisplayFilename(originalName = 'image') {
  const base = path.basename(String(originalName)).replace(/[^\w.-]/g, '_');
  return base.slice(0, 200) || 'image';
}

function getOrderBy(sort = 'newest') {
  switch (sort) {
    case 'oldest':
      return { createdAt: 'asc' };
    case 'largest':
      return { size: 'desc' };
    case 'name':
      return { filename: 'asc' };
    case 'newest':
    default:
      return { createdAt: 'desc' };
  }
}

export async function listUserMedia(userId, query = {}) {
  const page = Number(query.page) || 1;
  const limit = Math.min(Number(query.limit) || 12, 50);
  const skip = (page - 1) * limit;
  const search = (query.search || '').trim();
  const typeFilter = query.type && TYPE_TO_MIMES[query.type] ? TYPE_TO_MIMES[query.type] : null;

  const where = {
    userId,
    ...(search ? { filename: { contains: search, mode: 'insensitive' } } : {}),
    ...(typeFilter ? { mimeType: { in: typeFilter } } : {}),
  };

  const [total, items] = await Promise.all([
    prisma.media.count({ where }),
    prisma.media.findMany({
      where,
      skip,
      take: limit,
      orderBy: getOrderBy(query.sort),
      select: {
        id: true,
        filename: true,
        url: true,
        mimeType: true,
        size: true,
        width: true,
        height: true,
        altText: true,
        createdAt: true,
      },
    }),
  ]);

  return {
    media: items,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function getUserMediaById(userId, mediaId) {
  const item = await prisma.media.findUnique({ where: { id: mediaId } });
  if (!item) {
    throw new ApiError(404, 'Media item not found.', 'MEDIA_NOT_FOUND');
  }
  if (item.userId !== userId) {
    throw new ApiError(403, 'You do not have permission to access this media.', 'FORBIDDEN');
  }
  return {
    id: item.id,
    filename: item.filename,
    url: item.url,
    mimeType: item.mimeType,
    size: item.size,
    width: item.width,
    height: item.height,
    altText: item.altText,
    createdAt: item.createdAt,
  };
}

export async function uploadUserMedia(userId, file, altText = '') {
  if (!file) {
    throw new ApiError(400, 'Please select an image file to upload.', 'FILE_REQUIRED');
  }

  try {
    if (!isCloudinaryConfigured()) {
      throw new ApiError(
        503,
        'Image upload service (Cloudinary) is not configured on the server yet.',
        'CLOUDINARY_NOT_CONFIGURED'
      );
    }

    const uploaded = await uploadMediaToCloudinary(file.path, userId);

    const record = await prisma.media.create({
      data: {
        userId,
        filename: getSafeDisplayFilename(file.originalname),
        url: uploaded.url,
        publicId: uploaded.publicId,
        mimeType: file.mimetype,
        size: file.size,
        width: uploaded.width,
        height: uploaded.height,
        altText: altText ? String(altText).trim().slice(0, 300) : null,
      },
      select: {
        id: true,
        filename: true,
        url: true,
        mimeType: true,
        size: true,
        width: true,
        height: true,
        altText: true,
        createdAt: true,
      },
    });

    return record;
  } finally {
    await removeTempFile(file.path);
  }
}

export async function deleteUserMedia(userId, userRole, mediaId) {
  const item = await prisma.media.findUnique({ where: { id: mediaId } });
  if (!item) {
    throw new ApiError(404, 'Media item not found.', 'MEDIA_NOT_FOUND');
  }
  if (item.userId !== userId && userRole !== 'ADMIN') {
    throw new ApiError(403, 'You do not have permission to delete this media.', 'FORBIDDEN');
  }

  await prisma.media.delete({ where: { id: mediaId } });
  await deleteAssetFromCloudinary(item.publicId);
}
