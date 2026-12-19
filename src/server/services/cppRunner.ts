import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { execFile, spawn } from 'node:child_process';
import { promisify } from 'node:util';
import { config } from '../config.js';
import type { CppStandard, JudgeRunResult, SubmissionStatus, TestCaseDTO, TestResultDetail } from '../../shared/types.js';
import { parseCompilerDiagnostics } from './compilerDiagnostics.js';

const execFileAsync = promisify(execFile);

const MAX_SOURCE_BYTES = 64 * 1024;
const MAX_IO_BYTES = 256 * 1024;

// Simple semaphore to cap concurrent local g++ invocations
let activeRuns = 0;
const waitQueue: (() => void)[] = [];

async function acquireSlot(): Promise<void> {
  if (activeRuns < config.runner.maxConcurrentRuns) {
    activeRuns++;
    return;
  }
  await new Promise<void>((resolve) => waitQueue.push(resolve));
  activeRuns++;
}

function releaseSlot(): void {
  activeRuns = Math.max(0, activeRuns - 1);
  const next = waitQueue.shift();
  if (next) next();
}

let cachedCompilerInfo: { versionText: string; supportsCpp17: boolean; supportsCpp20: boolean; stdFlagFor17: string } | null = null;

export async function detectLocalCompiler(): Promise<{
  available: boolean;
  versionText: string;
  stdFlagFor17: string;
  supportsCpp20: boolean;
}> {
  if (cachedCompilerInfo) return { available: true, ...cachedCompilerInfo };
  try {
    const { stdout } = await execFileAsync('g++', ['--version'], { timeout: 5000 });
    const firstLine = stdout.split(/\r?\n/)[0]?.trim() || 'g++';
    const verMatch = firstLine.match(/(\d+)\.(\d+)\.(\d+)/);
    const major = verMatch ? Number(verMatch[1]) : 0;
    const supportsCpp17 = major >= 7;
    const supportsCpp20 = major >= 10;
    const stdFlagFor17 = supportsCpp17 ? '-std=c++17' : major >= 5 ? '-std=c++1z' : '-std=c++14';
    cachedCompilerInfo = {
      versionText: firstLine + (!supportsCpp17 ? ' (C++1z compat mode)' : ''),
      supportsCpp17,
      supportsCpp20,
      stdFlagFor17,
    };
    return { available: true, ...cachedCompilerInfo };
  } catch {
    return {
      available: false,
      versionText: 'g++ not found',
      stdFlagFor17: '-std=c++17',
      supportsCpp20: false,
    };
  }
}

export async function getRunnerSummary(): Promise<{ provider: string; compilerInfo: string }> {
  if (config.runner.provider === 'judge0' && config.runner.judge0Url) {
    return { provider: 'judge0', compilerInfo: 'Judge0 CE Sandbox (C++17 / C++20)' };
  }
  if (config.runner.provider === 'piston' && config.runner.pistonUrl) {
    return { provider: 'piston', compilerInfo: 'Piston Sandbox (C++17)' };
  }
  if (config.isProd && !config.runner.allowUnsafeLocal) {
    return {
      provider: 'unconfigured-prod',
      compilerInfo: 'Disabled in production — configure JUDGE0_URL or PISTON_URL',
    };
  }
  const info = await detectLocalCompiler();
  return {
    provider: 'local-dev-sandbox',
    compilerInfo: info.available ? info.versionText : 'g++ unavailable',
  };
}

