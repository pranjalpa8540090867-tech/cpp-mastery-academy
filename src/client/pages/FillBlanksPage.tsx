import { useEffect, useState } from 'react';
import { Puzzle, CheckCircle2, Play, Eye, RotateCcw, Lightbulb } from 'lucide-react';
import { api } from '../lib/api';
import type { FillBlankChallengeDTO, FillBlankSubmitResult } from '../../shared/types';
import { DifficultyBadge, VerdictBadge } from '../components/StatusBadge';
import { FriendlyDiagnostics } from '../components/FriendlyDiagnostics';
import { MarkdownView } from '../components/MarkdownView';

export function FillBlanksPage() {
  const [challenges, setChallenges] = useState<FillBlankChallengeDTO[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [bandFilter, setBandFilter] = useState('');
  const [result, setResult] = useState<FillBlankSubmitResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [showClues, setShowClues] = useState(true);

  const load = async () => {
    const res = await api.get<{ challenges: FillBlankChallengeDTO[] }>('/api/learning/fill-blanks');
    setChallenges(res.challenges);
    if (!activeId && res.challenges[0]) {
      setActiveId(res.challenges[0].code);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = bandFilter
    ? challenges.filter((c) => c.difficultyBand === bandFilter)
    : challenges;

  const active = challenges.find((c) => c.code === activeId) || filtered[0] || null;
  const solvedCount = challenges.filter((c) => c.solved).length;

  const handleSelect = (c: FillBlankChallengeDTO) => {
    setActiveId(c.code);
    setAnswers({});
    setResult(null);
  };

  const handleRunTest = async () => {
    if (!active) return;
    setBusy(true);
    try {
      const res = await api.post<FillBlankSubmitResult>(`/api/learning/fill-blanks/${active.code}/submit`, {
        answers,
      });
      setResult(res);
      if (res.passed) {
        setChallenges((prev) => prev.map((c) => (c.code === active.code ? { ...c, solved: true } : c)));
      }
    } finally {
      setBusy(false);
    }
  };

  const handleReveal = async () => {
    if (!active) return;
    const res = await api.get<{ answers: Record<string, string> }>(`/api/learning/fill-blanks/${active.code}/reveal`);
    setAnswers(res.answers);
  };

  const renderCodeWithBlanks = (c: FillBlankChallengeDTO) => {
    const parts = c.templateCode.split(/(___B\d+___)/g);
    return (
      <pre className="p-4 rounded-xl bg-slate-950 text-slate-100 font-mono text-xs leading-loose overflow-x-auto">
        {parts.map((part, idx) => {
          const match = part.match(/^___(B\d+)___$/);
          if (!match) return <span key={idx}>{part}</span>;
          const bId = match[1];
          const slot = c.blanks.find((b) => b.id === bId);
          return (
            <input
              key={idx}
              type="text"
              value={answers[bId] || ''}
              onChange={(e) => setAnswers((prev) => ({ ...prev, [bId]: e.target.value }))}
              placeholder={slot?.placeholder || bId}
              className="mx-1 px-2 py-0.5 rounded bg-brand-950/90 border border-brand-400/70 text-brand-200 placeholder:text-brand-400/60 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-brand-400 min-w-[110px]"
              style={{ width: `${Math.max(12, (answers[bId]?.length || slot?.placeholder.length || 8) + 3)}ch` }}
            />
          );
        })}
      </pre>
    );
  };

  return (
    <div className="flex flex-col lg:flex-row min-h-screen">
      {/* Left Challenge List */}
      <aside className="lg:w-80 shrink-0 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f1623] p-4 max-h-72 lg:max-h-screen lg:sticky lg:top-0 overflow-y-auto space-y-3">
        <div>
          <h1 className="text-base font-extrabold flex items-center gap-2">
            <Puzzle className="w-5 h-5 text-violet-500" /> Fill-in-the-Code Tests
          </h1>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Complete the missing critical C++ lines — judged live with <code>g++</code>! ({solvedCount}/{challenges.length} passed)
          </p>
        </div>

        <div className="flex gap-1">
          {[['', 'All'], ['easy', 'Easy'], ['medium', 'Mod'], ['hard', 'Hard']].map(([v, label]) => (
            <button
              key={v}
              onClick={() => setBandFilter(v)}
              className={`flex-1 py-1 rounded text-[11px] font-semibold border transition ${
                bandFilter === v ? 'bg-violet-600 text-white border-violet-600' : 'border-slate-200 dark:border-slate-800 text-slate-500'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="space-y-1">
          {filtered.map((c) => (
            <button
              key={c.code}
              onClick={() => handleSelect(c)}
              className={`w-full text-left p-2.5 rounded-lg border transition flex items-start justify-between gap-2 ${
                active?.code === c.code
                  ? 'border-violet-500 bg-violet-500/10'
                  : 'border-transparent hover:bg-slate-100 dark:hover:bg-slate-800/50'
              }`}
            >
              <div className="min-w-0">
                <div className="text-[10px] font-mono text-slate-400">
                  {c.code} · S{c.stageNumber} · {c.difficultyBand.toUpperCase()}
                </div>
                <div className="text-xs font-semibold truncate">{c.title}</div>
              </div>
              {c.solved && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />}
            </button>
          ))}
        </div>
      </aside>

      {/* Main Challenge Workspace */}
      <div className="flex-1 p-5 lg:p-8 max-w-4xl mx-auto space-y-5">
        {!active ? (
          <div className="text-sm text-slate-500">Select a challenge to start!</div>
        ) : (
          <>
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs text-slate-400">{active.code}</span>
                <DifficultyBadge band={active.difficultyBand} level={active.difficultyLevel} />
                <span className="text-xs text-slate-500">{active.topicTitle}</span>
                {active.solved && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-500">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Passed
                  </span>
                )}
              </div>
              <h2 className="text-2xl font-extrabold">{active.title}</h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">{active.statement}</p>
            </div>

            <div className="grid sm:grid-cols-2 gap-3 text-xs">
              <div className="card-surface p-3">
                <div className="font-bold text-slate-500 mb-1">Sample Input</div>
                <pre className="font-mono bg-slate-100 dark:bg-slate-950 p-2 rounded">{active.sampleInput}</pre>
              </div>
              <div className="card-surface p-3">
                <div className="font-bold text-slate-500 mb-1">Expected Output</div>
                <pre className="font-mono bg-slate-100 dark:bg-slate-950 p-2 rounded">{active.sampleOutput}</pre>
              </div>
            </div>

            {showClues && (
              <div className="rounded-xl border border-brand-500/25 bg-brand-500/5 p-4 space-y-2">
                <div className="text-xs font-bold text-brand-600 dark:text-brand-300 flex items-center gap-1.5">
                  <Lightbulb className="w-4 h-4" /> Clues for Missing Blanks
                </div>
                <div className="grid sm:grid-cols-2 gap-2 text-xs">
                  {active.blanks.map((b) => (
                    <div key={b.id} className="p-2 rounded bg-white/70 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
                      <span className="font-mono font-bold text-violet-500 mr-1.5">[{b.id}]</span>
                      {b.clue}
                    </div>
                  ))}
                </div>
                <div className="text-[11px] text-slate-500 flex items-center gap-1 flex-wrap">
                  <strong>Key Concept:</strong>
                  <MarkdownView content={active.conceptNote} />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                  Fill in every blue box below (any valid C++ works!)
                </span>
                <div className="flex gap-2">
                  <button onClick={() => setShowClues((v) => !v)} className="btn-secondary text-xs py-1">
                    {showClues ? 'Hide Clues' : 'Show Clues'}
                  </button>
                  <button onClick={() => { setAnswers({}); setResult(null); }} className="btn-secondary text-xs py-1">
                    <RotateCcw className="w-3 h-3" /> Clear
                  </button>
                  <button onClick={handleReveal} className="btn-secondary text-xs py-1">
                    <Eye className="w-3 h-3" /> Reveal Solution
                  </button>
                </div>
              </div>
              {renderCodeWithBlanks(active)}
              <button onClick={handleRunTest} disabled={busy} className="btn-primary py-2.5 px-6">
                <Play className="w-4 h-4" /> {busy ? 'Compiling & Testing...' : 'Test My Filled Code'}
              </button>
            </div>

            {result && (
              <div className="card-surface p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <VerdictBadge status={result.status} />
                    <span className="font-mono text-xs">
                      {result.passedCount}/{result.totalCount} tests passed · {result.executionTimeMs}ms
                    </span>
                  </div>
                  {result.xpAwarded > 0 && (
                    <span className="text-xs font-bold text-emerald-500">+{result.xpAwarded} XP earned!</span>
                  )}
                </div>
                <FriendlyDiagnostics
                  diagnostics={result.friendlyDiagnostics}
                  rawOutput={result.compileOutput}
                />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
