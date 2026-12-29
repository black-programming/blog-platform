import { validationResult } from 'express-validator';
import { sendError } from '../utils/response.js';

export function validateRequest(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const errors = result.array().map((err) => ({
    field: err.path,
    message: err.msg,
  }));

  return sendError(res, 422, 'Validation failed.', errors);
}
