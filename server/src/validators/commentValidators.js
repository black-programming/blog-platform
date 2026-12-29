import { body, param, query } from 'express-validator';

export const MAX_COMMENT_LENGTH = 1500;

export const postIdCommentsParamValidator = [
  param('postId').isUUID().withMessage('Invalid post ID.'),
];

export const commentIdParamValidator = [
  param('commentId').isUUID().withMessage('Invalid comment ID.'),
];

export const commentContentValidator = [
  body('content')
    .isString()
    .withMessage('Comment content is required.')
    .trim()
    .notEmpty()
    .withMessage('Comment cannot be empty.')
    .isLength({ max: MAX_COMMENT_LENGTH })
    .withMessage(`Comment must not exceed ${MAX_COMMENT_LENGTH} characters.`),
];

export const listCommentsQueryValidator = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 50 }).toInt(),
  query('sort').optional().isIn(['newest', 'oldest']),
];
