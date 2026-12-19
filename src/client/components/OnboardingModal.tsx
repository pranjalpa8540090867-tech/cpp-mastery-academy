import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import type { CppStandard, UserProfile } from '../../shared/types';
import { Code2, Rocket, Target } from 'lucide-react';

export function OnboardingModal() {
  const { user, updateProfile } = useAuth();
  const [level, setLevel] = useState<UserProfile['experienceLevel']>(
    user?.experienceLevel || 'absolute_beginner'
  );
  const [goal, setGoal] = useState<number>(user?.dailyGoal || 2);
  const [std, setStd] = useState<CppStandard>(user?.preferredStd || 'cpp17');
  const [saving, setSaving] = useState(false);

  if (!user || user.onboardingCompleted) return null;

  const handleFinish = async () => {
    setSaving(true);
    try {
      await updateProfile({
        experienceLevel: level,
        dailyGoal: goal,
        preferredStd: std,
        onboardingCompleted: true,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-2xl p-6 space-y-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600 text-white">
            <Rocket className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Welcome to C++ Mastery Academy, {user.displayName}!
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              LEARN → UNDERSTAND → PRACTISE → DEBUG → IMPROVE → MASTER
            </p>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wide text-slate-500 flex items-center gap-1.5">
            <Code2 className="w-3.5 h-3.5" /> Current C++ Experience
          </label>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                ['absolute_beginner', 'Absolute Beginner', 'Starting from zero'],
                ['beginner', 'Beginner', 'Know basic syntax'],
                ['intermediate', 'Intermediate', 'Arrays, STL, basic DSA'],
                ['advanced', 'Advanced', 'DP, Graphs, CP'],
              ] as const
            ).map(([val, title, desc]) => (
              <button
                key={val}
                type="button"
                onClick={() => setLevel(val)}
                className={`rounded-xl border p-3 text-left transition ${
                  level === val
                    ? 'border-brand-500 bg-brand-500/10'
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                <div className="text-sm font-semibold text-slate-900 dark:text-white">{title}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">{desc}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wide text-slate-500 flex items-center gap-1.5">
            <Target className="w-3.5 h-3.5" /> Daily Coding Goal
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              [2, 'Steady (2/day)'],
              [5, 'Focused (5/day)'],
              [10, 'Intensive (10/day)'],
            ].map(([n, label]) => (
              <button
                key={n as number}
                type="button"
                onClick={() => setGoal(n as number)}
                className={`rounded-xl border py-2.5 text-xs font-semibold transition ${
                  goal === n
                    ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>Preferred C++ Standard:</span>
            <select
              value={std}
              onChange={(e) => setStd(e.target.value as CppStandard)}
              className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 font-mono"
            >
              <option value="cpp17">C++17</option>
              <option value="cpp20">C++20</option>
              <option value="cpp14">C++14</option>
            </select>
          </div>
          <button onClick={handleFinish} disabled={saving} className="btn-primary">
            {saving ? 'Starting...' : 'Start Stage 1 →'}
          </button>
        </div>
      </div>
    </div>
  );
}
