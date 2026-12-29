import morgan from 'morgan';
import { env } from '../config/env.js';

morgan.token('request-id', (req) => req.requestId || '-');

export const requestLogger = env.isProduction
  ? morgan(':remote-addr - [:date[clf]] ":method :url HTTP/:http-version" :status :res[content-length] ":referrer" reqId=:request-id :response-time ms')
  : morgan(':method :url :status :response-time ms - reqId=:request-id');
