import { SEED_FILL_BLANKS } from '../seeds/fillBlanks.js';
import { evaluateTestSuite } from '../services/cppRunner.js';

async function main() {
  console.log(`🔍 Verifying ${SEED_FILL_BLANKS.length} Fill-in-the-Code C++ challenges via real g++...\n`);
  let pass = 0;
  let fail = 0;
  for (const c of SEED_FILL_BLANKS) {
    let stitched = c.templateCode;
    for (const slot of c.blanks) {
      stitched = stitched.split(`___${slot.id}___`).join(c.referenceAnswers[slot.id] ?? '');
    }
    const tests = [
      { inputData: c.sampleInput, expectedOutput: c.sampleOutput, isHidden: false, isBoundary: false },
      ...c.hiddenTests.map((h) => ({ inputData: h.input, expectedOutput: h.output, isHidden: true, isBoundary: true })),
    ];
    const res = await evaluateTestSuite(stitched, tests, 'cpp17', { revealHiddenDetails: true });
    if (res.overallStatus === 'accepted' && res.passedCount === res.totalCount) {
      pass++;
      console.log(`  ✅ ${c.code} ${c.title} (${res.passedCount}/${res.totalCount}) ${res.maxTimeMs}ms`);
    } else {
      fail++;
      console.log(`  ❌ ${c.code} ${c.title} -> ${res.overallStatus} (${res.passedCount}/${res.totalCount})\n${res.compileOutput}`);
    }
  }
  console.log(`\nSummary: ${pass} passed, ${fail} failed.`);
  if (fail > 0) process.exit(1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