// Static safety check for local dev mode only (NOT a substitute for Judge0 container isolation)
const BLOCKED_DEV_PATTERNS: { pattern: RegExp; reason: string }[] = [
  { pattern: /#\s*include\s*[<"]\s*(windows|winsock2?|unistd|sys\/socket|sys\/wait|filesystem|experimental\/filesystem|process)\.h?[>"]/i, reason: 'System/OS/network/filesystem headers are disabled for security.' },
  { pattern: /\b(system|popen|_popen|WinExec|ShellExecute|CreateProcess|fork|vfork|execv[pe]?|execl[pe]?)\s*\(/, reason: 'Spawning OS processes is not permitted.' },
  { pattern: /\b__asm\b|\basm\s*\(/, reason: 'Inline assembly is not permitted.' },
  { pattern: /\b(remove|unlink|rmdir|rename)\s*\(/, reason: 'File manipulation syscalls are not permitted.' },
];

export function screenCodeSafety(code: string): string | null {
  if (Buffer.byteLength(code, 'utf8') > MAX_SOURCE_BYTES) {
    return `Source code exceeds ${MAX_SOURCE_BYTES / 1024} KB limit.`;
  }
  for (const rule of BLOCKED_DEV_PATTERNS) {
    if (rule.pattern.test(code)) {
      return `Blocked by sandbox policy: ${rule.reason}`;
    }
  }
  return null;
}

export function normalizeOutput(s: string): string {
  return s
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((line) => line.replace(/[ \t]+$/g, ''))
    .join('\n')
    .trimEnd();
}

function killProcessTree(pid: number | undefined): void {
  if (!pid) return;
  if (process.platform === 'win32') {
    spawn('taskkill', ['/pid', String(pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true });
  } else {
    try {
      process.kill(-pid, 'SIGKILL');
    } catch {
      try {
        process.kill(pid, 'SIGKILL');
      } catch {
        // already exited
      }
    }
  }
}

async function runBinary(
  exePath: string,
  stdinData: string,
  timeoutMs: number
): Promise<{
  status: SubmissionStatus;
  stdout: string;
  stderr: string;
  timeMs: number;
  memoryKb: number;
}> {
  return new Promise((resolve) => {
    const start = process.hrtime.bigint();
    let stdout = '';
    let stderr = '';
    let finished = false;
    let timedOut = false;
    let outputOverflow = false;

    const child = spawn(exePath, [], {
      cwd: path.dirname(exePath),
      env: { PATH: process.platform === 'win32' ? 'C:\\MinGW\\bin;C:\\Windows\\System32' : '' },
      stdio: ['pipe', 'pipe', 'pipe'],
      windowsHide: true,
      detached: process.platform !== 'win32',
    });

    const timer = setTimeout(() => {
      timedOut = true;
      killProcessTree(child.pid);
    }, timeoutMs);

    child.stdout.on('data', (chunk: Buffer) => {
      if (Buffer.byteLength(stdout, 'utf8') + chunk.length > MAX_IO_BYTES) {
        outputOverflow = true;
        killProcessTree(child.pid);
        return;
      }
      stdout += chunk.toString('utf8');
    });

    child.stderr.on('data', (chunk: Buffer) => {
      if (Buffer.byteLength(stderr, 'utf8') + chunk.length > MAX_IO_BYTES) {
        return;
      }
      stderr += chunk.toString('utf8');
    });

    child.on('error', (err) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      resolve({
        status: 'runtime_error',
        stdout,
        stderr: err.message,
        timeMs: Number((process.hrtime.bigint() - start) / 1_000_000n),
        memoryKb: 0,
      });
    });

    child.on('close', (code, signal) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      const timeMs = Math.max(1, Number((process.hrtime.bigint() - start) / 1_000_000n));
      if (timedOut) {
        resolve({ status: 'time_limit_exceeded', stdout, stderr: 'Execution timed out.', timeMs: timeoutMs, memoryKb: 0 });
      } else if (outputOverflow) {
        resolve({ status: 'runtime_error', stdout, stderr: 'Output limit exceeded (256 KB).', timeMs, memoryKb: 0 });
      } else if (code !== 0 || signal) {
        resolve({
          status: 'runtime_error',
          stdout,
          stderr: stderr || `Process exited with code ${code ?? signal}`,
          timeMs,
          memoryKb: 0,
        });
      } else {
        resolve({ status: 'accepted', stdout, stderr, timeMs, memoryKb: 0 });
      }
    });

    try {
      child.stdin.on('error', () => {
        // Ignore EPIPE when program exits before reading all stdin
      });
      if (stdinData) {
        child.stdin.write(stdinData.slice(0, MAX_IO_BYTES));
      }
      child.stdin.end();
    } catch {
      // ignore
    }
  });
}

async function runViaJudge0(
  code: string,
  stdin: string,
  std: CppStandard
): Promise<JudgeRunResult> {
  const langId = std === 'cpp20' ? config.runner.judge0Cpp20LangId : config.runner.judge0Cpp17LangId;
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (config.runner.judge0ApiKey) {
    headers['X-RapidAPI-Key'] = config.runner.judge0ApiKey;
  }
  if (config.runner.judge0ApiHost) {
    headers['X-RapidAPI-Host'] = config.runner.judge0ApiHost;
  }
  const resp = await fetch(`${config.runner.judge0Url}/submissions?base64_encoded=true&wait=true`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      source_code: Buffer.from(code, 'utf8').toString('base64'),
      language_id: langId,
      stdin: Buffer.from(stdin, 'utf8').toString('base64'),
      cpu_time_limit: config.runner.runtimeTimeoutMs / 1000,
      wall_time_limit: (config.runner.runtimeTimeoutMs / 1000) * 2,
      memory_limit: 262144,
    }),
  });
  if (!resp.ok) {
    throw new Error(`Judge0 request failed (${resp.status}): ${await resp.text()}`);
  }
  const data = (await resp.json()) as {
    stdout?: string | null;
    stderr?: string | null;
    compile_output?: string | null;
    time?: string | null;
    memory?: number | null;
    status?: { id: number; description: string };
  };
  const decode = (v?: string | null) => (v ? Buffer.from(v, 'base64').toString('utf8') : '');
  const compileOut = decode(data.compile_output);
  const stderr = decode(data.stderr);
  const stdout = decode(data.stdout);
  const sid = data.status?.id ?? 0;

  let status: SubmissionStatus = 'accepted';
  if (sid === 6) status = 'compile_error';
  else if (sid === 5) status = 'time_limit_exceeded';
  else if (sid >= 7 && sid <= 12) status = 'runtime_error';
  else if (sid === 13) status = 'runtime_error';

  return {
    status,
    stdout,
    stderr,
    compileOutput: compileOut,
    friendlyDiagnostics: parseCompilerDiagnostics(compileOut || stderr, code),
    executionTimeMs: Math.round((Number(data.time || 0) || 0) * 1000),
    memoryKb: Number(data.memory || 0),
    providerUsed: 'judge0',
    compilerInfo: `Judge0 CE (lang ${langId})`,
  };
}

