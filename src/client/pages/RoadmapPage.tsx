import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Lock, Unlock, ArrowRight } from 'lucide-react';
import { api } from '../lib/api';
import type { LearningStage } from '../../shared/types';

export function RoadmapPage() {
  const [stages, setStages] = useState<LearningStage[]>([]);

  useEffect(() => {
    api.get<{ stages: LearningStage[] }>('/api/curriculum/stages').then((r) => setStages(r.stages));
  }, []);

  return (
    <div className="p-5 lg:p-8 max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">Mastery-Based DSA & C++ Roadmap</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Topics unlock sequentially through real mastery — complete minimum practice and reach ≥ 80% accuracy to unlock the next topic.
        </p>
      </div>

      <div className="space-y-5">
        {stages.map((st) => {
          const total = st.questionCount || 0;
          const solved = st.solvedCount || 0;
          const pct = total > 0 ? Math.round((solved / total) * 100) : 0;
          return (
            <div key={st.id} className="card-surface p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="text-xs font-mono font-semibold text-brand-600 dark:text-brand-400 uppercase">
                    Stage {st.stageNumber} of 10
                  </div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">{st.title}</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 max-w-2xl">{st.description}</p>
                </div>
                <div className="text-right">
                  <div className="font-mono text-sm font-bold">{solved} / {total}</div>
                  <div className="w-32 h-2 rounded-full bg-slate-200 dark:bg-slate-800 mt-1 overflow-hidden">
                    <div className="h-full bg-emerald-500" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-3">
                {(st.topics || []).map((t) => (
                  <div
                    key={t.id}
                    className={`rounded-xl border p-4 flex flex-col justify-between gap-3 ${
                      t.isMastered
                        ? 'border-emerald-500/35 bg-emerald-500/5'
                        : t.isUnlocked
                        ? 'border-brand-500/30 bg-brand-500/5'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 opacity-85'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold">{t.title}</span>
                        {t.isMastered ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-500">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Mastered
                          </span>
                        ) : t.isUnlocked ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-500">
                            <Unlock className="w-3.5 h-3.5" /> Unlocked
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400">
                            <Lock className="w-3.5 h-3.5" /> Locked
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{t.summary}</p>
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-mono text-slate-500">
                      <span>
                        Solved: {t.solvedCount}/{t.questionCount} (req ≥{t.minPracticeRequired}) · Acc: {t.accuracyPct}% (req ≥{t.masteryAccuracyThreshold}%)
                      </span>
                      <Link
                        to={`/learn/${t.slug}`}
                        className="inline-flex items-center gap-1 font-sans font-semibold text-brand-600 dark:text-brand-400 hover:underline"
                      >
                        Open <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
