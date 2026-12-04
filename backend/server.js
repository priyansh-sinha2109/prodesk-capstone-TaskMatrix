import mongoose from 'mongoose';
import {logger} from './src/logger.js';
import { env } from './src/config/env.js';
import { connectDatabase } from './src/db/index.js';
import { app } from './src/app.js';

try {
  await connectDatabase();
  const server = app.listen(env.port, () => logger.info('api_listening',{port:env.port}));
  const shutdown = () => {
    const timer = setTimeout(()=>process.exit(1),20000).unref();
    server.close(async()=>{await mongoose.disconnect();clearTimeout(timer);logger.info('api_stopped');});
  };
  process.once('SIGTERM',shutdown);
  process.once('SIGINT',shutdown);
} catch {
  logger.error('startup_failed');
  await mongoose.disconnect();
  process.exitCode = 1;
}
