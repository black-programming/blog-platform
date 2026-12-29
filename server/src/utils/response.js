export function sendSuccess(res, statusCode, message, data = {}) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
}

export function sendError(res, statusCode, message, errors = []) {
  return res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
}

function normalizeSocialLinks(raw) {
  if (!raw || typeof raw !== 'object') {
    return { linkedin: '', github: '', twitter: '' };
  }
  return {
    linkedin: typeof raw.linkedin === 'string' ? raw.linkedin : '',
    github: typeof raw.github === 'string' ? raw.github : '',
    twitter: typeof raw.twitter === 'string' ? raw.twitter : '',
  };
}

/**
 * Private-safe profile for the authenticated user (excludes password & internal fields).
 */
export function sanitizeUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    username: user.username,
    email: user.email,
    avatar: user.avatar,
    bio: user.bio,
    website: user.website || '',
    location: user.location || '',
    socialLinks: normalizeSocialLinks(user.socialLinks),
    role: user.role,
    isVerified: user.isVerified,
    isActive: user.isActive,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

/**
 * Public-safe author profile (never exposes email, role, or account flags).
 */
export function sanitizePublicUser(user) {
  if (!user) return null;
  return {
    name: user.name,
    username: user.username,
    avatar: user.avatar,
    bio: user.bio,
    website: user.website || '',
    location: user.location || '',
    socialLinks: normalizeSocialLinks(user.socialLinks),
    isVerified: user.isVerified,
    createdAt: user.createdAt,
  };
}
