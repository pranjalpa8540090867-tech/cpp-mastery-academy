import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  Flame,
  Target,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowRight,
  Award,
  RefreshCw,
  BookOpen,
} from 'lucide-react';
import { api } from '../lib/api';
import type { DashboardDTO } from '../../shared/types';
import { DifficultyBadge, VerdictBadge } from '../components/StatusBadge';

export function DashboardPage() {
  const [data, setData] = useState<DashboardDTO | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get<DashboardDTO>('/api/progress/dashboard')
      .then(setData)
      .catch((e) => setError(e.message || 'Failed to load dashboard.'));
  }, []);

  if (error) {
    return (
      <div className="p-6">
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-500">
          {error}
        </div>
      </div>
    );
  }

  if (!data) {
    return <div className="p-8 text-sm text-slate-500">Loading your dashboard...</div>;
  }

  const dailyPct = Math.min(100, Math.round((data.todaySolved / Math.max(1, data.profile.dailyGoal)) * 100));

  return (
    <div className="p-5 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Welcome back, {data.profile.displayName}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {data.currentStage
              ? `Stage ${data.currentStage.stageNumber}: ${data.currentStage.title}`
              : 'Begin your C++ journey'}
            {data.currentTopic ? ` · ${data.currentTopic.title}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
          <span className="px-2.5 py-1 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300">
            DB: {data.systemStatus.dbProvider}
          </span>
          <span className="px-2.5 py-1 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300">
            Judge: {data.systemStatus.runnerProvider}
          </span>
          <span className="px-2.5 py-1 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300">
            Tutor: {data.systemStatus.aiProvider}
          </span>
        </div>
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card-surface p-4 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Problems Solved</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold font-mono">
            {data.solvedCount}
            <span className="text-sm text-slate-400 font-normal"> / {data.totalQuestions}</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${data.overallProgressPct}%` }} />
          </div>
          <div className="text-[11px] text-slate-500">{data.overallProgressPct}% overall mastery</div>
        </div>

        <div className="card-surface p-4 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Coding Streak</span>
            <Flame className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold font-mono">{data.profile.streakCurrent} days</div>
          <div className="text-[11px] text-slate-500">
            Longest: {data.profile.streakLongest} days · {data.profile.totalXp} XP
          </div>
        </div>

        <div className="card-surface p-4 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Accuracy</span>
            <Target className="w-4 h-4 text-brand-500" />
          </div>
          <div className="text-2xl font-bold font-mono">{data.accuracyPct}%</div>
          <div className="text-[11px] text-slate-500 flex items-center gap-1">
            <Clock className="w-3 h-3" /> {data.timeSpentMin} min coding time
          </div>
        </div>

        <div className="card-surface p-4 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Daily Goal</span>
            <RefreshCw className="w-4 h-4 text-violet-500" />
          </div>
          <div className="text-2xl font-bold font-mono">
            {data.todaySolved}
            <span className="text-sm text-slate-400 font-normal"> / {data.profile.dailyGoal}</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div className="h-full bg-brand-500 rounded-full" style={{ width: `${dailyPct}%` }} />
          </div>
          <div className="text-[11px] text-slate-500">
            {data.pendingRevisionsCount} revision{data.pendingRevisionsCount === 1 ? '' : 's'} due
          </div>
        </div>
      </div>

      {/* Recommended Next + Easy/Medium/Hard Breakdown */}
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 card-surface p-5 flex flex-col justify-between gap-4 bg-gradient-to-br from-brand-600/10 via-white dark:via-[#111827] to-white dark:to-[#111827] border-brand-500/25">
          <div className="space-y-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">
              Recommended Next Problem
            </span>
            {data.recommendedNext ? (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs text-slate-500">{data.recommendedNext.code}</span>
                  <DifficultyBadge band={data.recommendedNext.difficultyBand} level={data.recommendedNext.difficultyLevel} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                  {data.recommendedNext.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Topic: {data.recommendedNext.topicTitle}
                </p>
              </>
            ) : (
              <p className="text-sm text-slate-500">You solved every published problem! Check back for new challenges.</p>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {data.recommendedNext && (
              <Link to={`/problems/${data.recommendedNext.slug}`} className="btn-primary">
                Solve Now <ArrowRight className="w-4 h-4" />
              </Link>
            )}
            {data.currentTopic && (
              <Link to={`/learn/${data.currentTopic.slug}`} className="btn-secondary">
                <BookOpen className="w-4 h-4" /> Review Lesson
              </Link>
            )}
          </div>
        </div>

        <div className="card-surface p-5 space-y-4">
          <h3 className="text-sm font-bold">Difficulty Breakdown</h3>
          {(
            [
              ['Easy (L1–L3)', data.easySolved, data.easyTotal, 'bg-emerald-500'],
              ['Medium (L4–L6)', data.mediumSolved, data.mediumTotal, 'bg-amber-500'],
              ['Hard (L7–L8)', data.hardSolved, data.hardTotal, 'bg-rose-500'],
            ] as const
          ).map(([label, solved, total, color]) => (
            <div key={label} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-300">{label}</span>
                <span className="font-mono font-semibold">
                  {solved} / {total}
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full ${color} rounded-full`}
                  style={{ width: `${total > 0 ? Math.round((solved / total) * 100) : 0}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Weekly Chart + Weak Areas */}
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 card-surface p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold">Weekly Practice Activity</h3>
            <span className="text-[11px] text-slate-500">Last 7 days</span>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.weeklyActivity}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: 8,
                    fontSize: 12,
                    color: '#f8fafc',
                  }}
                />
                <Bar dataKey="solved" name="Solved" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="submissions" name="Submissions" fill="#2f7df6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface p-5 space-y-3">
          <h3 className="text-sm font-bold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            Weak Areas & Revisions
          </h3>
          {data.weakAreas.length === 0 ? (
            <p className="text-xs text-slate-500">
              No weak areas flagged yet. Start solving problems and your adaptive tracker will pinpoint concepts to reinforce.
            </p>
          ) : (
            <div className="space-y-2">
              {data.weakAreas.map((w) => (
                <div
                  key={w.topicId}
                  className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-2.5 text-xs space-y-0.5"
                >
                  <div className="flex justify-between font-semibold">
                    <span>{w.topicTitle}</span>
                    <span className="font-mono text-amber-600 dark:text-amber-300">{w.accuracyPct}%</span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{w.reason}</p>
                </div>
              ))}
            </div>
          )}
          <Link to="/notebook" className="btn-secondary w-full text-xs">
            Open Coding Notebook ({data.pendingRevisionsCount} due)
          </Link>
        </div>
      </div>

      {/* Recent Submissions + Achievements */}
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 card-surface p-5 space-y-3">
          <h3 className="text-sm font-bold">Recent Submissions</h3>
          {data.recentSubmissions.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">No submissions yet. Pick a Stage 1 problem and submit your first C++ solution!</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <tr>
                    <th className="py-2 pr-3">Problem</th>
                    <th className="py-2 pr-3">Verdict</th>
                    <th className="py-2 pr-3">Tests</th>
                    <th className="py-2">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
                  {data.recentSubmissions.map((s) => (
                    <tr key={s.id}>
                      <td className="py-2 pr-3 font-medium">
                        <span className="font-mono text-slate-400 mr-1.5">{s.questionCode}</span>
                        {s.questionTitle}
                      </td>
                      <td className="py-2 pr-3"><VerdictBadge status={s.status} /></td>
                      <td className="py-2 pr-3 font-mono">{s.passedCount}/{s.totalCount}</td>
                      <td className="py-2 font-mono text-slate-500">{s.executionTimeMs}ms</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card-surface p-5 space-y-3">
          <h3 className="text-sm font-bold flex items-center gap-2">
            <Award className="w-4 h-4 text-brand-500" />
            Achievements
          </h3>
          {data.achievements.length === 0 ? (
            <p className="text-xs text-slate-500">Solve your first problem to unlock the “Hello, Accepted!” badge.</p>
          ) : (
            <div className="space-y-2">
              {data.achievements.map((a) => (
                <div key={a.code} className="rounded-lg border border-brand-500/20 bg-brand-500/5 p-2.5">
                  <div className="text-xs font-bold">{a.title}</div>
                  <div className="text-[11px] text-slate-500">{a.description}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
