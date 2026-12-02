import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { failure } from '../controllers/auth.controller.js';

export function requireJwt(req, res, next) {
  const token = /^Bearer ([^\s]+)$/i.exec(req.get('Authorization') ?? '')?.[1];
  try {
    if (!token) throw new Error();
    const claims = jwt.verify(token, env.jwtKey, {
      algorithms: ['HS256'], issuer: env.issuer, audience: env.audience
    });
    if (typeof claims === 'string' || typeof claims.exp !== 'number' ||
        typeof claims.sub !== 'string' || !/^[a-f0-9]{24}$/.test(claims.sub)) throw new Error();
    res.locals.userId = claims.sub;
  } catch {
    return failure(res, 401, 'UNAUTHORIZED', 'A valid access token is required.');
  }
  next();
}
