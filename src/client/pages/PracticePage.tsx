import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Bookmark, ExternalLink, LayoutGrid, List, ChevronDown, ChevronRight } from 'lucide-react';
import { api } from '../lib/api';
import type { LearningStage, QuestionListItem } from '../../shared/types';
import { DifficultyBadge, ProgressBadge, VerificationBadge } from '../components/StatusBadge';

export function PracticePage() {
  const [stages, setStages] = useState<LearningStage[]>([]);
  const [questions, setQuestions] = useState<QuestionListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grouped' | 'table'>('grouped');
  const [collapsedTopics, setCollapsedTopics] = useState<Record<string, boolean>>({});

  const [stage, setStage] = useState('');
  const [band, setBand] = useState('');
  const [level, setLevel] = useState('');
  const [status, setStatus] = useState('');
  const [platform, setPlatform] = useState('');
  const [savedOnly, setSavedOnly] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get<{ stages: LearningStage[] }>('/api/curriculum/stages').then((r) => setStages(r.stages));
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    params.set('limit', '250');
    if (stage) params.set('stage', stage);
    if (band) params.set('band', band);
    if (level) params.set('level', level);
    if (status) params.set('status', status);
    if (platform) params.set('platform', platform);
    if (savedOnly) params.set('saved', 'true');
    if (search.trim()) params.set('search', search.trim());

    api
      .get<{ questions: QuestionListItem[]; total: number }>(`/api/questions?${params.toString()}`)
      .then((res) => {
        setQuestions(res.questions);
        setTotal(res.total);
      })
      .finally(() => setLoading(false));
  }, [stage, band, level, status, platform, savedOnly, search]);

  // Group by topic preserving stage/topic order
  const groups: { key: string; stageNumber: number; topicTitle: string; topicSlug: string; items: QuestionListItem[] }[] = [];
  const groupIdx = new Map<string, number>();
  for (const q of questions) {
    const key = `${q.stageNumber}:${q.topicSlug}`;
    if (!groupIdx.has(key)) {
      groupIdx.set(key, groups.length);
      groups.push({ key, stageNumber: q.stageNumber, topicTitle: q.topicTitle, topicSlug: q.topicSlug, items: [] });
    }
    groups[groupIdx.get(key)!].items.push(q);
  }

  return (
    <div className="p-5 lg:p-8 max-w-7xl mx-auto space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">Practice Problems (2-Int Sum → Advanced DP)</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Categorized by topic & Easy / Moderate / Hard difficulty, mapped to HackerRank, LeetCode, Striver’s A2Z Sheet & GeeksforGeeks.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-slate-500 mr-1">{total} problems</span>
          <button
            onClick={() => setViewMode('grouped')}
            className={`btn-secondary py-1.5 px-2.5 text-xs ${viewMode === 'grouped' ? 'border-brand-500 text-brand-600 dark:text-brand-400' : ''}`}
          >
            <LayoutGrid className="w-3.5 h-3.5" /> By Topic
          </button>
          <button
            onClick={() => setViewMode('table')}
            className={`btn-secondary py-1.5 px-2.5 text-xs ${viewMode === 'table' ? 'border-brand-500 text-brand-600 dark:text-brand-400' : ''}`}
          >
            <List className="w-3.5 h-3.5" /> Table
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="card-surface p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="lg:col-span-2 flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/70 px-3 focus-within:ring-2 focus-within:ring-brand-500/40 focus-within:border-brand-500">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, code (CPP-308), DP, array..."
              className="w-full bg-transparent py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
            />
          </div>
          <select value={stage} onChange={(e) => setStage(e.target.value)} className="input-field">
            <option value="">All 10 Stages</option>
            {stages.map((s) => (
              <option key={s.id} value={s.stageNumber}>
                S{s.stageNumber}: {s.title}
              </option>
            ))}
          </select>
          <select value={band} onChange={(e) => setBand(e.target.value)} className="input-field">
            <option value="">All Levels (Easy/Mod/Hard)</option>
            <option value="easy">Easy (L1–L3)</option>
            <option value="medium">Moderate (L4–L6)</option>
            <option value="hard">Hard (L7–L8)</option>
          </select>
          <select value={level} onChange={(e) => setLevel(e.target.value)} className="input-field">
            <option value="">Exact Level (1–8)</option>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <option key={n} value={n}>Level {n}</option>
            ))}
          </select>
          <div className="flex gap-2">
            <select value={status} onChange={(e) => setStatus(e.target.value)} className="input-field">
              <option value="">Any Status</option>
              <option value="not_started">Unstarted</option>
              <option value="attempted">Attempted</option>
              <option value="solved">Solved</option>
            </select>
            <button
              type="button"
              onClick={() => setSavedOnly((v) => !v)}
              title="Bookmarked only"
              className={`px-3 rounded-lg border transition ${
                savedOnly ? 'border-amber-500 bg-amber-500/15 text-amber-500' : 'border-slate-300 dark:border-slate-700 text-slate-500'
              }`}
            >
              <Bookmark className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Reference Source Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="text-slate-500 font-semibold mr-1">Reference Sheet:</span>
          {['', 'LeetCode', 'Striver', 'HackerRank', 'GeeksforGeeks', 'CSES', 'AtCoder', 'Codeforces'].map((p) => (
            <button
              key={p || 'all'}
              onClick={() => setPlatform(p)}
              className={`px-2.5 py-1 rounded-full border font-medium transition ${
                platform === p
                  ? 'bg-brand-600 text-white border-brand-600'
                  : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {p || 'All Platforms'}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="card-surface p-8 text-sm text-slate-500">Loading questions...</div>
      ) : questions.length === 0 ? (
        <div className="card-surface p-8 text-sm text-slate-500">No problems match your filters.</div>
      ) : viewMode === 'grouped' ? (
        <div className="space-y-4">
          {groups.map((g) => {
            const easyCnt = g.items.filter((x) => x.difficultyBand === 'easy').length;
            const modCnt = g.items.filter((x) => x.difficultyBand === 'medium').length;
            const hardCnt = g.items.filter((x) => x.difficultyBand === 'hard').length;
            const solvedCnt = g.items.filter((x) => x.userStatus === 'solved').length;
            const isCollapsed = Boolean(collapsedTopics[g.key]);

            return (
              <div key={g.key} className="card-surface overflow-hidden">
                <button
                  onClick={() => setCollapsedTopics((prev) => ({ ...prev, [g.key]: !prev[g.key] }))}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900/70 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-left"
                >
                  <div className="flex items-center gap-2">
                    {isCollapsed ? <ChevronRight className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                    <span className="font-mono text-xs font-bold text-brand-600 dark:text-brand-400">S{g.stageNumber}</span>
                    <span className="text-sm font-bold">{g.topicTitle}</span>
                    <Link
                      to={`/tutorials/${g.topicSlug}`}
                      onClick={(e) => e.stopPropagation()}
                      className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 hover:underline ml-1"
                    >
                      Read Tutorial →
                    </Link>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">Easy: {easyCnt}</span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-300">Mod: {modCnt}</span>
                    <span className="px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-300">Hard: {hardCnt}</span>
                    <span className="text-slate-500">{solvedCnt}/{g.items.length} solved</span>
                  </div>
                </button>

                {!isCollapsed && (
                  <div className="divide-y divide-slate-200 dark:divide-slate-800/80">
                    {g.items.map((q) => (
                      <div key={q.id} className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs text-slate-400">{q.code}</span>
                            <Link to={`/problems/${q.slug}`} className="text-sm font-semibold hover:text-brand-600 dark:hover:text-brand-400">
                              {q.title}
                            </Link>
                            {(q.platforms || []).map((pf) => (
                              <span key={pf} className="text-[10px] px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                                {pf}
                              </span>
                            ))}
                          </div>
                          <div className="text-[11px] font-mono text-slate-400">
                            {q.expectedTimeComplexity} time · {q.expectedSpaceComplexity} space
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <DifficultyBadge band={q.difficultyBand} level={q.difficultyLevel} />
                          <ProgressBadge status={q.userStatus} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 dark:bg-slate-900/70 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Problem</th>
                <th className="px-4 py-3">Topic</th>
                <th className="px-4 py-3">Difficulty</th>
                <th className="px-4 py-3">Verification</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Refs</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
              {questions.map((q) => (
                <tr key={q.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">{q.code}</td>
                  <td className="px-4 py-3">
                    <Link to={`/problems/${q.slug}`} className="font-semibold hover:text-brand-600 dark:hover:text-brand-400">
                      {q.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">S{q.stageNumber} {q.topicTitle}</td>
                  <td className="px-4 py-3"><DifficultyBadge band={q.difficultyBand} level={q.difficultyLevel} /></td>
                  <td className="px-4 py-3"><VerificationBadge status={q.verificationStatus} /></td>
                  <td className="px-4 py-3"><ProgressBadge status={q.userStatus} /></td>
                  <td className="px-4 py-3 text-right text-xs font-mono text-slate-500">
                    {q.externalRefCount > 0 ? <span className="inline-flex items-center gap-1"><ExternalLink className="w-3 h-3" />{q.externalRefCount}</span> : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
