import { Router } from 'express';
import { login, profile, register } from '../controllers/auth.controller.js';
import { requireJwt } from '../middleware/auth.middleware.js';

export const authRoutes = Router();
authRoutes.post('/auth/register', register);
authRoutes.post('/auth/login', login);
authRoutes.get('/me', requireJwt, profile);
