import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { seedInitialPortfolioData } from '../services/seedService.js';

async function runSeed() {
  await connectDatabase();
  await seedInitialPortfolioData();
  console.log('[seed] Database seeded successfully.');
  await disconnectDatabase();
}

runSeed().catch((err) => {
  console.error('[seed] Error:', err);
  process.exit(1);
});
