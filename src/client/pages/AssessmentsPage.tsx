import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ClipboardCheck, Clock, CheckCircle2, XCircle, ArrowLeft, ExternalLink } from 'lucide-react';
import { api } from '../lib/api';
import type { AssessmentDTO, AssessmentItem } from '../../shared/types';

interface AssessmentDetail {
  id: string;
  slug: string;
  title: string;
  description: string;
  assessmentType: string;
  timeLimitMin: number;
  passScorePct: number;
  items: AssessmentItem[];
}

interface Report {
  correctCount: number;
  incorrectCount: number;
  totalCount: number;
  scorePct: number;
  passScorePct: number;
  passed: boolean;
  timeTakenSec: number;
  weakConcepts: string[];
  suggestedRevision: string;
  recommendedNextSteps: string;
  breakdown: {
    id: string;
    kind: string;
    prompt: string;
    correct: boolean;
    conceptTag: string;
    explanation: string;
  }[];
}

export function AssessmentsPage() {
  const { slug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();
  const [list, setList] = useState<AssessmentDTO[]>([]);
  const [typeFilter, setTypeFilter] = useState('');
  const [active, setActive] = useState<AssessmentDetail | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [startedAt, setStartedAt] = useState<number>(Date.now());
  const [report, setReport] = useState<Report | null>(null);
  const [history, setHistory] = useState<{ id: string; assessmentTitle: string; scorePct: number; passed: boolean; completedAt: string }[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get<{ assessments: AssessmentDTO[] }>('/api/assessments').then((r) => setList(r.assessments));
    api.get<{ attempts: typeof history }>('/api/assessments/attempts/history').then((r) => setHistory(r.attempts));
  }, [report]);

  useEffect(() => {
    if (!slug) { setActive(null); setReport(null); return; }
    api.get<{ assessment: AssessmentDetail }>(`/api/assessments/${slug}`).then((r) => {
      setActive(r.assessment);
      setAnswers({});
      setReport(null);
      setStartedAt(Date.now());
    });
  }, [slug]);

  const handleSubmit = async () => {
    if (!active) return;
    setSubmitting(true);
    try {
      const timeTakenSec = Math.round((Date.now() - startedAt) / 1000);
      const res = await api.post<{ report: Report }>(`/api/assessments/${active.slug}/submit`, {
        answers,
        timeTakenSec,
      });
      setReport(res.report);
    } finally {
      setSubmitting(false);
    }
  };

  if (slug && active) {
    return (
      <div className="p-5 lg:p-8 max-w-4xl mx-auto space-y-6">
        <button onClick={() => navigate('/assessments')} className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-brand-500">
          <ArrowLeft className="w-4 h-4" /> Back to Assessments
        </button>

        <div className="card-surface p-5 space-y-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="text-xl font-extrabold">{active.title}</h1>
            <span className="inline-flex items-center gap-1 text-xs font-mono text-amber-500">
              <Clock className="w-3.5 h-3.5" /> {active.timeLimitMin}m limit · Pass ≥ {active.passScorePct}%
            </span>
          </div>
          <p className="text-xs text-slate-500">{active.description}</p>
        </div>

        {report ? (
          <div className="space-y-4">
            <div className={`card-surface p-6 border ${report.passed ? 'border-emerald-500/40 bg-emerald-500/5' : 'border-rose-500/40 bg-rose-500/5'} space-y-2`}>
              <div className="text-2xl font-extrabold">
                {report.passed ? 'Mastery Passed!' : 'Keep Practicing'} — {report.scorePct}%
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {report.correctCount}/{report.totalCount} correct · Time: {Math.round(report.timeTakenSec / 60)}m {report.timeTakenSec % 60}s
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300"><strong>Suggested Revision:</strong> {report.suggestedRevision}</p>
              <p className="text-xs text-slate-600 dark:text-slate-300"><strong>Next Steps:</strong> {report.recommendedNextSteps}</p>
            </div>
            <div className="space-y-2">
              {report.breakdown.map((b, i) => (
                <div key={b.id} className="card-surface p-4 space-y-1">
                  <div className="flex items-start gap-2 text-sm font-semibold">
                    {b.correct ? <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" /> : <XCircle className="w-4 h-4 text-rose-500 mt-0.5 shrink-0" />}
                    <span>Q{i + 1}. {b.prompt}</span>
                  </div>
                  <div className="text-xs text-slate-500 ml-6">Concept: {b.conceptTag} — {b.explanation}</div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {active.items.map((item, idx) => (
              <div key={item.id} className="card-surface p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono uppercase text-brand-500">
                    Q{idx + 1} · {item.kind === 'coding' ? 'Live Coding Check' : 'Concept MCQ'} · {item.conceptTag}
                  </span>
                </div>
                <p className="text-sm font-semibold">{item.prompt}</p>
                {item.kind === 'mcq' && item.options && (
                  <div className="grid sm:grid-cols-2 gap-2">
                    {item.options.map((opt, optIdx) => (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => setAnswers((prev) => ({ ...prev, [item.id]: optIdx }))}
                        className={`text-left rounded-lg border px-3 py-2 text-xs transition ${
                          answers[item.id] === optIdx
                            ? 'border-brand-500 bg-brand-500/15 font-semibold'
                            : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                )}
                {item.kind === 'coding' && item.questionCode && (
                  <div className="rounded-lg border border-brand-500/25 bg-brand-500/5 p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span>Verified automatically once you solve <strong>{item.questionCode}</strong> ({item.questionTitle}) with all tests passing.</span>
                    <Link to={`/problems/${item.questionCode}`} target="_blank" className="btn-secondary py-1 text-xs">
                      Open IDE <ExternalLink className="w-3 h-3" />
                    </Link>
                  </div>
                )}
              </div>
            ))}
            <button onClick={handleSubmit} disabled={submitting} className="btn-primary py-2.5 px-6">
              {submitting ? 'Grading...' : 'Submit Assessment'}
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="p-5 lg:p-8 max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold flex items-center gap-2">
          <ClipboardCheck className="w-6 h-6 text-brand-500" /> Tests & Mastery Assessments
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Topic-wise checks, stage completion milestones, mixed-topic tests, and mock placement assessments (≥ 80% unlocks mastery).
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          ['', `All (${list.length})`],
          ['topic', `Single Topic (${list.filter((a) => a.assessmentType === 'topic').length})`],
          ['stage', 'Stage Milestones'],
          ['mixed', 'Mixed Topic'],
          ['mock_placement', 'Mock Placement'],
        ].map(([v, label]) => (
          <button
            key={v}
            onClick={() => setTypeFilter(v)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
              typeFilter === v ? 'bg-brand-600 text-white border-brand-600' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] text-slate-600 dark:text-slate-300'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {list.filter((a) => !typeFilter || a.assessmentType === typeFilter).map((a) => (
          <div key={a.id} className="card-surface p-5 flex flex-col justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-brand-500/15 text-brand-600 dark:text-brand-300">
                  {a.assessmentType.replace('_', ' ')}
                </span>
                {a.passed && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-500">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Passed ({a.bestScorePct}%)
                  </span>
                )}
              </div>
              <h3 className="text-base font-bold">{a.title}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">{a.description}</p>
            </div>
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="font-mono">{a.itemCount} items · {a.timeLimitMin}m · Pass ≥{a.passScorePct}%</span>
              <Link to={`/assessments/${a.slug}`} className="btn-primary py-1.5 text-xs">
                {a.attemptCount > 0 ? 'Retake' : 'Start Test'}
              </Link>
            </div>
          </div>
        ))}
      </div>

      {history.length > 0 && (
        <div className="card-surface p-5 space-y-3">
          <h2 className="text-sm font-bold">Attempt History</h2>
          <div className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
            {history.map((h) => (
              <div key={h.id} className="py-2 flex items-center justify-between">
                <span className="font-semibold">{h.assessmentTitle}</span>
                <span className="font-mono">
                  <span className={h.passed ? 'text-emerald-500' : 'text-rose-500'}>{h.scorePct}%</span> · {new Date(h.completedAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