async function runViaPiston(
  code: string,
  stdin: string,
  _std: CppStandard
): Promise<JudgeRunResult> {
  const resp = await fetch(`${config.runner.pistonUrl}/execute`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      language: 'c++',
      version: '*',
      files: [{ name: 'main.cpp', content: code }],
      stdin,
      run_timeout: config.runner.runtimeTimeoutMs,
      compile_timeout: config.runner.compileTimeoutMs,
    }),
  });
  if (!resp.ok) {
    throw new Error(`Piston request failed (${resp.status}): ${await resp.text()}`);
  }
  const data = (await resp.json()) as {
    compile?: { code: number; stderr?: string; stdout?: string; output?: string };
    run?: { code: number; signal?: string | null; stdout?: string; stderr?: string; output?: string };
  };
  if (data.compile && data.compile.code !== 0) {
    const out = data.compile.output || data.compile.stderr || 'Compilation failed.';
    return {
      status: 'compile_error',
      stdout: '',
      stderr: '',
      compileOutput: out,
      friendlyDiagnostics: parseCompilerDiagnostics(out, code),
      executionTimeMs: 0,
      memoryKb: 0,
      providerUsed: 'piston',
      compilerInfo: 'Piston Sandbox C++',
    };
  }
  const run = data.run;
  const status: SubmissionStatus =
    run?.signal === 'SIGKILL'
      ? 'time_limit_exceeded'
      : run && run.code !== 0
      ? 'runtime_error'
      : 'accepted';
  return {
    status,
    stdout: run?.stdout || '',
    stderr: run?.stderr || '',
    compileOutput: data.compile?.stderr || '',
    friendlyDiagnostics: parseCompilerDiagnostics(run?.stderr || data.compile?.stderr || '', code),
    executionTimeMs: 0,
    memoryKb: 0,
    providerUsed: 'piston',
    compilerInfo: 'Piston Sandbox C++',
  };
}

