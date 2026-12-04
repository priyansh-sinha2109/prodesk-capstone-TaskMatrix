import {rateLimit} from 'express-rate-limit';
import {failure} from '../controllers/auth.controller.js';

function limit(name, fallback, options = {}) {
  const max = Number(process.env[name] ?? fallback);
  if (!Number.isSafeInteger(max) || max < 1) throw new Error('Invalid limit: '+name);
  return rateLimit({windowMs:60000, limit:max, standardHeaders:'draft-8', legacyHeaders:false,
    ...options, handler:(_req,res)=>failure(res,429,'RATE_LIMITED','Too many requests. Retry after the indicated interval.')});
}
export const apiLimit = limit('API_LIMIT',180);
export const authLimit = limit('AUTH_LIMIT',10);
export const aiLimit = limit('AI_LIMIT',6,{keyGenerator:(_req,res)=>res.locals.userId});
