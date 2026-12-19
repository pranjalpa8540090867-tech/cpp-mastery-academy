import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Lock, CheckCircle2, ArrowRight, BookOpen, AlertCircle, PlayCircle } from 'lucide-react';
import { api } from '../lib/api';
import type { LearningStage, TopicDetail } from '../../shared/types';
import { MarkdownView } from '../components/MarkdownView';
import { DifficultyBadge, ProgressBadge } from '../components/StatusBadge';

export function LearnPage() {
  const { slug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();
  const [stages, setStages] = useState<LearningStage[]>([]);
  const [topic, setTopic] = useState<TopicDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<{ stages: LearningStage[] }>('/api/curriculum/stages').then((res) => {
      setStages(res.stages);
      if (!slug && res.stages[0]?.topics?.[0]) {
        navigate(`/learn/${res.stages[0].topics[0].slug}`, { replace: true });
      }
      setLoading(false);
    });
  }, [slug, navigate]);

  useEffect(() => {
    if (!slug) return;
    setTopic(null);
    api
      .get<{ topic: TopicDetail }>(`/api/curriculum/topics/${slug}`)
      .then((res) => setTopic(res.topic))
      .catch(() => setTopic(null));
  }, [slug]);

  if (loading) return <div className="p-8 text-sm text-slate-500">Loading C++ curriculum...</div>;

  return (
    <div className="flex flex-col lg:flex-row min-h-[calc(100vh-1rem)]">
      {/* Topic Navigation Rail */}
      <div className="lg:w-80 shrink-0 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f1623] p-4 max-h-[340px] lg:max-h-screen lg:sticky lg:top-0 overflow-y-auto space-y-4">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-brand-500" />
          <h2 className="text-sm font-bold">10-Stage C++ Curriculum</h2>
        </div>

        {stages.map((st) => (
          <div key={st.id} className="space-y-1">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-2">
              Stage {st.stageNumber}: {st.title}
            </div>
            {(st.topics || []).map((t) => {
              const active = t.slug === slug;
              return (
                <Link
                  key={t.id}
                  to={`/learn/${t.slug}`}
                  className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs transition ${
                    active
                      ? 'bg-brand-600 text-white font-semibold'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <span className="truncate">{t.title}</span>
                  <span className="shrink-0 flex items-center gap-1">
                    {t.isMastered ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    ) : !t.isUnlocked ? (
                      <Lock className="w-3 h-3 opacity-60" />
                    ) : (
                      <span className="font-mono text-[10px] opacity-80">
                        {t.solvedCount}/{t.questionCount}
                      </span>
                    )}
                  </span>
                </Link>
              );
            })}
          </div>
        ))}
      </div>

      {/* Lesson Content */}
      <div className="flex-1 p-5 lg:p-8 max-w-4xl space-y-6">
        {!topic ? (
          <div className="text-sm text-slate-500">Loading lesson...</div>
        ) : (
          <>
            <div className="space-y-2 border-b border-slate-200 dark:border-slate-800 pb-5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="font-mono uppercase">Stage {topic.stageNumber}</span>
                <span>·</span>
                <span>{topic.stageTitle}</span>
                {topic.isMastered && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500 font-semibold">
                    Mastered
                  </span>
                )}
                {!topic.isUnlocked && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-500 font-semibold">
                    <Lock className="w-3 h-3" /> Mastery Locked (preview mode)
                  </span>
                )}
              </div>
              <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">{topic.title}</h1>
              <p className="text-sm text-slate-600 dark:text-slate-400">{topic.summary}</p>
              <div className="flex flex-wrap gap-3 text-xs pt-1 text-slate-500">
                <span>Mastery requirement: solve ≥ <strong>{topic.minPracticeRequired}</strong> problems</span>
                <span>·</span>
                <span>Accuracy target: ≥ <strong>{topic.masteryAccuracyThreshold}%</strong></span>
                <span>·</span>
                <span>Your progress: <strong>{topic.solvedCount}/{topic.questionCount}</strong> ({topic.accuracyPct}%)</span>
              </div>
            </div>

            {/* Conceptual Lesson */}
            <div className="card-surface p-5">
              <MarkdownView content={topic.lessonMarkdown} />
            </div>

            {/* Syntax Examples */}
            {topic.syntaxExamples.length > 0 && (
              <div className="space-y-3">
                <h2 className="text-base font-bold">Syntax Examples</h2>
                {topic.syntaxExamples.map((ex, idx) => (
                  <div key={idx} className="card-surface overflow-hidden">
                    <div className="px-4 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 text-xs font-semibold">
                      {ex.title}
                    </div>
                    <pre className="p-4 text-xs font-mono bg-slate-950 text-slate-100 overflow-x-auto leading-relaxed">
                      <code>{ex.code}</code>
                    </pre>
                    <div className="px-4 py-2.5 text-xs text-slate-600 dark:text-slate-300 flex flex-wrap justify-between gap-2">
                      <span>{ex.explanation}</span>
                      {ex.output && <code className="font-mono text-emerald-600 dark:text-emerald-400">Output: {ex.output}</code>}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Dry Run Walkthrough */}
            {topic.dryRun.length > 0 && (
              <div className="card-surface p-5 space-y-3">
                <h2 className="text-base font-bold flex items-center gap-2">
                  <PlayCircle className="w-4 h-4 text-brand-500" /> Step-by-Step Dry Run
                </h2>
                <div className="space-y-2">
                  {topic.dryRun.map((d) => (
                    <div key={d.step} className="flex items-start gap-3 text-xs p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/60">
                      <span className="h-5 w-5 rounded-full bg-brand-600 text-white font-mono flex items-center justify-center shrink-0 text-[11px]">
                        {d.step}
                      </span>
                      <div>
                        <code className="font-mono font-semibold text-slate-800 dark:text-slate-100">{d.state}</code>
                        <div className="text-slate-500 dark:text-slate-400 mt-0.5">{d.note}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Common Pitfalls */}
            {topic.commonPitfalls.length > 0 && (
              <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-5 space-y-2">
                <h2 className="text-sm font-bold text-amber-700 dark:text-amber-300 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" /> Common Beginner Pitfalls
                </h2>
                <ul className="list-disc ml-5 space-y-1 text-xs text-slate-700 dark:text-slate-300">
                  {topic.commonPitfalls.map((p, idx) => (
                    <li key={idx}>{p}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Progressive Practice List */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold">Progressive Practice Exercises (L1 → L8)</h2>
                <Link to="/assessments" className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline">
                  Take Topic Assessment →
                </Link>
              </div>
              <div className="card-surface divide-y divide-slate-200 dark:divide-slate-800">
                {topic.questions.map((q) => (
                  <Link
                    key={q.id}
                    to={`/problems/${q.slug}`}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-slate-400">{q.code}</span>
                        <span className="text-sm font-semibold text-slate-900 dark:text-white">{q.title}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 font-mono">
                        {q.expectedTimeComplexity} time · {q.expectedSpaceComplexity} space
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <DifficultyBadge band={q.difficultyBand} level={q.difficultyLevel} />
                      <ProgressBadge status={q.userStatus} />
                      <ArrowRight className="w-4 h-4 text-slate-400" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
