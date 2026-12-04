import { randomUUID } from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { env } from '../config/env.js';
import { User, publicUser } from '../models/user.model.js';

const credentials = z.object({
  email: z.email().trim().toLowerCase(),
  password: z.string().min(8).refine(value => Buffer.byteLength(value, 'utf8') <= 72)
}).strict();
const registration = credentials.extend({ displayName: z.string().trim().min(1).max(80) });

export function failure(res, status, code, message) {
  return res.status(status).json({ error: { code, message, requestId: res.locals.requestId ?? randomUUID() } });
}

export async function register(req, res) {
  const input = registration.safeParse(req.body);
  if (!input.success) return failure(res, 400, 'INVALID_INPUT', 'Check name, email and password.');
  const { displayName, email, password } = input.data;
  const passwordHash = await bcrypt.hash(password, await bcrypt.genSalt(12));
  try {
    const user = await User.create({ displayName, email, passwordHash });
    return res.status(201).json(publicUser(user));
  } catch (error) {
    if (error?.code === 11000)
      return failure(res, 409, 'EMAIL_IN_USE', 'This email is already registered.');
    throw error;
  }
}

export async function login(req, res) {
  const input = credentials.safeParse(req.body);
  if (!input.success) return failure(res, 400, 'INVALID_INPUT', 'Check email and password.');
  const user = await User.findOne({ email: input.data.email }).select('+passwordHash');
  if (!user || !await bcrypt.compare(input.data.password, user.passwordHash))
    return failure(res, 401, 'INVALID_CREDENTIALS', 'Invalid email or password.');
  const accessToken = jwt.sign({}, env.jwtKey, {
    algorithm: 'HS256', subject: user.id, issuer: env.issuer, audience: env.audience, expiresIn: '15m'
  });
  return res.json({ accessToken });
}

export async function profile(_req, res) {
  const user = await User.findById(res.locals.userId);
  if (!user) return failure(res, 401, 'UNAUTHORIZED', 'Account unavailable.');
  return res.json(publicUser(user));
}