function getStdFlag(std: CppStandard, info: { stdFlagFor17: string; supportsCpp20: boolean }): string {
  if (std === 'cpp14') return '-std=c++14';
  if (std === 'cpp20' && info.supportsCpp20) return '-std=c++20';
  return info.stdFlagFor17;
}

async function compileLocal(
  code: string,
  std: CppStandard
): Promise<{
  ok: boolean;
  tmpDir: string;
  exePath: string;
  compileOutput: string;
  compilerInfo: string;
}> {
  const compiler = await detectLocalCompiler();
  if (!compiler.available) {
    return {
      ok: false,
      tmpDir: '',
      exePath: '',
      compileOutput: 'Local g++ compiler was not found. Configure JUDGE0_URL or install MinGW/GCC.',
      compilerInfo: 'unavailable',
    };
  }
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'cma-run-'));
  const srcPath = path.join(tmpDir, 'solution.cpp');
  const exePath = path.join(tmpDir, process.platform === 'win32' ? 'solution.exe' : 'solution');
  await fs.writeFile(srcPath, code, 'utf8');

  const stdFlag = getStdFlag(std, compiler);
  try {
    const { stderr } = await execFileAsync(
      'g++',
      [stdFlag, '-O2', '-Wall', '-Wextra', '-pipe', srcPath, '-o', exePath],
      { timeout: config.runner.compileTimeoutMs, maxBuffer: MAX_IO_BYTES }
    );
    return { ok: true, tmpDir, exePath, compileOutput: stderr || '', compilerInfo: compiler.versionText };
  } catch (err: unknown) {
    const e = err as { stderr?: string; stdout?: string; message?: string; killed?: boolean };
    const msg = e.killed
      ? 'Compilation timed out.'
      : e.stderr || e.stdout || e.message || 'Compilation failed.';
    return { ok: false, tmpDir, exePath: '', compileOutput: msg, compilerInfo: compiler.versionText };
  }
}

