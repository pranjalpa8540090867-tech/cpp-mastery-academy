import { getDb, closeDb } from './index.js';
import { runSeed } from './seed.js';

async function main() {
  const db = await getDb();
  const stats = await runSeed(db);
  console.log('✅ Seed complete:', stats);
  await closeDb();
}

main().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
