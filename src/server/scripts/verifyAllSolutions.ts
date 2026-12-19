import { getDb, closeDb } from '../db/index.js';
import { runSeed } from '../db/seed.js';
import { verifyReferenceSolution } from '../services/verificationService.js';

async function main() {
  const db = await getDb();
  await runSeed(db);

  const arg = process.argv[2]?.toUpperCase();
  const pendingOnly = arg === '--PENDING';
  const rows = await db.query<{
    id: string;
    code: string;
    title: string;
  }>(
    pendingOnly
      ? `SELECT rs.id, q.code, q.title FROM reference_solutions rs JOIN questions q ON q.id = rs.question_id WHERE rs.is_primary = 1 AND q.verification_status != 'verified' ORDER BY q.code ASC`
      : arg
      ? `SELECT rs.id, q.code, q.title FROM reference_solutions rs JOIN questions q ON q.id = rs.question_id WHERE rs.is_primary = 1 AND UPPER(q.code) = ?`
      : `SELECT rs.id, q.code, q.title FROM reference_solutions rs JOIN questions q ON q.id = rs.question_id WHERE rs.is_primary = 1 ORDER BY q.code ASC`,
    !pendingOnly && arg ? [arg] : []
  );

  console.log(`🔍 Verifying ${rows.length} C++ reference solutions via real g++ compilation & tests...\n`);
  let passed = 0;
  let failed = 0;
  const failures: { code: string; title: string; status: string; sample: string; hidden: string; compile: string }[] = [];

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const v = await verifyReferenceSolution(db, r.id, null);
    const ok = v.status === 'verified' || v.status === 'full_test_suite_passed';
    if (ok) {
      passed++;
      process.stdout.write(`[${i + 1}/${rows.length}] ✅ ${r.code} (${v.samplePassed}/${v.sampleTotal}s, ${v.hiddenPassed}/${v.hiddenTotal}h) ${v.maxTimeMs}ms\n`);
    } else {
      failed++;
      failures.push({
        code: r.code,
        title: r.title,
        status: v.status,
        sample: `${v.samplePassed}/${v.sampleTotal}`,
        hidden: `${v.hiddenPassed}/${v.hiddenTotal}`,
        compile: v.compileOutput.slice(0, 300),
      });
      process.stdout.write(`[${i + 1}/${rows.length}] ❌ ${r.code} ${r.title} -> ${v.status} (${v.samplePassed}/${v.sampleTotal}s, ${v.hiddenPassed}/${v.hiddenTotal}h)\n`);
    }
  }

  console.log(`\nSummary: ${passed} verified/passed, ${failed} failed out of ${rows.length}.`);
  if (failures.length > 0) {
    console.log('\nFailures detail:');
    console.log(JSON.stringify(failures, null, 2));
    await closeDb();
    process.exit(1);
  }
  await closeDb();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