export async function runCustomCode(
  code: string,
  stdin: string,
  std: CppStandard = 'cpp17'
): Promise<JudgeRunResult> {
  if (config.runner.provider === 'judge0' && config.runner.judge0Url) {
    return runViaJudge0(code, stdin, std);
  }
  if (config.runner.provider === 'piston' && config.runner.pistonUrl) {
    return runViaPiston(code, stdin, std);
  }
  if (config.isProd && !config.runner.allowUnsafeLocal) {
    return {
      status: 'runtime_error',
      stdout: '',
      stderr:
        'Production security policy: local code execution is disabled. Configure JUDGE0_URL or PISTON_URL in server environment variables.',
      compileOutput: '',
      friendlyDiagnostics: [],
      executionTimeMs: 0,
      memoryKb: 0,
      providerUsed: 'unconfigured-prod',
      compilerInfo: 'Sandbox required in production',
    };
  }

  const safetyErr = screenCodeSafety(code);
  if (safetyErr) {
    return {
      status: 'compile_error',
      stdout: '',
      stderr: '',
      compileOutput: safetyErr,
      friendlyDiagnostics: [
        {
          line: null,
          column: null,
          severity: 'error',
          plainTitle: 'Blocked by Sandbox Safety Policy',
          raw: safetyErr,
          explanation: safetyErr,
          fixHint: 'Stick to standard C++ algorithm/data-structure headers (`<iostream>`, `<vector>`, `<algorithm>`, `<string>`, `<map>`, etc.).',
        },
      ],
      executionTimeMs: 0,
      memoryKb: 0,
      providerUsed: 'local-dev-sandbox',
      compilerInfo: 'Sandbox Policy Block',
    };
  }

  await acquireSlot();
  let tmpDir = '';
  try {
    const compiled = await compileLocal(code, std);
    tmpDir = compiled.tmpDir;
    if (!compiled.ok) {
      return {
        status: 'compile_error',
        stdout: '',
        stderr: '',
        compileOutput: compiled.compileOutput,
        friendlyDiagnostics: parseCompilerDiagnostics(compiled.compileOutput, code),
        executionTimeMs: 0,
        memoryKb: 0,
        providerUsed: 'local-dev-sandbox',
        compilerInfo: compiled.compilerInfo,
      };
    }

    const res = await runBinary(compiled.exePath, stdin, config.runner.runtimeTimeoutMs);
    return {
      status: res.status,
      stdout: res.stdout,
      stderr: res.stderr,
      compileOutput: compiled.compileOutput,
      friendlyDiagnostics:
        res.status === 'runtime_error'
          ? parseCompilerDiagnostics(res.stderr, code)
          : parseCompilerDiagnostics(compiled.compileOutput, code).filter((d) => d.severity === 'warning'),
      executionTimeMs: res.timeMs,
      memoryKb: res.memoryKb,
      providerUsed: 'local-dev-sandbox',
      compilerInfo: compiled.compilerInfo,
    };
  } finally {
    if (tmpDir) {
      await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
    }
    releaseSlot();
  }
}

export interface EvaluateSuiteResult {
  overallStatus: SubmissionStatus;
  passedCount: number;
  totalCount: number;
  maxTimeMs: number;
  maxMemoryKb: number;
  compileOutput: string;
  providerUsed: string;
  results: TestResultDetail[];
}

