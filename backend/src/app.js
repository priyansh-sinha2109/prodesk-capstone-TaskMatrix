import cors from 'cors';
import express from 'express';
import { env } from './config/env.js';
import { failure } from './controllers/auth.controller.js';
import { authRoutes } from './routes/auth.routes.js';
import { workRoutes } from './routes/work.routes.js';
import { paymentRoutes } from './routes/payment.routes.js';

export const app = express();
app.use(cors({ origin: env.frontendOrigin }));
app.use(express.json({ limit: '16kb' }));
app.use('/api/v1', authRoutes);
app.use('/api/v1', workRoutes);
app.use('/api/v1', paymentRoutes);
app.use((error, _req, res, _next) => {
  if (error.type === 'entity.parse.failed') return failure(res, 400, 'INVALID_INPUT', 'Malformed JSON.');
  if (error.status === 413) return failure(res, 413, 'BODY_TOO_LARGE', 'Request body is too large.');
  console.error('API request failed', _req.method, _req.route?.path, error.name, error.code ?? error.type);
  if (error.type?.startsWith('Stripe')) return failure(res, 502, 'CHECKOUT_UNAVAILABLE', 'Stripe could not complete the checkout request.');
  return failure(res, 500, 'SERVER_ERROR', 'Request could not be completed.');
});
