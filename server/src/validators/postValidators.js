import { body, param, query } from 'express-validator';

const optionalUrl = (field) =>
  body(field)
    .optional({ nullable: true })
    .custom((val) => {
      if (val === '' || val === null || val === undefined) return true;
      if (typeof val !== 'string') return false;
      try {
        const parsed = new URL(val.trim());
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch {
        return false;
      }
    })
    .withMessage('Cover image must be a valid http:// or https:// URL.');

export const createPostValidator = [
  body('title')
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage('Title must be between 3 and 200 characters.'),
  body('excerpt')
    .optional({ nullable: true })
    .isString()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Excerpt must not exceed 500 characters.'),
  body('content')
    .isString()
    .trim()
    .notEmpty()
    .withMessage('Post content is required.'),
  optionalUrl('coverImage'),
  body('coverImagePublicId')
    .optional({ nullable: true })
    .isString()
    .isLength({ max: 255 }),
  body('status')
    .optional()
    .isIn(['DRAFT', 'PUBLISHED'])
    .withMessage('Status must be either DRAFT or PUBLISHED.'),
  body('categoryIds')
    .optional()
    .isArray({ max: 10 })
    .withMessage('categoryIds must be an array of IDs.'),
  body('tagIds')
    .optional()
    .isArray({ max: 20 })
    .withMessage('tagIds must be an array of IDs.'),
];

export const updatePostValidator = [
  param('id').isUUID().withMessage('Invalid post ID.'),
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage('Title must be between 3 and 200 characters.'),
  body('excerpt')
    .optional({ nullable: true })
    .isString()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Excerpt must not exceed 500 characters.'),
  body('content')
    .optional()
    .isString()
    .trim()
    .notEmpty()
    .withMessage('Post content cannot be empty.'),
  optionalUrl('coverImage'),
  body('coverImagePublicId')
    .optional({ nullable: true })
    .isString()
    .isLength({ max: 255 }),
  body('status')
    .optional()
    .isIn(['DRAFT', 'PUBLISHED'])
    .withMessage('Status must be either DRAFT or PUBLISHED.'),
  body('categoryIds')
    .optional()
    .isArray({ max: 10 })
    .withMessage('categoryIds must be an array of IDs.'),
  body('tagIds')
    .optional()
    .isArray({ max: 20 })
    .withMessage('tagIds must be an array of IDs.'),
];

export const postIdParamValidator = [
  param('id').isUUID().withMessage('Invalid post ID.'),
];

export const postListQueryValidator = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 50 }).toInt(),
  query('sort').optional().isIn(['latest', 'oldest', 'popular', 'most-viewed', 'reading-time']),
  query('status').optional().isIn(['DRAFT', 'PUBLISHED', 'ALL']),
];

export const featuredToggleValidator = [
  param('id').isUUID().withMessage('Invalid post ID.'),
  body('isFeatured').isBoolean().withMessage('isFeatured must be a boolean.'),
];
