import { body, param } from 'express-validator';

const optionalHttpUrl = (fieldPath, label) =>
  body(fieldPath)
    .optional({ nullable: true })
    .custom((value) => {
      if (value === '' || value === null || value === undefined) return true;
      if (typeof value !== 'string') return false;
      try {
        const parsed = new URL(value.trim());
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch {
        return false;
      }
    })
    .withMessage(`${label} must be a valid http:// or https:// URL.`);

export const updateProfileValidator = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be between 2 and 100 characters.'),
  body('username')
    .optional()
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage('Username must be between 3 and 30 characters.')
    .matches(/^[a-zA-Z0-9_-]+$/)
    .withMessage('Username may only contain letters, numbers, underscores, and hyphens.'),
  body('bio')
    .optional({ nullable: true })
    .isString()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Bio must not exceed 500 characters.'),
  body('location')
    .optional({ nullable: true })
    .isString()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Location must not exceed 100 characters.'),
  optionalHttpUrl('website', 'Website'),
  optionalHttpUrl('socialLinks.linkedin', 'LinkedIn URL'),
  optionalHttpUrl('socialLinks.github', 'GitHub URL'),
  optionalHttpUrl('socialLinks.twitter', 'X/Twitter URL'),
];

export const usernameParamValidator = [
  param('username')
    .trim()
    .isLength({ min: 3, max: 50 })
    .withMessage('Invalid username.')
    .matches(/^[a-zA-Z0-9_-]+$/)
    .withMessage('Invalid username format.'),
];
