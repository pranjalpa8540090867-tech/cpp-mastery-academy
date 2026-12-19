import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Terminal, Lightbulb, Sparkles, CheckCircle2, Puzzle, BookOpen } from 'lucide-react';
import { api } from '../lib/api';
import type { CppStandard, JudgeRunResult, TutorResponseDTO } from '../../shared/types';
import { CodeEditorPane } from '../components/CodeEditorPane';
import { VerdictBadge } from '../components/StatusBadge';
import { FriendlyDiagnostics } from '../components/FriendlyDiagnostics';
import { MarkdownView } from '../components/MarkdownView';

interface GuidedLab {
  id: string;
  label: string;
  stage: string;
  goal: string;
  concept: string;
  hint: string;
  stdin: string;
  expectedOutput: string;
  code: string;
}

const LABS: GuidedLab[] = [
  {
    id: 'sum2',
    label: '1. Sum of 2 Integers',
    stage: 'Stage 1 · Basics',
    goal: 'Read two integers from stdin and print their sum. Try changing the input to huge numbers like 100000000000 5!',
    concept: 'Use `long long` instead of `int` so numbers above ~2.14 billion do not overflow.',
    hint: 'Click **Run** to see `12`, then edit Custom Input to test negative numbers like `-10 4`.',
    stdin: '7 5',
    expectedOutput: '12',
    code: `#include <iostream>
using namespace std;

int main() {
    long long a, b;   // 64-bit safe integers
    cin >> a >> b;    // Read two numbers
    cout << (a + b) << '\\n'; // Print their sum
    return 0;
}
`,
  },
  {
    id: 'ifelse',
    label: '2. Even or Odd Check',
    stage: 'Stage 2 · Conditionals',
    goal: 'Classify any integer (even negative!) as EVEN or ODD.',
    concept: 'Checking `n % 2 == 0` works for negatives too (`-7 % 2` is `-1`, not `1`).',
    hint: 'Try testing `0`, `-7`, and `42` in Custom Input!',
    stdin: '-7',
    expectedOutput: 'ODD',
    code: `#include <iostream>
using namespace std;

int main() {
    long long n;
    cin >> n;
    if (n % 2 == 0) cout << "EVEN\\n";
    else cout << "ODD\\n";
    return 0;
}
`,
  },
  {
    id: 'loop',
    label: '3. Star Pyramid Pattern',
    stage: 'Stage 3 · Loops',
    goal: 'Print a centered triangle pyramid of height N using nested loops.',
    concept: 'On row `i` (1-indexed), print `n - i` leading spaces then `2 * i - 1` stars.',
    hint: 'Change `n` in Custom Input from `4` to `6` and watch the symmetry!',
    stdin: '4',
    expectedOutput: '   *\n  ***\n *****\n*******',
    code: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    for (int i = 1; i <= n; ++i) {
        for (int s = 0; s < n - i; ++s) cout << ' ';
        for (int k = 0; k < 2 * i - 1; ++k) cout << '*';
        cout << '\\n';
    }
    return 0;
}
`,
  },
  {
    id: 'vector',
    label: '4. Array Sum & Max',
    stage: 'Stage 5 · Arrays/STL',
    goal: 'Read N integers into a vector and print their sum and maximum value.',
    concept: 'Always initialize `mx = a[0]` (never `0`!) so all-negative arrays still work.',
    hint: 'Try changing the input to `3\n-5 -2 -9` and verify max is `-2`!',
    stdin: '5\n4 9 -2 7 1',
    expectedOutput: 'Sum: 19, Max: 9',
    code: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<long long> a(n);
    for (int i = 0; i < n; ++i) cin >> a[i];

    long long sum = 0, mx = a[0];
    for (int i = 0; i < n; ++i) {
        sum += a[i];
        if (a[i] > mx) mx = a[i];
    }
    cout << "Sum: " << sum << ", Max: " << mx << '\\n';
    return 0;
}
`,
  },
  {
    id: 'dp',
    label: '5. Climbing Stairs DP',
    stage: 'Stage 9 · Dynamic Programming',
    goal: 'Count ways to climb N stairs taking 1 or 2 steps at a time using bottom-up DP.',
    concept: 'Each step `i` is reached from `i - 1` or `i - 2`, so `dp[i] = dp[i-1] + dp[i-2]`.',
    hint: 'Compare `N = 5` (8 ways) vs `N = 10` (89 ways) — notice zero recursion overhead!',
    stdin: '5',
    expectedOutput: '8',
    code: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;
    if (n <= 1) { cout << 1 << '\\n'; return 0; }
    vector<long long> dp(n + 1, 0);
    dp[0] = 1;
    dp[1] = 1;
    for (int i = 2; i <= n; ++i) {
        dp[i] = dp[i - 1] + dp[i - 2];
    }
    cout << dp[n] << '\\n';
    return 0;
}
`,
  },
];

export function PlaygroundPage() {
  const location = useLocation();
  const passed = (location.state as { code?: string; title?: string; explanation?: string } | null) || null;

  const [labId, setLabId] = useState<string>(LABS[0].id);
  const [code, setCode] = useState(passed?.code || LABS[0].code);
  const [stdin, setStdin] = useState(LABS[0].stdin);
  const [std, setStd] = useState<CppStandard>('cpp17');
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<JudgeRunResult | null>(null);
  const [aiExplain, setAiExplain] = useState('');
  const [aiBusy, setAiBusy] = useState(false);
  const [runnerInfo, setRunnerInfo] = useState('');

  const activeLab = LABS.find((l) => l.id === labId) || LABS[0];

  useEffect(() => {
    api.get<{ provider: string; compilerInfo: string }>('/api/judge/status').then((s) => {
      setRunnerInfo(`${s.provider} · ${s.compilerInfo}`);
    });
  }, []);

  const handleSelectLab = (lab: GuidedLab) => {
    setLabId(lab.id);
    setCode(lab.code);
    setStdin(lab.stdin);
    setResult(null);
    setAiExplain('');
  };

  const handleRun = async () => {
    setRunning(true);
    try {
      const res = await api.post<JudgeRunResult>('/api/judge/run', { code, stdin, languageStd: std });
      setResult(res);
    } finally {
      setRunning(false);
    }
  };

  const handleExplain = async (mode: 'explain' | 'debug') => {
    setAiBusy(true);
    try {
      const res = await api.post<TutorResponseDTO>('/api/ai/assist', {
        mode,
        userCode: code,
        compileOutput: result?.compileOutput || result?.stderr || '',
      });
      setAiExplain(res.response);
    } finally {
      setAiBusy(false);
    }
  };

  const matchesExpected =
    result &&
    result.status === 'accepted' &&
    activeLab.expectedOutput &&
    stdin.trim() === activeLab.stdin.trim() &&
    result.stdout.replace(/\r\n/g, '\n').trim() === activeLab.expectedOutput.trim();

  return (
    <div className="p-4 lg:p-6 min-h-screen flex flex-col gap-4 max-w-7xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold flex items-center gap-2">
            <Terminal className="w-5 h-5 text-brand-500" /> Guided C++ Coding Playground
          </h1>
          <p className="text-xs text-slate-500 font-mono">{runnerInfo || 'Loading compiler...'}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/tutorials" className="btn-secondary text-xs py-1.5">
            <BookOpen className="w-3.5 h-3.5" /> Read Tutorials
          </Link>
          <Link to="/fill-blanks" className="btn-primary bg-violet-600 hover:bg-violet-500 text-xs py-1.5">
            <Puzzle className="w-3.5 h-3.5" /> Fill-in-the-Code Test
          </Link>
        </div>
      </div>

      {/* Lab Selector Pills */}
      <div className="flex flex-wrap gap-2">
        {LABS.map((lab) => (
          <button
            key={lab.id}
            onClick={() => handleSelectLab(lab)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
              labId === lab.id
                ? 'bg-brand-600 text-white border-brand-600'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {lab.label}
          </button>
        ))}
      </div>

      {/* Guided Mini-Challenge Card */}
      <div className="card-surface p-4 grid md:grid-cols-3 gap-4 border-brand-500/25 bg-brand-500/5">
        <div className="md:col-span-2 space-y-1">
          <div className="text-[11px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
            {passed?.title ? `Tutorial Example: ${passed.title}` : activeLab.stage}
          </div>
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            {passed?.explanation || activeLab.goal}
          </p>
          <div className="text-xs text-slate-600 dark:text-slate-300">
            <MarkdownView content={`**Why this matters:** ${activeLab.concept}`} />
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-3 text-xs space-y-1.5">
          <div className="font-bold flex items-center gap-1.5 text-amber-600 dark:text-amber-300">
            <Lightbulb className="w-3.5 h-3.5" /> Try This Experiment
          </div>
          <MarkdownView content={activeLab.hint} />
          <div className="font-mono text-[11px] text-slate-500 pt-1">
            Expected output for sample input: <strong className="text-emerald-500">{activeLab.expectedOutput.replace(/\n/g, ' / ')}</strong>
          </div>
        </div>
      </div>

      {/* Main Editor + Console */}
      <div className="flex-1 grid lg:grid-cols-3 gap-4 min-h-[480px]">
        <div className="lg:col-span-2 flex flex-col gap-3 min-h-[420px]">
          <div className="flex-1 min-h-[380px]">
            <CodeEditorPane
              code={code}
              onChange={setCode}
              languageStd={std}
              onStdChange={setStd}
              diagnostics={result?.friendlyDiagnostics || []}
              onRun={handleRun}
              onReset={() => { setCode(activeLab.code); setStdin(activeLab.stdin); setResult(null); }}
              onAiDebug={() => handleExplain('debug')}
              running={running}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => handleExplain('explain')} disabled={aiBusy} className="btn-secondary text-xs">
              <Sparkles className="w-3.5 h-3.5 text-violet-500" />
              {aiBusy ? 'Analyzing...' : 'Explain This Code Line-by-Line'}
            </button>
            <button onClick={() => handleExplain('debug')} disabled={aiBusy} className="btn-secondary text-xs">
              Help Me Fix Mistakes
            </button>
          </div>
          {aiExplain && (
            <div className="card-surface p-4 border-violet-500/30 bg-violet-500/5 max-h-64 overflow-y-auto">
              <MarkdownView content={aiExplain} />
            </div>
          )}
        </div>

        <div className="flex flex-col gap-4">
          <div className="card-surface p-3 space-y-2">
            <label className="text-xs font-bold text-slate-500">Custom Input (stdin)</label>
            <textarea
              value={stdin}
              onChange={(e) => setStdin(e.target.value)}
              rows={4}
              placeholder="Enter test input..."
              className="input-field font-mono text-xs resize-none"
            />
          </div>

          <div className="card-surface p-3 flex-1 flex flex-col gap-3 overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500">Output & Friendly Explanations</span>
              {result && (
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono text-slate-400">{result.executionTimeMs}ms</span>
                  <VerdictBadge status={result.status} />
                </div>
              )}
            </div>

            {matchesExpected && (
              <div className="rounded-lg border border-emerald-500/35 bg-emerald-500/10 p-2.5 text-xs font-semibold text-emerald-600 dark:text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> Awesome! Output matches the lab goal!
              </div>
            )}

            {!result ? (
              <div className="text-xs text-slate-500 space-y-2">
                <p>Click <strong>Run</strong> above to compile & execute your code.</p>
                <div className="rounded-lg bg-slate-100 dark:bg-slate-900/70 p-3 space-y-1 text-[11px]">
                  <div className="font-bold text-slate-700 dark:text-slate-300">Quick Beginner Tips</div>
                  <div>• End every statement with <code>;</code></div>
                  <div>• <code>cin &gt;&gt; x</code> reads input, <code>cout &lt;&lt; x</code> prints output</div>
                  <div>• Use <code>long long</code> for large numbers (&gt; 2 billion)</div>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {result.stdout && (
                  <pre className="rounded-lg bg-slate-950 text-emerald-300 p-3 text-xs font-mono overflow-x-auto whitespace-pre-wrap">
                    {result.stdout}
                  </pre>
                )}
                <FriendlyDiagnostics
                  diagnostics={result.friendlyDiagnostics}
                  rawOutput={result.compileOutput || result.stderr}
                  onAskAi={() => handleExplain('debug')}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
