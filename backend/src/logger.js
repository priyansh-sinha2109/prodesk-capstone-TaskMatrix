import winston from 'winston';
import { randomUUID } from 'node:crypto';

const transports = [new winston.transports.Console()];
if (process.env.NODE_ENV !== 'production') {
  transports.push(new winston.transports.File({filename:'logs/access.log', maxsize:1048576, maxFiles:5, tailable:true}));
}
export const logger = winston.createLogger({
  format:winston.format.combine(winston.format.timestamp(), winston.format.json()), transports
});
export function accessLog(req,res,next) {
  const start = performance.now();
  res.locals.requestId = randomUUID();
  res.set('X-Request-Id', res.locals.requestId);
  res.once('finish', () => logger.log(res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info', 'http', {
    requestId:res.locals.requestId, method:req.method, path:req.route?.path ?? 'unmatched',
    status:res.statusCode, durationMs:Math.round(performance.now()-start)
  }));
  next();
}
