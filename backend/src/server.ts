import { createApp } from './app';
import { connectDb } from './config/db';
import { env } from './config/env';

async function main() {
  await connectDb(env.mongoUri);
  console.log('Connected to MongoDB');
  createApp().listen(env.port, () => console.log(`API running on http://localhost:${env.port}`));
}

main().catch((err) => {
  console.error('Failed to start:', err.message);
  process.exit(1);
});
