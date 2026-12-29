import { body, param, query } from 'express-validator';

export const uuidParam = (name = 'id') => [
  param(name).isUUID().withMessage(`Invalid ${name}.`),
];

export const paginationQuery = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 50 }).toInt(),
];

export const updateUserStatusValidator = [
  ...uuidParam('id'),
  body('isActive').isBoolean().withMessage('isActive must be a boolean.'),
];

export const updateUserRoleValidator = [
  ...uuidParam('id'),
  body('role').isIn(['USER', 'ADMIN']).withMessage('Role must be USER or ADMIN.'),
];

export const moderatePostValidator = [
  ...uuidParam('id'),
  body('action')
    .isIn(['PUBLISH', 'UNPUBLISH', 'FEATURE', 'UNFEATURE', 'DELETE'])
    .withMessage('Invalid moderation action.'),
];

export const moderateCommentValidator = [
  ...uuidParam('id'),
  body('action')
    .isIn(['HIDE', 'RESTORE', 'DELETE'])
    .withMessage('Invalid moderation action.'),
];

export const categoryBodyValidator = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Category name must be between 2 and 80 characters.'),
  body('slug')
    .optional()
    .trim()
    .matches(/^[a-z0-9-]+$/)
    .withMessage('Slug may only contain lowercase letters, numbers, and hyphens.')
    .isLength({ min: 2, max: 100 }),
  body('description')
    .optional({ nullable: true })
    .isString()
    .trim()
    .isLength({ max: 300 })
    .withMessage('Description must not exceed 300 characters.'),
];

export const createReportValidator = [
  body('targetType').isIn(['POST', 'COMMENT']).withMessage('Target type must be POST or COMMENT.'),
  body('targetId').isUUID().withMessage('Invalid target ID.'),
  body('reason')
    .isIn(['SPAM', 'INAPPROPRIATE', 'HARASSMENT', 'MISLEADING', 'COPYRIGHT', 'OTHER'])
    .withMessage('Invalid report reason.'),
  body('description')
    .optional({ nullable: true })
    .isString()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description must not exceed 500 characters.'),
];

export const reviewReportValidator = [
  ...uuidParam('id'),
  body('status')
    .isIn(['PENDING', 'UNDER_REVIEW', 'RESOLVED', 'DISMISSED'])
    .withMessage('Invalid report status.'),
  body('moderationNotes')
    .optional({ nullable: true })
    .isString()
    .trim()
    .isLength({ max: 500 }),
];

export const adminSettingsValidator = [
  body('platformName').optional().trim().isLength({ min: 2, max: 100 }),
  body('platformDescription').optional().trim().isLength({ max: 500 }),
  body('allowRegistration').optional().isBoolean(),
  body('requirePostReview').optional().isBoolean(),
  body('defaultPostStatus').optional().isIn(['DRAFT', 'PUBLISHED']),
  body('maintenanceMode').optional().isBoolean(),
  body('commentsEnabled').optional().isBoolean(),
];
