import cors from 'cors';
import express from 'express';
import { env } from './config/env.js';
import { failure } from './controllers/auth.controller.js';
import { authRoutes } from './routes/auth.routes.js';

export const app = express();
app.use(cors({ origin: env.frontendOrigin }));
app.use(express.json({ limit: '16kb' }));
app.use('/api/v1', authRoutes);
app.use((error, _req, res, _next) => {
  if (error.type === 'entity.parse.failed') return failure(res, 400, 'INVALID_INPUT', 'Malformed JSON.');
  if (error.status === 413) return failure(res, 413, 'BODY_TOO_LARGE', 'Request body is too large.');
  return failure(res, 500, 'SERVER_ERROR', 'Request could not be completed.');
});
