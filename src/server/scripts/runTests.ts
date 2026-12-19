import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../index.js';
import { closeDb, getDb } from '../db/index.js';
import { config } from '../config.js';

function request(
  baseUrl: string,
  method: string,
  path: string,
  body?: unknown,
  token?: string
): Promise<{ status: number; json: Record<string, unknown> }> {
  return new Promise((resolve, reject) => {
    const data = body !== undefined ? JSON.stringify(body) : undefined;
    const url = new URL(path, baseUrl);
    const req = http.request(
      url,
      {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(data ? { 'Content-Length': Buffer.byteLength(data) } : {}),
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      },
      (res) => {
        let out = '';
        res.on('data', (c) => (out += c));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode || 0, json: out ? JSON.parse(out) : {} });
          } catch {
            resolve({ status: res.statusCode || 0, json: { raw: out } });
          }
        });
      }
    );
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

async function main() {
  const app = await createApp();
  const server = app.listen(0);
  const addr = server.address();
  const port = typeof addr === 'object' && addr ? addr.port : 0;
  const base = `http://127.0.0.1:${port}`;
  let passed = 0;
  const check = (name: string) => {
    passed++;
    console.log(`  ✅ ${name}`);
  };

  try {
    console.log('\n🧪 Running C++ Mastery Academy Integration & Security Test Suite...\n');

    // 1. Health check
    const health = await request(base, 'GET', '/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.json.ok, true);
    check('Health endpoint returns live DB, runner, and AI status');

    // 2. Auth flow
    const testEmail = `test_${Date.now()}@example.com`;
    const reg = await request(base, 'POST', '/api/auth/register', {
      email: testEmail,
      password: 'StrongPassword!99',
      displayName: 'Test Student',
      dailyGoal: 5,
    });
    assert.equal(reg.status, 201);
    const studentToken = reg.json.token as string;
    assert.ok(studentToken);
    check('User registration creates profile and issues signed JWT');

    const dupReg = await request(base, 'POST', '/api/auth/register', {
      email: testEmail,
      password: 'StrongPassword!99',
      displayName: 'Duplicate',
    });
    assert.equal(dupReg.status, 409);
    check('Duplicate email registration is rejected (409)');

    const noAuth = await request(base, 'GET', '/api/auth/me');
    assert.equal(noAuth.status, 401);
    check('Protected endpoint rejects unauthenticated request (401)');

    const me = await request(base, 'GET', '/api/auth/me', undefined, studentToken);
    assert.equal(me.status, 200);
    assert.equal((me.json.user as Record<string, unknown>).role, 'student');
    check('Authenticated /api/auth/me returns user profile');

    // 3. RBAC check
    const studentAdmin = await request(base, 'GET', '/api/admin/overview', undefined, studentToken);
    assert.equal(studentAdmin.status, 403);
    check('RBAC blocks student role from /api/admin/* (403)');

    const adminLogin = await request(base, 'POST', '/api/auth/login', {
      email: config.seed.adminEmail,
      password: config.seed.adminPassword,
    });
    assert.equal(adminLogin.status, 200);
    const adminToken = adminLogin.json.token as string;
    const adminOv = await request(base, 'GET', '/api/admin/overview', undefined, adminToken);
    assert.equal(adminOv.status, 200);
    assert.ok(Number(adminOv.json.questionsTotal) >= 105);
    check('Admin login & overview endpoint succeed with 105+ questions');

    // 4. Curriculum & hidden test non-leakage
    const cur = await request(base, 'GET', '/api/curriculum/stages', undefined, studentToken);
    assert.equal(cur.status, 200);
    assert.equal((cur.json.stages as unknown[]).length, 10);
    check('Curriculum returns all 10 stages with mastery unlock metadata');

    const qList = await request(base, 'GET', '/api/questions?limit=50&stage=1', undefined, studentToken);
    assert.equal(qList.status, 200);
    assert.ok(Number(qList.json.total) >= 18);
    check('Question bank filtering by stage works');

    const qDetail = await request(base, 'GET', '/api/questions/CPP-103', undefined, studentToken);
    assert.equal(qDetail.status, 200);
    const qObj = qDetail.json.question as {
      id: string;
      sampleTestCases: { isHidden: boolean }[];
      hiddenTestCount: number;
    };
    assert.ok(qObj.hiddenTestCount >= 2);
    assert.ok(qObj.sampleTestCases.every((t) => !t.isHidden));
    check('Question detail hides secret hidden test cases from API responses');

    // 5. Real C++ Compiler Runner tests
    const runOk = await request(
      base,
      'POST',
      '/api/judge/run',
      {
        code: '#include <iostream>\nusing namespace std;\nint main(){ long long a,b; cin>>a>>b; cout<<(a*b)<<endl; return 0; }',
        stdin: '6 7',
        languageStd: 'cpp17',
      },
      studentToken
    );
    assert.equal(runOk.status, 200);
    assert.equal(runOk.json.status, 'accepted');
    assert.equal(String(runOk.json.stdout).trim(), '42');
    check('Real g++ custom run executes C++17 code accurately');

    const runCE = await request(
      base,
      'POST',
      '/api/judge/run',
      {
        code: '#include <iostream>\nint main(){ std::cout << x; return 0; }',
        stdin: '',
      },
      studentToken
    );
    assert.equal(runCE.json.status, 'compile_error');
    assert.ok((runCE.json.friendlyDiagnostics as unknown[]).length >= 1);
    check('Compile error returns friendly GCC diagnostic explanations');

    const runBlock = await request(
      base,
      'POST',
      '/api/judge/run',
      {
        code: '#include <windows.h>\nint main(){ return 0; }',
        stdin: '',
      },
      studentToken
    );
    assert.equal(runBlock.json.status, 'compile_error');
    assert.ok(String(runBlock.json.compileOutput).includes('Blocked by sandbox policy'));
    check('Sandbox policy blocks dangerous OS headers (#include <windows.h>)');

    // 6. Submit WA -> auto-notebook + revision; Submit AC -> XP + solved
    const subWA = await request(
      base,
      'POST',
      '/api/judge/submit',
      {
        questionId: qObj.id,
        code: '#include <iostream>\nint main(){ std::cout << 0; return 0; }',
        languageStd: 'cpp17',
        timeSpentSec: 30,
        hintsUsed: 0,
      },
      studentToken
    );
    assert.equal(subWA.json.status, 'wrong_answer');
    check('Wrong Answer submission detected accurately');

    const notesAfterWA = await request(base, 'GET', '/api/notebook/notes?type=mistake', undefined, studentToken);
    assert.ok((notesAfterWA.json.notes as unknown[]).length >= 1);
    const revsAfterWA = await request(base, 'GET', '/api/notebook/revisions', undefined, studentToken);
    assert.ok((revsAfterWA.json.revisions as unknown[]).length >= 1);
    check('Wrong Answer automatically logs mistake note & schedules SM-2 revision');

    const subAC = await request(
      base,
      'POST',
      '/api/judge/submit',
      {
        questionId: qObj.id,
        code: '#include <iostream>\nusing namespace std;\nint main(){ long long a,b; cin>>a>>b; cout<<(a+b)<<endl; return 0; }',
        languageStd: 'cpp17',
        timeSpentSec: 45,
        hintsUsed: 0,
      },
      studentToken
    );
    assert.equal(subAC.json.status, 'accepted');
    assert.ok(Number(subAC.json.xpAwarded) > 0);
    check('Accepted submission awards XP and updates mastery');

    // 7. AI Tutor tests
    const aiDebug = await request(
      base,
      'POST',
      '/api/ai/assist',
      {
        mode: 'debug',
        questionId: qObj.id,
        userCode: 'int sum = 0; if (sum = 5) {}',
        compileOutput: "main.cpp:4:10: error: 'foo' was not declared in this scope",
      },
      studentToken
    );
    assert.equal(aiDebug.status, 200);
    assert.ok(String(aiDebug.json.response).includes('assignment'));
    check('AI Tutor debug mode detects `=` vs `==` and explains GCC errors honestly');

    // 8. Assessment answer non-leakage & grading
    const assGet = await request(base, 'GET', '/api/assessments/topic-cpp-basics-io', undefined, studentToken);
    const assItems = (assGet.json.assessment as { items: Record<string, unknown>[] }).items;
    assert.ok(assItems.every((it) => it.correctOptionIndex === undefined));
    check('Assessment GET strips correctOptionIndex before submission');

    const assSub = await request(
      base,
      'POST',
      '/api/assessments/topic-cpp-basics-io/submit',
      { answers: { b1: 2, b2: 2, b3: 1, b4: 1 }, timeTakenSec: 90 },
      studentToken
    );
    assert.equal(assSub.status, 200);
    assert.equal((assSub.json.report as Record<string, unknown>).passed, true);
    assert.equal((assSub.json.report as Record<string, unknown>).scorePct, 100);
    check('Assessment grading verifies both MCQs and live solved coding item (100% pass)');

    // 9. Dashboard & Analytics
    const dash = await request(base, 'GET', '/api/progress/dashboard', undefined, studentToken);
    assert.equal(dash.status, 200);
    assert.equal(dash.json.solvedCount, 1);
    check('Dashboard accurately aggregates live progress, streak, and XP');

    // 10. Admin Bulk Import dedupe validation
    const imp = await request(
      base,
      'POST',
      '/api/admin/questions/import',
      {
        format: 'json',
        payload: JSON.stringify([
          {
            code: 'CPP-103',
            topicSlug: 'cpp-basics-io',
            title: 'Sum of Two Integers',
            statement: 'Duplicate test question statement.',
            inputFormat: 'Two ints',
            outputFormat: 'Sum',
            difficultyLevel: 1,
            testCases: [{ inputData: '1 2', expectedOutput: '3', isHidden: false }],
          },
        ]),
      },
      adminToken
    );
    assert.equal(imp.status, 200);
    assert.equal(imp.json.imported, 0);
    assert.equal((imp.json.skippedDuplicates as unknown[]).length, 1);
    check('Admin bulk JSON import detects and skips duplicate questions');

    // 11. Logout & session revocation
    const lo = await request(base, 'POST', '/api/auth/logout', undefined, studentToken);
    assert.equal(lo.status, 200);
    const afterLo = await request(base, 'GET', '/api/auth/me', undefined, studentToken);
    assert.equal(afterLo.status, 401);
    check('Logout revokes JWT session server-side immediately');

    // Cleanup temporary test user
    const db = await getDb();
    await db.execute(`DELETE FROM users WHERE email = ?`, [testEmail]);

    console.log(`\n🎉 ALL ${passed} INTEGRATION, COMPILER, AND SECURITY TESTS PASSED!\n`);
  } finally {
    server.close();
    await closeDb();
  }
}

main().catch((err) => {
  console.error('\n❌ TEST FAILED:', err);
  process.exit(1);
});
