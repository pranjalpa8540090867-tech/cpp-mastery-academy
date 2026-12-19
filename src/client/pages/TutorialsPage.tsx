import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  Copy,
  Check,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  PlayCircle,
  ArrowRight,
  GraduationCap,
} from 'lucide-react';
import { api } from '../lib/api';
import type { LearningStage, TopicDetail } from '../../shared/types';
import { MarkdownView } from '../components/MarkdownView';
import { DifficultyBadge } from '../components/StatusBadge';

export function TutorialsPage() {
  const { slug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();
  const [stages, setStages] = useState<LearningStage[]>([]);
  const [topic, setTopic] = useState<TopicDetail | null>(null);
  const [completedSlugs, setCompletedSlugs] = useState<string[]>([]);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  useEffect(() => {
    Promise.all([
      api.get<{ stages: LearningStage[] }>('/api/curriculum/stages'),
      api.get<{ completedSlugs: string[] }>('/api/learning/tutorials/progress'),
    ]).then(([sRes, pRes]) => {
      setStages(sRes.stages);
      setCompletedSlugs(pRes.completedSlugs);
      if (!slug && sRes.stages[0]?.topics?.[0]) {
        navigate(`/tutorials/${sRes.stages[0].topics[0].slug}`, { replace: true });
      }
    });
  }, [slug, navigate]);

  useEffect(() => {
    if (!slug) return;
    setTopic(null);
    api.get<{ topic: TopicDetail }>(`/api/curriculum/topics/${slug}`).then((r) => setTopic(r.topic));
  }, [slug]);

  const flatTopics = stages.flatMap((s) => (s.topics || []).map((t) => ({ ...t, stageNumber: s.stageNumber })));
  const currentIdx = flatTopics.findIndex((t) => t.slug === slug);
  const prevTopic = currentIdx > 0 ? flatTopics[currentIdx - 1] : null;
  const nextTopic = currentIdx >= 0 && currentIdx < flatTopics.length - 1 ? flatTopics[currentIdx + 1] : null;
  const isCompleted = slug ? completedSlugs.includes(slug) : false;

  const handleToggleRead = async () => {
    if (!slug) return;
    const res = await api.post<{ completed: boolean }>(`/api/learning/tutorials/${slug}/toggle`);
    setCompletedSlugs((prev) =>
      res.completed ? Array.from(new Set([...prev, slug])) : prev.filter((s) => s !== slug)
    );
  };

  const handleCopy = (code: string, idx: number) => {
    navigator.clipboard?.writeText(code);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1500);
  };

  const easyQs = (topic?.questions || []).filter((q) => q.difficultyBand === 'easy');
  const medQs = (topic?.questions || []).filter((q) => q.difficultyBand === 'medium');
  const hardQs = (topic?.questions || []).filter((q) => q.difficultyBand === 'hard');

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-slate-50 dark:bg-[#0b0f17]">
      {/* GFG-style Left Tutorial Index */}
      <aside className="lg:w-72 shrink-0 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f1623] p-4 max-h-72 lg:max-h-screen lg:sticky lg:top-0 overflow-y-auto space-y-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-sm">
            <GraduationCap className="w-5 h-5" /> C++ Tutorial Handbook
          </div>
          <p className="text-[11px] text-slate-500">
            GFG-style beginner guide · {completedSlugs.length}/{flatTopics.length} read
          </p>
          <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all"
              style={{ width: `${flatTopics.length ? Math.round((completedSlugs.length / flatTopics.length) * 100) : 0}%` }}
            />
          </div>
        </div>

        {stages.map((st) => (
          <div key={st.id} className="space-y-0.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 pt-2 pb-1">
              {st.stageNumber}. {st.title}
            </div>
            {(st.topics || []).map((t) => {
              const active = t.slug === slug;
              const read = completedSlugs.includes(t.slug);
              return (
                <Link
                  key={t.id}
                  to={`/tutorials/${t.slug}`}
                  className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs transition ${
                    active
                      ? 'bg-emerald-600 text-white font-semibold'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <span className="truncate">{t.title}</span>
                  {read && <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-white' : 'text-emerald-500'}`} />}
                </Link>
              );
            })}
          </div>
        ))}
      </aside>

      {/* Center Clean Reading Article */}
      <article className="flex-1 px-5 py-6 lg:px-10 lg:py-8 max-w-4xl mx-auto space-y-8">
        {!topic ? (
          <div className="text-sm text-slate-500">Loading beginner tutorial...</div>
        ) : (
          <>
            {/* Breadcrumb & Header */}
            <header className="space-y-3 border-b border-slate-200 dark:border-slate-800 pb-6">
              <div className="flex flex-wrap items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                <span>C++ Tutorial</span>
                <span className="text-slate-400">/</span>
                <span>Stage {topic.stageNumber}: {topic.stageTitle}</span>
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                {topic.title}
              </h1>
              <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {topic.summary}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  onClick={handleToggleRead}
                  className={isCompleted ? 'btn-primary bg-emerald-600 hover:bg-emerald-500 text-xs py-1.5' : 'btn-secondary text-xs py-1.5'}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {isCompleted ? 'Marked as Read' : 'Mark Tutorial Complete'}
                </button>
                <Link to={`/fill-blanks?topic=${topic.slug}`} className="btn-secondary text-xs py-1.5">
                  Try Fill-in-the-Code Test
                </Link>
                <Link to="/assessments" className="btn-secondary text-xs py-1.5">
                  Take Single-Topic Quiz
                </Link>
              </div>
            </header>

            {/* Section 1: Core Concept */}
            <section id="concept" className="space-y-3">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-emerald-500" /> 1. Concept Explained Simply
              </h2>
              <div className="card-surface p-6 text-base leading-relaxed">
                <MarkdownView content={topic.lessonMarkdown} />
              </div>
            </section>

            {/* Section 2: Subtopics covered */}
            {topic.subtopics && topic.subtopics.length > 0 && (
              <section id="subtopics" className="space-y-3">
                <h2 className="text-lg font-bold">2. What You Will Learn Here</h2>
                <div className="grid sm:grid-cols-2 gap-3">
                  {topic.subtopics.map((st, i) => (
                    <div key={st.id} className="card-surface p-4 flex items-start gap-3">
                      <span className="h-6 w-6 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 font-mono text-xs font-bold flex items-center justify-center shrink-0">
                        {i + 1}
                      </span>
                      <div>
                        <div className="text-sm font-bold">{st.title}</div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{st.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Section 3: Worked Examples */}
            {topic.syntaxExamples.length > 0 && (
              <section id="examples" className="space-y-4">
                <h2 className="text-lg font-bold">3. Easy C++ Examples (Try & Run)</h2>
                {topic.syntaxExamples.map((ex, idx) => (
                  <div key={idx} className="card-surface overflow-hidden">
                    <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-slate-50 dark:bg-slate-900/70 border-b border-slate-200 dark:border-slate-800">
                      <span className="text-xs font-bold">{ex.title}</span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleCopy(ex.code, idx)}
                          className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-1 rounded border border-slate-300 dark:border-slate-700 hover:bg-slate-200/60 dark:hover:bg-slate-800"
                        >
                          {copiedIdx === idx ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                          {copiedIdx === idx ? 'Copied' : 'Copy'}
                        </button>
                        <Link
                          to="/playground"
                          state={{ code: ex.code, title: ex.title, explanation: ex.explanation }}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-1 rounded bg-emerald-600 text-white hover:bg-emerald-500"
                        >
                          <PlayCircle className="w-3 h-3" /> Try in Playground
                        </Link>
                      </div>
                    </div>
                    <pre className="p-4 bg-slate-950 text-slate-100 font-mono text-xs overflow-x-auto leading-relaxed">
                      <code>{ex.code}</code>
                    </pre>
                    <div className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300 space-y-1">
                      <p><strong>Explanation:</strong> {ex.explanation}</p>
                      {ex.output && (
                        <div className="font-mono text-emerald-600 dark:text-emerald-400">
                          Output: {ex.output}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </section>
            )}

            {/* Section 4: Dry Run */}
            {topic.dryRun.length > 0 && (
              <section id="dry-run" className="space-y-3">
                <h2 className="text-lg font-bold">4. Step-by-Step Dry Run</h2>
                <div className="card-surface overflow-hidden">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 dark:bg-slate-900/70 border-b border-slate-200 dark:border-slate-800">
                      <tr>
                        <th className="px-4 py-2.5 w-16">Step</th>
                        <th className="px-4 py-2.5">What Happens in Memory</th>
                        <th className="px-4 py-2.5">Why</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {topic.dryRun.map((d) => (
                        <tr key={d.step}>
                          <td className="px-4 py-2.5 font-mono font-bold text-emerald-600 dark:text-emerald-400">#{d.step}</td>
                          <td className="px-4 py-2.5 font-mono text-slate-800 dark:text-slate-100">{d.state}</td>
                          <td className="px-4 py-2.5 text-slate-600 dark:text-slate-300">{d.note}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* Section 5: Mistakes */}
            {topic.commonPitfalls.length > 0 && (
              <section id="mistakes" className="space-y-3">
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-amber-500" /> 5. Mistakes Beginners Make
                </h2>
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-5 space-y-2">
                  {topic.commonPitfalls.map((p, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200">
                      <span className="text-amber-500 font-bold">•</span>
                      <MarkdownView content={p} />
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Section 6: Practice by Easy / Moderate / Hard */}
            <section id="practice" className="space-y-3">
              <h2 className="text-lg font-bold">6. Practice This Topic (Easy → Moderate → Hard)</h2>
              <div className="grid md:grid-cols-3 gap-3">
                {(
                  [
                    ['Easy', easyQs, 'border-emerald-500/30 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400'],
                    ['Moderate', medQs, 'border-amber-500/30 bg-amber-500/5 text-amber-600 dark:text-amber-400'],
                    ['Hard', hardQs, 'border-rose-500/30 bg-rose-500/5 text-rose-600 dark:text-rose-400'],
                  ] as const
                ).map(([label, list, cls]) => (
                  <div key={label} className={`rounded-xl border p-4 space-y-2 ${cls}`}>
                    <div className="text-xs font-bold uppercase tracking-wide">
                      {label} ({list.length})
                    </div>
                    {list.length === 0 ? (
                      <p className="text-[11px] text-slate-500">Explore other levels or Practice catalog.</p>
                    ) : (
                      <div className="space-y-1.5">
                        {list.map((q) => (
                          <Link
                            key={q.id}
                            to={`/problems/${q.slug}`}
                            className="flex items-center justify-between gap-1 text-xs font-medium text-slate-800 dark:text-slate-100 hover:underline"
                          >
                            <span className="truncate">{q.code}: {q.title}</span>
                            <ArrowRight className="w-3 h-3 shrink-0" />
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
              {topic.questions.length > 0 && (
                <div className="text-xs text-slate-500 flex flex-wrap gap-2 items-center">
                  <span>All {topic.questions.length} problems sorted by difficulty:</span>
                  {topic.questions.slice(0, 4).map((q) => (
                    <Link key={q.id} to={`/problems/${q.slug}`} className="inline-flex items-center gap-1">
                      <DifficultyBadge band={q.difficultyBand} level={q.difficultyLevel} />
                    </Link>
                  ))}
                </div>
              )}
            </section>

            {/* Prev / Next Nav */}
            <nav className="flex flex-wrap items-center justify-between gap-3 pt-6 border-t border-slate-200 dark:border-slate-800">
              {prevTopic ? (
                <Link to={`/tutorials/${prevTopic.slug}`} className="btn-secondary text-xs">
                  <ChevronLeft className="w-4 h-4" /> Prev: {prevTopic.title}
                </Link>
              ) : (
                <div />
              )}
              {nextTopic && (
                <Link to={`/tutorials/${nextTopic.slug}`} className="btn-primary bg-emerald-600 hover:bg-emerald-500 text-xs">
                  Next: {nextTopic.title} <ChevronRight className="w-4 h-4" />
                </Link>
              )}
            </nav>
          </>
        )}
      </article>

      {/* Right On-This-Page TOC (GFG style) */}
      <aside className="hidden xl:block w-52 shrink-0 p-6 sticky top-0 h-screen text-xs space-y-2 border-l border-slate-200 dark:border-slate-800">
        <div className="font-bold uppercase tracking-wider text-slate-400 text-[10px] mb-2">
          On This Page
        </div>
        {[
          ['#concept', '1. Concept Explained'],
          ['#subtopics', '2. What You Learn'],
          ['#examples', '3. Easy C++ Examples'],
          ['#dry-run', '4. Visual Dry Run'],
          ['#mistakes', '5. Common Mistakes'],
          ['#practice', '6. Easy / Mod / Hard'],
        ].map(([href, label]) => (
          <a
            key={href}
            href={href}
            className="block py-1 text-slate-500 hover:text-emerald-600 dark:hover:text-emerald-400 transition"
          >
            {label}
          </a>
        ))}
      </aside>
    </div>
  );
}
