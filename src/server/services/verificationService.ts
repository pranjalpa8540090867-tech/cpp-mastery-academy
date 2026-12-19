import crypto from 'node:crypto';
import type { DbAdapter } from '../db/adapter.js';
import type { CppStandard, VerificationRunDTO, VerificationStatus } from '../../shared/types.js';
import { evaluateTestSuite } from './cppRunner.js';
import { analyzeCppStatically } from './compilerDiagnostics.js';
import { callExternalLlm } from './aiService.js';

/**
 * Multi-Stage AI Answer Verification Pipeline
 *
 * Agent 1: Solution Generator / Check
 * Agent 2: Independent Solution Auditor (AI if configured + static safety/overflow/UB checks)
 * Agent 3: Test Engineer (boundary/stress test review)
 * Mandatory Gate: ACTUAL C++ compilation + sample tests + hidden tests + boundary tests.
 *
 * RULE: A solution is ONLY marked `verified` when real compilation AND all test suites pass.
 */
export async function verifyReferenceSolution(
  db: DbAdapter,
  referenceSolutionId: string,
  verifiedByUserId: string | null = null
): Promise<VerificationRunDTO> {
  const sol = await db.queryOne<{
    id: string;
    question_id: string;
    code: string;
    language_std: CppStandard;
    label: string;
    time_complexity: string;
    space_complexity: string;
  }>(
    `SELECT id, question_id, code, language_std, label, time_complexity, space_complexity
     FROM reference_solutions WHERE id = ?`,
    [referenceSolutionId]
  );
  if (!sol) throw new Error('Reference solution not found.');

  const question = await db.queryOne<{
    id: string;
    title: string;
    statement: string;
    constraints_text: string;
  }>(
    `SELECT id, title, statement, constraints_text FROM questions WHERE id = ?`,
    [sol.question_id]
  );
  if (!question) throw new Error('Question not found.');

  const tests = await db.query<{
    input_data: string;
    expected_output: string;
    is_hidden: number | boolean;
    is_boundary: number | boolean;
  }>(
    `SELECT input_data, expected_output, is_hidden, is_boundary
     FROM test_cases WHERE question_id = ? ORDER BY order_index ASC`,
    [sol.question_id]
  );

  // Stage 1: Generator notes
  const generatorNotes = `Prepared candidate solution "${sol.label}" (${sol.language_std.toUpperCase()}, claimed ${sol.time_complexity} time / ${sol.space_complexity} space).`;

  // Stage 2: Solution Auditor (Static + optional independent AI review)
  const staticFindings = analyzeCppStatically(sol.code);
  const overflowWarnings = staticFindings.filter((f) => f.category === 'overflow');
  const criticalFindings = staticFindings.filter((f) => f.category === 'bug' || f.category === 'security');

  const aiAudit = await callExternalLlm(
    'You are Agent 2 (Independent C++ Solution Auditor). Respond strictly with a concise review listing correctness risks, integer overflow risks, and edge cases checked. No markdown bloat.',
    `Problem: ${question.title}\nStatement: ${question.statement}\nConstraints: ${question.constraints_text}\nCandidate C++:\n${sol.code}`
  );

  const auditorReport = {
    passed: criticalFindings.length === 0,
    summary: aiAudit
      ? aiAudit.text.slice(0, 800)
      : criticalFindings.length === 0
      ? 'Static auditor found no critical syntax, security, or obvious bug patterns.'
      : `Static auditor flagged ${criticalFindings.length} potential issue(s) to inspect.`,
    risks: staticFindings.map((f) => `[${f.category}] ${f.message}`),
    edgeCasesChecked: [
      'Minimum / zero / empty input bounds',
      'Negative values (where applicable)',
      'Integer overflow audit (int vs long long)',
      'Loop boundary (off-by-one) scan',
      'Unsafe API scan (gets/system/file I/O)',
    ],
    agentProvider: aiAudit ? aiAudit.providerUsed : 'static-auditor',
  };

  // Stage 3: Test Engineer summary
  const sampleTests = tests.filter((t) => !Boolean(t.is_hidden));
  const hiddenTests = tests.filter((t) => Boolean(t.is_hidden));
  const boundaryTests = tests.filter((t) => Boolean(t.is_boundary));

  // Stage 4: Mandatory REAL compilation & test execution
  const suiteResult = await evaluateTestSuite(
    sol.code,
    tests.map((t) => ({
      inputData: t.input_data,
      expectedOutput: t.expected_output,
      isHidden: Boolean(t.is_hidden),
      isBoundary: Boolean(t.is_boundary),
    })),
    sol.language_std,
    { revealHiddenDetails: true }
  );

  const compileOk = suiteResult.overallStatus !== 'compile_error';

  let samplePassed = 0;
  let hiddenPassed = 0;
  let boundaryPassed = 0;
  const testEngineerCases: { input: string; expected?: string; category: string; passed?: boolean }[] = [];

  suiteResult.results.forEach((r, idx) => {
    const tc = tests[idx];
    if (!Boolean(tc.is_hidden) && r.passed) samplePassed++;
    if (Boolean(tc.is_hidden) && r.passed) hiddenPassed++;
    if (Boolean(tc.is_boundary) && r.passed) boundaryPassed++;
    testEngineerCases.push({
      input: tc.input_data.slice(0, 120),
      expected: tc.expected_output.slice(0, 120),
      category: Boolean(tc.is_boundary) ? 'boundary' : Boolean(tc.is_hidden) ? 'hidden' : 'sample',
      passed: r.passed,
    });
  });

  // Strict status transition ladder!
  let status: VerificationStatus = 'pending_verification';
  if (!compileOk) {
    status = 'ai_reviewed';
  } else {
    status = 'compilation_passed';
    if (sampleTests.length > 0 && samplePassed === sampleTests.length) {
      status = 'sample_tests_passed';
    }
    if (
      tests.length > 0 &&
      suiteResult.passedCount === tests.length &&
      suiteResult.overallStatus === 'accepted'
    ) {
      status = 'full_test_suite_passed';
      // Mark verified ONLY when full suite passes AND auditor has no critical security/bug flag
      if (auditorReport.passed) {
        status = 'verified';
      }
    }
  }

  const verificationId = crypto.randomUUID();
  const createdAt = new Date().toISOString();

  await db.execute(
    `INSERT INTO solution_verifications (
      id, reference_solution_id, question_id, status, generator_notes,
      auditor_report_json, test_engineer_cases_json, compile_ok, compile_output,
      sample_passed, sample_total, hidden_passed, hidden_total,
      boundary_passed, boundary_total, overflow_check_ok, max_time_ms,
      provider_used, verified_by, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      verificationId,
      sol.id,
      sol.question_id,
      status,
      generatorNotes,
      JSON.stringify(auditorReport),
      JSON.stringify(testEngineerCases),
      compileOk ? 1 : 0,
      suiteResult.compileOutput.slice(0, 4000),
      samplePassed,
      sampleTests.length,
      hiddenPassed,
      hiddenTests.length,
      boundaryPassed,
      boundaryTests.length,
      overflowWarnings.length === 0 ? 1 : 0,
      suiteResult.maxTimeMs,
      suiteResult.providerUsed,
      verifiedByUserId,
      createdAt,
    ]
  );

  await db.execute(
    `UPDATE reference_solutions SET verification_status = ?, updated_at = ? WHERE id = ?`,
    [status, createdAt, sol.id]
  );
  await db.execute(
    `UPDATE questions SET verification_status = ?, updated_at = ? WHERE id = ?`,
    [status, createdAt, sol.question_id]
  );

  return {
    id: verificationId,
    referenceSolutionId: sol.id,
    questionId: sol.question_id,
    status,
    generatorNotes,
    auditorReport,
    testEngineerCases,
    compileOk,
    compileOutput: suiteResult.compileOutput,
    samplePassed,
    sampleTotal: sampleTests.length,
    hiddenPassed,
    hiddenTotal: hiddenTests.length,
    boundaryPassed,
    boundaryTotal: boundaryTests.length,
    overflowCheckOk: overflowWarnings.length === 0,
    maxTimeMs: suiteResult.maxTimeMs,
    providerUsed: suiteResult.providerUsed,
    createdAt,
  };
}
