import { env } from './src/config/env.js';
import { connectDatabase } from './src/db/index.js';
import { app } from './src/app.js';

try {
  await connectDatabase();
  app.listen(env.port, () => console.log('TaskMatrix API listening on port', env.port));
} catch {
  console.error('Startup failed. Check Atlas connectivity, index permissions and JWT configuration.');
  process.exitCode = 1;
}
