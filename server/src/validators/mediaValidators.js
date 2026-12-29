import { param, query } from 'express-validator';

export const mediaIdParamValidator = [
  param('id').isUUID().withMessage('Invalid media ID.'),
];

export const mediaListQueryValidator = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 50 }).toInt(),
  query('sort').optional().isIn(['newest', 'oldest', 'largest', 'name']),
  query('type').optional().isIn(['all', 'jpeg', 'png', 'webp', 'gif']),
];
