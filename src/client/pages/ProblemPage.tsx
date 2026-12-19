import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  XCircle,
  Lock,
  Unlock,
  Lightbulb,
  ExternalLink,
  Sparkles,
  RefreshCw,
  Clock,
  History,
  Info,
} from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import type {
  CppStandard,
  JudgeRunResult,
  JudgeSubmitResult,
  QuestionDetail,
  SubmissionDTO,
  TutorMode,
  TutorResponseDTO,
} from '../../shared/types';
import { CodeEditorPane } from '../components/CodeEditorPane';
import { DifficultyBadge, ProgressBadge, VerdictBadge, VerificationBadge } from '../components/StatusBadge';
import { MarkdownView } from '../components/MarkdownView';
import { FriendlyDiagnostics } from '../components/FriendlyDiagnostics';

type LeftTab = 'description' | 'hints' | 'editorial' | 'submissions' | 'related' | 'tutor';

export function ProblemPage() {
  const { slug } = useParams<{ slug: string }>();
  const { user } = useAuth();
  const [question, setQuestion] = useState<QuestionDetail | null>(null);
  const [code, setCode] = useState('');
  const [std, setStd] = useState<CppStandard>(user?.preferredStd || 'cpp17');
  const [stdin, setStdin] = useState('');
  const [leftTab, setLeftTab] = useState<LeftTab>('description');
  const [consoleTab, setConsoleTab] = useState<'input' | 'output' | 'tests'>('input');

  const [revealedHints, setRevealedHints] = useState(0);
  const [editorialRevealed, setEditorialRevealed] = useState(false);
  const [submissions, setSubmissions] = useState<SubmissionDTO[]>([]);

  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [runResult, setRunResult] = useState<JudgeRunResult | null>(null);
  const [submitResult, setSubmitResult] = useState<JudgeSubmitResult | null>(null);
  const [toast, setToast] = useState('');

  // AI Tutor panel state
  const [tutorMode, setTutorMode] = useState<TutorMode>('hint');
  const [tutorMsg, setTutorMsg] = useState('');
  const [tutorBusy, setTutorBusy] = useState(false);
  const [tutorHistory, setTutorHistory] = useState<TutorResponseDTO[]>([]);

  // Timer & resizable split
  const startedAtRef = useRef<number>(Date.now());
  const [splitPct, setSplitPct] = useState(46);
  const draggingRef = useRef(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const loadQuestion = useCallback(async () => {
    if (!slug) return;
    const res = await api.get<{ question: QuestionDetail }>(`/api/questions/${slug}`);
    const q = res.question;
    setQuestion(q);
    const localKey = `cma_draft_${q.id}`;
    const savedDraft = (() => {
      try {
        return localStorage.getItem(localKey);
      } catch {
        return null;
      }
    })();
    setCode(savedDraft || q.lastCode || q.starterCode);
    setStdin(q.sampleTestCases[0]?.inputData || '');
    setRevealedHints(q.hintsUsedCount || 0);
    setEditorialRevealed(false);
    setRunResult(null);
    setSubmitResult(null);
    startedAtRef.current = Date.now();
  }, [slug]);

  useEffect(() => {
    loadQuestion();
  }, [loadQuestion]);

  useEffect(() => {
    if (!question) return;
    if (leftTab === 'submissions') {
      api
        .get<{ submissions: SubmissionDTO[] }>(`/api/judge/submissions?questionId=${question.id}`)
        .then((r) => setSubmissions(r.submissions));
    }
  }, [leftTab, question]);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!draggingRef.current || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const pct = ((e.clientX - rect.left) / rect.width) * 100;
      setSplitPct(Math.max(28, Math.min(72, pct)));
    };
    const onUp = () => { draggingRef.current = false; };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, []);

  if (!question) return <div className="p-8 text-sm text-slate-500">Loading workspace...</div>;

  const handleSaveDraft = () => {
    try {
      localStorage.setItem(`cma_draft_${question.id}`, code);
      flash('Draft saved locally.');
    } catch {
      flash('Could not save draft.');
    }
  };

  const handleRun = async () => {
    setRunning(true);
    setConsoleTab('output');
    try {
      const res = await api.post<JudgeRunResult>('/api/judge/run', { code, stdin, languageStd: std });
      setRunResult(res);
    } catch (e: unknown) {
      flash(e instanceof Error ? e.message : 'Run failed.');
    } finally {
      setRunning(false);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setConsoleTab('tests');
    const elapsedSec = Math.round((Date.now() - startedAtRef.current) / 1000);
    try {
      const res = await api.post<JudgeSubmitResult>('/api/judge/submit', {
        questionId: question.id,
        code,
        languageStd: std,
        timeSpentSec: elapsedSec,
        hintsUsed: revealedHints,
      });
      setSubmitResult(res);
      if (res.status === 'accepted') {
        setQuestion((prev) => (prev ? { ...prev, userStatus: 'solved' } : prev));
        let msg = `Accepted! +${res.xpAwarded} XP`;
        if (res.newlyMasteredTopic) msg += ` · Mastered: ${res.newlyMasteredTopic}!`;
        if (res.newlyUnlockedTopics.length) msg += ` · Unlocked: ${res.newlyUnlockedTopics.join(', ')}`;
        flash(msg);
      } else {
        setQuestion((prev) =>
          prev && prev.userStatus === 'not_started' ? { ...prev, userStatus: 'attempted' } : prev
        );
        flash(`Verdict: ${res.status.replace(/_/g, ' ')} — added to Revision Notebook.`);
      }
    } catch (e: unknown) {
      flash(e instanceof Error ? e.message : 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRevealHint = async (level: number) => {
    setRevealedHints((prev) => Math.max(prev, level));
    try {
      await api.post(`/api/questions/${question.id}/hint-used`, { hintLevel: level });
    } catch {
      // non-fatal
    }
  };

  const handleToggleSave = async () => {
    const res = await api.post<{ saved: boolean }>(`/api/questions/${question.id}/save`);
    setQuestion((prev) => (prev ? { ...prev, isSaved: res.saved } : prev));
    flash(res.saved ? 'Saved to bookmarks.' : 'Removed from bookmarks.');
  };

  const handleQueueRevision = async () => {
    await api.post(`/api/questions/${question.id}/revision`);
    flash('Added to Spaced Repetition Revision queue.');
  };

  const handleAskTutor = async (overrideMode?: TutorMode) => {
    const m = overrideMode || tutorMode;
    setLeftTab('tutor');
    setTutorBusy(true);
    try {
      const res = await api.post<TutorResponseDTO>('/api/ai/assist', {
        mode: m,
        questionId: question.id,
        userCode: code,
        compileOutput: submitResult?.compileOutput || runResult?.compileOutput || runResult?.stderr || '',
        userMessage: tutorMsg,
        hintLevel: Math.min(4, Math.max(1, revealedHints || 1)),
      });
      setTutorHistory((prev) => [res, ...prev]);
      setTutorMsg('');
    } catch (e: unknown) {
      flash(e instanceof Error ? e.message : 'AI Tutor request failed.');
    } finally {
      setTutorBusy(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh)] overflow-hidden">
      {/* Compact Workspace Topbar */}
      <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-4 py-2 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f1623]">
        <div className="flex items-center gap-3 min-w-0">
          <Link to="/practice" className="text-slate-500 hover:text-slate-900 dark:hover:text-white">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <span className="font-mono text-xs text-slate-400">{question.code}</span>
          <h1 className="text-sm font-bold truncate">{question.title}</h1>
          <DifficultyBadge band={question.difficultyBand} level={question.difficultyLevel} />
          <ProgressBadge status={question.userStatus} />
          <VerificationBadge status={question.verificationStatus} />
        </div>
        <div className="flex items-center gap-2">
          {toast && (
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-brand-500/15 text-brand-600 dark:text-brand-300 border border-brand-500/25">
              {toast}
            </span>
          )}
          <button
            onClick={handleQueueRevision}
            className="btn-secondary py-1 px-2.5 text-xs"
            title="Mark for Spaced Repetition Revision"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Revise Later
          </button>
          <button
            onClick={handleToggleSave}
            className={`btn-secondary py-1 px-2.5 text-xs ${question.isSaved ? 'text-amber-500 border-amber-500/40' : ''}`}
            title="Bookmark Question"
          >
            <Bookmark className={`w-3.5 h-3.5 ${question.isSaved ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      {/* Split Workspace */}
      <div ref={containerRef} className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
        {/* LEFT PANEL */}
        <div
          className="flex flex-col min-h-[300px] lg:min-h-0 border-b lg:border-b-0 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden"
          style={{ width: window.innerWidth >= 1024 ? `${splitPct}%` : '100%' }}
        >
          {/* Tabs */}
          <div className="flex overflow-x-auto border-b border-slate-200 dark:border-slate-800 px-2 shrink-0 bg-slate-50 dark:bg-[#0f1623]">
            {(
              [
                ['description', 'Description'],
                ['hints', `Hints (${revealedHints}/${question.hints.length})`],
                ['editorial', 'Editorial'],
                ['submissions', 'Submissions'],
                ['related', `Related (${question.externalRefs.length})`],
                ['tutor', 'AI Tutor'],
              ] as [LeftTab, string][]
            ).map(([tab, label]) => (
              <button
                key={tab}
                onClick={() => setLeftTab(tab)}
                className={`px-3 py-2.5 text-xs font-semibold whitespace-nowrap border-b-2 transition ${
                  leftTab === tab
                    ? 'border-brand-500 text-brand-600 dark:text-brand-400'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Tab Body */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {leftTab === 'description' && (
              <>
                <div className="space-y-2">
                  <div className="flex flex-wrap gap-2 text-[11px] font-mono text-slate-500">
                    <span>Stage {question.stageNumber}</span>
                    <span>·</span>
                    <Link to={`/learn/${question.topicSlug}`} className="text-brand-500 hover:underline">
                      {question.topicTitle}
                    </Link>
                    <span>·</span>
                    <span>Time: {question.expectedTimeComplexity}</span>
                    <span>·</span>
                    <span>Space: {question.expectedSpaceComplexity}</span>
                  </div>
                  <MarkdownView content={question.statement} />
                </div>

                <div className="grid sm:grid-cols-2 gap-3 text-xs">
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3">
                    <div className="font-bold mb-1">Input Format</div>
                    <MarkdownView content={question.inputFormat} />
                  </div>
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3">
                    <div className="font-bold mb-1">Output Format</div>
                    <MarkdownView content={question.outputFormat} />
                  </div>
                </div>

                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-3 text-xs">
                  <div className="font-bold mb-1">Constraints</div>
                  <code className="font-mono text-slate-700 dark:text-slate-200">{question.constraintsText}</code>
                </div>

                <div className="space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    Sample Examples ({question.sampleTestCases.length} shown · {question.hiddenTestCount} hidden tests)
                  </div>
                  {question.sampleTestCases.map((tc, i) => (
                    <div key={tc.id} className="rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden text-xs">
                      <div className="px-3 py-1.5 bg-slate-50 dark:bg-slate-900/70 font-semibold">
                        Example {i + 1}
                      </div>
                      <div className="p-3 grid sm:grid-cols-2 gap-3 font-mono">
                        <div>
                          <div className="text-[10px] text-slate-400 uppercase mb-1">Input</div>
                          <pre className="p-2 rounded bg-slate-100 dark:bg-slate-950 overflow-x-auto">{tc.inputData || '(empty)'}</pre>
                        </div>
                        <div>
                          <div className="text-[10px] text-slate-400 uppercase mb-1">Output</div>
                          <pre className="p-2 rounded bg-slate-100 dark:bg-slate-950 overflow-x-auto">{tc.expectedOutput}</pre>
                        </div>
                      </div>
                      {tc.explanation && (
                        <div className="px-3 pb-2.5 text-slate-500 dark:text-slate-400">
                          Explanation: {tc.explanation}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </>
            )}

            {leftTab === 'hints' && (
              <div className="space-y-3">
                <div className="rounded-lg border border-brand-500/25 bg-brand-500/5 p-3 text-xs text-slate-600 dark:text-slate-300 flex items-start gap-2">
                  <Lightbulb className="w-4 h-4 text-brand-500 shrink-0 mt-0.5" />
                  <span>
                    Progressive Hint Ladder: reveal one clue at a time and pause to think before opening the next!
                  </span>
                </div>
                {question.hints.map((h) => {
                  const unlocked = h.hintOrder <= revealedHints;
                  const canUnlock = h.hintOrder === revealedHints + 1;
                  return (
                    <div key={h.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold capitalize">
                          Hint {h.hintOrder} · {h.category}
                        </span>
                        {!unlocked && (
                          <button
                            onClick={() => handleRevealHint(h.hintOrder)}
                            disabled={!canUnlock}
                            className="btn-secondary py-1 px-2.5 text-xs"
                          >
                            <Unlock className="w-3 h-3" />
                            {canUnlock ? 'Reveal Hint' : 'Unlock previous first'}
                          </button>
                        )}
                      </div>
                      {unlocked ? (
                        <MarkdownView content={h.content} />
                      ) : (
                        <div className="text-xs text-slate-400 italic flex items-center gap-1.5">
                          <Lock className="w-3 h-3" /> Hidden to encourage independent thinking.
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {leftTab === 'editorial' && (
              <div className="space-y-4">
                {!editorialRevealed ? (
                  <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-6 text-center space-y-3">
                    <Lock className="w-8 h-8 text-amber-500 mx-auto" />
                    <h3 className="text-base font-bold">Editorial Hidden by Default</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 max-w-sm mx-auto">
                      Trying the progressive hints and debugging your own attempt builds real problem-solving muscle! Ready to reveal approaches, dry run, and verified C++ code?
                    </p>
                    <button onClick={() => setEditorialRevealed(true)} className="btn-primary">
                      Reveal Full Editorial
                    </button>
                  </div>
                ) : !question.editorial ? (
                  <p className="text-sm text-slate-500">No editorial authored yet for this question.</p>
                ) : (
                  <div className="space-y-5">
                    <div className="card-surface p-4 space-y-1">
                      <h3 className="text-sm font-bold">Core Intuition</h3>
                      <p className="text-sm text-slate-600 dark:text-slate-300">{question.editorial.intuition}</p>
                    </div>

                    {question.editorial.bruteForce && (
                      <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                        <div className="flex items-center justify-between">
                          <h3 className="text-sm font-bold">1. Brute Force: {question.editorial.bruteForce.title}</h3>
                          <span className="font-mono text-[11px] text-slate-500">
                            {question.editorial.bruteForce.timeComplexity} / {question.editorial.bruteForce.spaceComplexity}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300">{question.editorial.bruteForce.summary}</p>
                      </div>
                    )}

                    {question.editorial.improved && (
                      <div className="rounded-xl border border-blue-500/25 bg-blue-500/5 p-4 space-y-2">
                        <div className="flex items-center justify-between">
                          <h3 className="text-sm font-bold">2. Improved: {question.editorial.improved.title}</h3>
                          <span className="font-mono text-[11px] text-blue-500">
                            {question.editorial.improved.timeComplexity} / {question.editorial.improved.spaceComplexity}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300">{question.editorial.improved.summary}</p>
                      </div>
                    )}

                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-bold text-emerald-700 dark:text-emerald-300">
                          Optimal Approach ({question.editorial.optimal.timeComplexity} time · {question.editorial.optimal.spaceComplexity} space)
                        </h3>
                        <VerificationBadge status={question.verificationStatus} />
                      </div>
                      <pre className="rounded-lg bg-slate-950 text-slate-100 p-3 text-xs font-mono overflow-x-auto leading-relaxed">
                        <code>{question.editorial.optimal.code}</code>
                      </pre>
                    </div>

                    <div className="card-surface p-4 space-y-2">
                      <h3 className="text-sm font-bold">Pseudocode</h3>
                      <pre className="rounded-lg bg-slate-100 dark:bg-slate-950 p-3 text-xs font-mono overflow-x-auto">
                        {question.editorial.pseudocode}
                      </pre>
                    </div>

                    <div className="card-surface p-4 space-y-2">
                      <h3 className="text-sm font-bold">Dry Run</h3>
                      <MarkdownView content={question.editorial.dryRunMarkdown} />
                    </div>
                  </div>
                )}
              </div>
            )}

            {leftTab === 'submissions' && (
              <div className="space-y-3">
                <h3 className="text-sm font-bold flex items-center gap-2">
                  <History className="w-4 h-4 text-brand-500" /> Your Submission History
                </h3>
                {submissions.length === 0 ? (
                  <p className="text-xs text-slate-500">No submissions yet for this problem.</p>
                ) : (
                  submissions.map((s) => (
                    <div key={s.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <VerdictBadge status={s.status} />
                        <span className="font-mono text-[11px] text-slate-500">
                          {s.passedCount}/{s.totalCount} tests · {s.executionTimeMs}ms · {s.languageStd.toUpperCase()}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {new Date(s.createdAt).toLocaleString()}
                        </span>
                        <button
                          onClick={() => { setCode(s.code); flash('Loaded submission into editor.'); }}
                          className="text-brand-500 font-semibold hover:underline"
                        >
                          Load into Editor
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {leftTab === 'related' && (
              <div className="space-y-5">
                <div className="space-y-2">
                  <h3 className="text-sm font-bold">Related Academy Problems</h3>
                  {question.relatedQuestions.map((r) => (
                    <Link
                      key={r.id}
                      to={`/problems/${r.slug}`}
                      className="flex items-center justify-between p-3 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition"
                    >
                      <div>
                        <span className="font-mono text-xs text-slate-400 mr-2">{r.code}</span>
                        <span className="text-xs font-semibold">{r.title}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <DifficultyBadge band={r.difficultyBand} level={r.difficultyLevel} />
                        <ProgressBadge status={r.userStatus} />
                      </div>
                    </Link>
                  ))}
                </div>

                <div className="space-y-2">
                  <h3 className="text-sm font-bold">External Platform Practice References</h3>
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-2.5 text-[11px] text-slate-500 flex items-start gap-2">
                    <Info className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                    <span>
                      Metadata and official links only. C++ Mastery Academy is not affiliated with LeetCode, HackerRank, Striver, GeeksforGeeks, CSES, Codeforces, CodeChef, or AtCoder.
                    </span>
                  </div>
                  {question.externalRefs.length === 0 ? (
                    <p className="text-xs text-slate-500">No external mappings attached yet.</p>
                  ) : (
                    question.externalRefs.map((ref) => (
                      <a
                        key={ref.id}
                        href={ref.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between p-3 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-brand-500/40 transition"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold flex items-center gap-2">
                            <span>{ref.platform}</span>
                            <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800">
                              {ref.externalId}
                            </span>
                            <span className="text-[10px] text-slate-500">{ref.difficultyLabel}</span>
                          </div>
                          <div className="text-xs text-slate-600 dark:text-slate-300 truncate">{ref.title}</div>
                          {ref.sectionLabel && (
                            <div className="text-[10px] text-slate-400">{ref.sectionLabel}</div>
                          )}
                        </div>
                        <ExternalLink className="w-4 h-4 text-brand-500 shrink-0" />
                      </a>
                    ))
                  )}
                </div>
              </div>
            )}

            {leftTab === 'tutor' && (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ['understand', 'Understand'],
                      ['logic', 'Logic'],
                      ['pseudocode', 'Pseudocode'],
                      ['hint', 'Next Hint'],
                      ['debug', 'Debug Code'],
                      ['explain', 'Explain'],
                      ['optimize', 'Optimize'],
                      ['practice', 'Related'],
                    ] as [TutorMode, string][]
                  ).map(([m, label]) => (
                    <button
                      key={m}
                      onClick={() => { setTutorMode(m); handleAskTutor(m); }}
                      disabled={tutorBusy}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition ${
                        tutorMode === m
                          ? 'bg-violet-600 text-white border-violet-600'
                          : 'border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="flex gap-2">
                  <input
                    value={tutorMsg}
                    onChange={(e) => setTutorMsg(e.target.value)}
                    placeholder="Ask a specific question about your approach..."
                    className="input-field text-xs"
                  />
                  <button
                    onClick={() => handleAskTutor()}
                    disabled={tutorBusy}
                    className="btn-primary text-xs whitespace-nowrap"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> {tutorBusy ? 'Thinking...' : 'Ask'}
                  </button>
                </div>

                <div className="space-y-3">
                  {tutorHistory.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      Click any mode above (e.g., <strong>Understand</strong>, <strong>Logic</strong>, or <strong>Debug Code</strong>). The tutor will guide you step-by-step without spoiling the full answer!
                    </p>
                  ) : (
                    tutorHistory.map((item) => (
                      <div key={item.id} className="rounded-xl border border-violet-500/25 bg-violet-500/5 p-4 space-y-2">
                        <div className="flex items-center justify-between text-[10px] font-mono uppercase text-violet-600 dark:text-violet-300">
                          <span>Mode: {item.mode}</span>
                          <span>{item.isLocalFallback ? 'Guided Tutor Engine (Local Mode)' : item.providerUsed}</span>
                        </div>
                        <MarkdownView content={item.response} />
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Resizable Handle */}
        <div
          onMouseDown={() => { draggingRef.current = true; }}
          className="hidden lg:block w-1.5 cursor-col-resize bg-slate-200 dark:bg-slate-800 hover:bg-brand-500 transition shrink-0"
          title="Drag to resize panels"
        />

        {/* RIGHT PANEL: Editor + Console */}
        <div className="flex-1 flex flex-col min-w-0 min-h-[420px] lg:min-h-0 p-2 gap-2 bg-slate-100 dark:bg-[#0b0f17] overflow-hidden">
          <div className="flex-1 min-h-[240px] overflow-hidden">
            <CodeEditorPane
              code={code}
              onChange={setCode}
              languageStd={std}
              onStdChange={setStd}
              diagnostics={
                consoleTab === 'tests' && submitResult?.friendlyDiagnostics?.length
                  ? submitResult.friendlyDiagnostics
                  : runResult?.friendlyDiagnostics || []
              }
              onRun={handleRun}
              onSubmit={handleSubmit}
              onSave={handleSaveDraft}
              onReset={() => { setCode(question.starterCode); flash('Reset to starter code.'); }}
              onAiDebug={() => handleAskTutor('debug')}
              running={running}
              submitting={submitting}
            />
          </div>

          {/* Bottom Console Drawer */}
          <div className="h-52 shrink-0 card-surface flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0f1623]">
              <div className="flex gap-1">
                {(
                  [
                    ['input', 'Custom Input'],
                    ['output', 'Output Console'],
                    ['tests', 'Test Results'],
                  ] as const
                ).map(([t, label]) => (
                  <button
                    key={t}
                    onClick={() => setConsoleTab(t)}
                    className={`px-3 py-2 text-xs font-semibold border-b-2 transition ${
                      consoleTab === t
                        ? 'border-brand-500 text-brand-600 dark:text-brand-400'
                        : 'border-transparent text-slate-500'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {submitResult && consoleTab === 'tests' && (
                <div className="flex items-center gap-2 text-xs font-mono">
                  <span>{submitResult.passedCount}/{submitResult.totalCount} passed</span>
                  <span>{submitResult.executionTimeMs}ms</span>
                  <VerdictBadge status={submitResult.status} />
                </div>
              )}
              {runResult && consoleTab === 'output' && (
                <div className="flex items-center gap-2 text-xs font-mono">
                  <span>{runResult.executionTimeMs}ms</span>
                  <VerdictBadge status={runResult.status} />
                </div>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-3 text-xs">
              {consoleTab === 'input' && (
                <textarea
                  value={stdin}
                  onChange={(e) => setStdin(e.target.value)}
                  placeholder="Enter custom test input..."
                  className="w-full h-full resize-none rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2 font-mono text-xs focus:outline-none"
                />
              )}

              {consoleTab === 'output' && (
                !runResult ? (
                  <p className="text-slate-500">Click <strong>Run</strong> to execute your code against Custom Input.</p>
                ) : (
                  <div className="space-y-2">
                    {runResult.stdout && (
                      <pre className="p-2.5 rounded-lg bg-slate-950 text-emerald-300 font-mono whitespace-pre-wrap">{runResult.stdout}</pre>
                    )}
                    <FriendlyDiagnostics
                      diagnostics={runResult.friendlyDiagnostics}
                      rawOutput={runResult.compileOutput || runResult.stderr}
                      onAskAi={() => handleAskTutor('debug')}
                    />
                  </div>
                )
              )}

              {consoleTab === 'tests' && (
                !submitResult ? (
                  <p className="text-slate-500">Click <strong>Submit</strong> to evaluate against all sample and hidden test cases.</p>
                ) : submitResult.status === 'compile_error' ? (
                  <FriendlyDiagnostics
                    diagnostics={submitResult.friendlyDiagnostics}
                    rawOutput={submitResult.compileOutput}
                    onAskAi={() => handleAskTutor('debug')}
                  />
                ) : (
                  <div className="space-y-2">
                    {submitResult.wrongAnswerTip && (
                      <FriendlyDiagnostics
                        diagnostics={[]}
                        wrongAnswerTip={submitResult.wrongAnswerTip}
                        onAskAi={() => handleAskTutor('debug')}
                      />
                    )}
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {submitResult.testResults.map((r) => (
                      <div
                        key={r.index}
                        className={`rounded-lg border p-2.5 space-y-1 ${
                          r.passed
                            ? 'border-emerald-500/30 bg-emerald-500/5'
                            : 'border-rose-500/30 bg-rose-500/5'
                        }`}
                      >
                        <div className="flex items-center justify-between font-semibold">
                          <span className="flex items-center gap-1">
                            {r.passed ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                            ) : (
                              <XCircle className="w-3.5 h-3.5 text-rose-500" />
                            )}
                            Test #{r.index} {r.isHidden ? '(Hidden)' : '(Sample)'}
                          </span>
                          <span className="font-mono text-[10px] text-slate-400">{r.executionTimeMs}ms</span>
                        </div>
                        {!r.isHidden && !r.passed && (
                          <div className="font-mono text-[10px] space-y-0.5 text-slate-500">
                            <div>Exp: {r.expectedPreview}</div>
                            <div>Got: {r.actualPreview}</div>
                          </div>
                        )}
                        {r.isHidden && (
                          <div className="text-[10px] text-slate-400">
                            {r.isBoundary ? 'Boundary case · ' : ''}Secret hidden test case
                          </div>
                        )}
                      </div>
                    ))}
                    </div>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
