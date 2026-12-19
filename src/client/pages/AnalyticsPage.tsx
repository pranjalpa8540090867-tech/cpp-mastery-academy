import { useEffect, useState } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { BarChart3 } from 'lucide-react';
import { api } from '../lib/api';

interface AnalyticsData {
  byLevel: { level: string; total: number; solved: number }[];
  byStage: { stage: string; title: string; total: number; solved: number; pct: number }[];
  verdicts: { status: string; count: number }[];
  independence: { solved: number; withoutHints: number; avgAttempts: number };
}

export function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);

  useEffect(() => {
    api.get<AnalyticsData>('/api/progress/analytics').then(setData);
  }, []);

  if (!data) return <div className="p-8 text-sm text-slate-500">Loading analytics...</div>;

  const indepPct = data.independence.solved > 0
    ? Math.round((data.independence.withoutHints / data.independence.solved) * 100)
    : 0;

  return (
    <div className="p-5 lg:p-8 max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-brand-500" /> Progress Analytics
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Track mastery across difficulty levels L1–L8, all 10 stages, verdict distribution, and independent problem solving.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="card-surface p-4">
          <div className="text-xs text-slate-500">Independent Solve Rate</div>
          <div className="text-2xl font-bold font-mono mt-1">{indepPct}%</div>
          <div className="text-[11px] text-slate-500">{data.independence.withoutHints}/{data.independence.solved} without hints</div>
        </div>
        <div className="card-surface p-4">
          <div className="text-xs text-slate-500">Avg Attempts per Solve</div>
          <div className="text-2xl font-bold font-mono mt-1">{data.independence.avgAttempts}</div>
        </div>
        <div className="card-surface p-4">
          <div className="text-xs text-slate-500">Total Submissions Logged</div>
          <div className="text-2xl font-bold font-mono mt-1">
            {data.verdicts.reduce((a, v) => a + v.count, 0)}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="card-surface p-5 space-y-3">
          <h3 className="text-sm font-bold">Progress by Difficulty Level (L1 → L8)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.byLevel}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} />
                <XAxis dataKey="level" tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', fontSize: 12, color: '#f8fafc' }} />
                <Bar dataKey="total" name="Total" fill="#334155" radius={[4, 4, 0, 0]} />
                <Bar dataKey="solved" name="Solved" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface p-5 space-y-3">
          <h3 className="text-sm font-bold">Completion by Stage (S1 → S10)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.byStage}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.25} />
                <XAxis dataKey="stage" tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', fontSize: 12, color: '#f8fafc' }} />
                <Bar dataKey="pct" name="Mastery %" fill="#2f7df6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
