import { connectDatabase } from './config/db.js';
import { env } from './config/env.js';
import { createApp } from './app.js';
import { seedInitialPortfolioData } from './services/seedService.js';

async function bootstrap() {
  const db = await connectDatabase();
  console.log(`[db] Connected (${db.mode})`);

  await seedInitialPortfolioData();
  console.log('[seed] Initial portfolio & admin check complete');

  const app = createApp();
  app.listen(env.port, () => {
    console.log(`[server] Portfolio CMS API listening on http://localhost:${env.port}`);
  });
}

bootstrap().catch((err) => {
  console.error('[server] Failed to start:', err);
  process.exit(1);
});
