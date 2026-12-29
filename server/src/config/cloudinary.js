import { v2 as cloudinary } from 'cloudinary';
import { env } from './env.js';

export function isCloudinaryConfigured() {
  return Boolean(
    env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET
  );
}

if (isCloudinaryConfigured()) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

export async function uploadAvatarToCloudinary(filePath, userId) {
  const result = await cloudinary.uploader.upload(filePath, {
    folder: 'blogsphere/avatars',
    public_id: `avatar_${userId}_${Date.now()}`,
    resource_type: 'image',
    transformation: [
      { width: 400, height: 400, crop: 'fill', gravity: 'face' },
      { quality: 'auto', fetch_format: 'auto' },
    ],
  });

  return {
    url: result.secure_url,
    publicId: result.public_id,
  };
}

export async function uploadCoverToCloudinary(filePath, userId) {
  const result = await cloudinary.uploader.upload(filePath, {
    folder: 'blogsphere/covers',
    public_id: `cover_${userId}_${Date.now()}`,
    resource_type: 'image',
    transformation: [
      { width: 1600, height: 900, crop: 'limit' },
      { quality: 'auto', fetch_format: 'auto' },
    ],
  });

  return {
    url: result.secure_url,
    publicId: result.public_id,
  };
}

export async function uploadMediaToCloudinary(filePath, userId) {
  const result = await cloudinary.uploader.upload(filePath, {
    folder: 'blogsphere/media',
    public_id: `media_${userId}_${Date.now()}`,
    resource_type: 'image',
    transformation: [
      { width: 1920, crop: 'limit' },
      { quality: 'auto', fetch_format: 'auto' },
    ],
  });

  return {
    url: result.secure_url,
    publicId: result.public_id,
    width: result.width || null,
    height: result.height || null,
  };
}

export async function deleteAvatarFromCloudinary(publicId) {
  return deleteAssetFromCloudinary(publicId);
}

export async function deleteAssetFromCloudinary(publicId) {
  if (!publicId || !isCloudinaryConfigured()) return;
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
  } catch (error) {
    console.warn('[cloudinary] Failed to delete asset:', error.message);
  }
}
