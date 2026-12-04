import {logger} from '../logger.js';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { User } from '../models/user.model.js';

export async function connectDatabase() {
  await mongoose.connect(env.mongoUri, {
    dbName: 'taskmatrix',
    serverSelectionTimeoutMS: 8000
  });
  await User.init();
  logger.info('mongodb_connected');
}
