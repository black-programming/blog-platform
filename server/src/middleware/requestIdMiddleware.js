import crypto from 'crypto';

const SAFE_ID_REGEX = /^[a-zA-Z0-9._-]{8,64}$/;

export function requestIdMiddleware(req, res, next) {
  const incoming = req.get('x-request-id');
  const requestId = incoming && SAFE_ID_REGEX.test(incoming) ? incoming : crypto.randomUUID();
  req.requestId = requestId;
  res.setHeader('X-Request-Id', requestId);
  next();
}