export async function evaluateTestSuite(
  code: string,
  testCases: Pick<TestCaseDTO, 'inputData' | 'expectedOutput' | 'isHidden' | 'isBoundary'>[],
  std: CppStandard = 'cpp17',
  options: { revealHiddenDetails?: boolean } = {}
): Promise<EvaluateSuiteResult> {
  const revealHidden = Boolean(options.revealHiddenDetails);

  // Remote providers execute per-test (no binary reuse across HTTP API calls)
  if (
    (config.runner.provider === 'judge0' && config.runner.judge0Url) ||
    (config.runner.provider === 'piston' && config.runner.pistonUrl)
  ) {
    const results: TestResultDetail[] = [];
    let passedCount = 0;
    let maxTimeMs = 0;
    let maxMemoryKb = 0;
    let overallStatus: SubmissionStatus = 'accepted';
    let compileOutput = '';
    const providerUsed = config.runner.provider;

    for (let i = 0; i < testCases.length; i++) {
      const tc = testCases[i];
      const run = await runCustomCode(code, tc.inputData, std);
      compileOutput = run.compileOutput || compileOutput;
      maxTimeMs = Math.max(maxTimeMs, run.executionTimeMs);
      maxMemoryKb = Math.max(maxMemoryKb, run.memoryKb);

      if (run.status === 'compile_error') {
        return {
          overallStatus: 'compile_error',
          passedCount: 0,
          totalCount: testCases.length,
          maxTimeMs: 0,
          maxMemoryKb: 0,
          compileOutput: run.compileOutput,
          providerUsed,
          results: [],
        };
      }

      const passed =
        run.status === 'accepted' &&
        normalizeOutput(run.stdout) === normalizeOutput(tc.expectedOutput);
      const tcStatus: SubmissionStatus = passed
        ? 'accepted'
        : run.status === 'accepted'
        ? 'wrong_answer'
        : run.status;
      if (passed) passedCount++;
      else if (overallStatus === 'accepted') overallStatus = tcStatus;

      const canReveal = !tc.isHidden || revealHidden;
      results.push({
        index: i + 1,
        isHidden: tc.isHidden,
        isBoundary: tc.isBoundary,
        passed,
        status: tcStatus,
        executionTimeMs: run.executionTimeMs,
        memoryKb: run.memoryKb,
        inputPreview: canReveal ? tc.inputData.slice(0, 300) : undefined,
        expectedPreview: canReveal ? tc.expectedOutput.slice(0, 300) : undefined,
        actualPreview: canReveal ? run.stdout.slice(0, 300) : undefined,
        errorMessage: run.stderr ? run.stderr.slice(0, 300) : undefined,
      });
    }

    return {
      overallStatus,
      passedCount,
      totalCount: testCases.length,
      maxTimeMs,
      maxMemoryKb,
      compileOutput,
      providerUsed,
      results,
    };
  }

  // Production guard
  if (config.isProd && !config.runner.allowUnsafeLocal) {
    return {
      overallStatus: 'runtime_error',
      passedCount: 0,
      totalCount: testCases.length,
      maxTimeMs: 0,
      maxMemoryKb: 0,
      compileOutput:
        'Production security policy: local code execution is disabled. Configure JUDGE0_URL or PISTON_URL.',
      providerUsed: 'unconfigured-prod',
      results: [],
    };
  }

  const safetyErr = screenCodeSafety(code);
  if (safetyErr) {
    return {
      overallStatus: 'compile_error',
      passedCount: 0,
      totalCount: testCases.length,
      maxTimeMs: 0,
      maxMemoryKb: 0,
      compileOutput: safetyErr,
      providerUsed: 'local-dev-sandbox',
      results: [],
    };
  }

  // Compile ONCE, run ALL test cases!
  await acquireSlot();
  let tmpDir = '';
  try {
    const compiled = await compileLocal(code, std);
    tmpDir = compiled.tmpDir;
    if (!compiled.ok) {
      return {
        overallStatus: 'compile_error',
        passedCount: 0,
        totalCount: testCases.length,
        maxTimeMs: 0,
        maxMemoryKb: 0,
        compileOutput: compiled.compileOutput,
        providerUsed: 'local-dev-sandbox',
        results: [],
      };
    }

    const results: TestResultDetail[] = [];
    let passedCount = 0;
    let maxTimeMs = 0;
    let overallStatus: SubmissionStatus = 'accepted';

    for (let i = 0; i < testCases.length; i++) {
      const tc = testCases[i];
      const res = await runBinary(compiled.exePath, tc.inputData, config.runner.runtimeTimeoutMs);
      maxTimeMs = Math.max(maxTimeMs, res.timeMs);

      const passed =
        res.status === 'accepted' &&
        normalizeOutput(res.stdout) === normalizeOutput(tc.expectedOutput);
      const tcStatus: SubmissionStatus = passed
        ? 'accepted'
        : res.status === 'accepted'
        ? 'wrong_answer'
        : res.status;

      if (passed) passedCount++;
      else if (overallStatus === 'accepted') overallStatus = tcStatus;

      const canReveal = !tc.isHidden || revealHidden;
      results.push({
        index: i + 1,
        isHidden: tc.isHidden,
        isBoundary: tc.isBoundary,
        passed,
        status: tcStatus,
        executionTimeMs: res.timeMs,
        memoryKb: res.memoryKb,
        inputPreview: canReveal ? tc.inputData.slice(0, 300) : undefined,
        expectedPreview: canReveal ? tc.expectedOutput.slice(0, 300) : undefined,
        actualPreview: canReveal ? res.stdout.slice(0, 300) : undefined,
        errorMessage: res.stderr ? res.stderr.slice(0, 300) : undefined,
      });
    }

    return {
      overallStatus,
      passedCount,
      totalCount: testCases.length,
      maxTimeMs,
      maxMemoryKb: 0,
      compileOutput: compiled.compileOutput,
      providerUsed: 'local-dev-sandbox',
      results,
    };
  } finally {
    if (tmpDir) {
      await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
    }
    releaseSlot();
  }
}
