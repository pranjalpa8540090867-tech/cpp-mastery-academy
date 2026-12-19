import { useEffect, useState } from 'react';
import { Settings, Database, Download } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import type { CppStandard, UserProfile } from '../../shared/types';

export function SettingsPage() {
  const { user, updateProfile } = useAuth();
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [experienceLevel, setExperienceLevel] = useState<UserProfile['experienceLevel']>(
    user?.experienceLevel || 'absolute_beginner'
  );
  const [dailyGoal, setDailyGoal] = useState(user?.dailyGoal || 2);
  const [preferredStd, setPreferredStd] = useState<CppStandard>(user?.preferredStd || 'cpp17');
  const [theme, setTheme] = useState<'dark' | 'light'>(user?.theme || 'dark');
  const [msg, setMsg] = useState('');

  const [curPwd, setCurPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [pwdMsg, setPwdMsg] = useState('');
  const [dbInfo, setDbInfo] = useState<{ provider: string; persistent: boolean; location: string } | null>(null);

  useEffect(() => {
    api.get<{ dbInfo?: { provider: string; persistent: boolean; location: string } }>('/api/auth/me')
      .then((r) => { if (r.dbInfo) setDbInfo(r.dbInfo); })
      .catch(() => {});
  }, []);

  const handleExport = async () => {
    const data = await api.get<Record<string, unknown>>('/api/auth/export-progress');
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cpp-mastery-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({ displayName, experienceLevel, dailyGoal, preferredStd, theme });
    setMsg('Settings saved!');
    setTimeout(() => setMsg(''), 3000);
  };

  const handlePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdMsg('');
    try {
      await api.post('/api/auth/change-password', { currentPassword: curPwd, newPassword: newPwd });
      setPwdMsg('Password updated successfully.');
      setCurPwd('');
      setNewPwd('');
    } catch (err: unknown) {
      setPwdMsg(err instanceof Error ? err.message : 'Password change failed.');
    }
  };

  return (
    <div className="p-5 lg:p-8 max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-extrabold flex items-center gap-2">
        <Settings className="w-6 h-6 text-brand-500" /> Settings
      </h1>

      <div className="card-surface p-5 space-y-3 border-emerald-500/25 bg-emerald-500/5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold flex items-center gap-2 text-emerald-700 dark:text-emerald-300">
            <Database className="w-4 h-4" /> Permanent Account & Database
          </h2>
          <button onClick={handleExport} className="btn-secondary text-xs py-1.5">
            <Download className="w-3.5 h-3.5" /> Export Progress Backup (JSON)
          </button>
        </div>
        <div className="grid sm:grid-cols-2 gap-2 text-xs font-mono text-slate-600 dark:text-slate-300">
          <div>Email: <strong>{user?.email}</strong></div>
          <div>Permanent ID: <strong className="break-all">{user?.userId?.slice(0, 18)}…</strong></div>
          <div>Engine: <strong>{dbInfo?.location || 'Persistent Relational DB'}</strong></div>
          <div>Role: <strong className="uppercase">{user?.role}</strong></div>
        </div>
        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          Your account, hashed password (<code>scrypt</code>), solved problems, code submissions, Fill-in-the-Code progress, tutorial checkmarks, notes, and streaks are permanently stored in the relational database and survive server restarts. To sync across devices online, point <code>DATABASE_URL</code> to a free Supabase PostgreSQL database (<code>docs/COST_AND_SETUP.md</code>).
        </p>
      </div>

      <form onSubmit={handleSave} className="card-surface p-5 space-y-4">
        <h2 className="text-sm font-bold">Learning Preferences</h2>
        <div className="space-y-1">
          <label className="text-xs text-slate-500">Display Name</label>
          <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} className="input-field" />
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs text-slate-500">Experience Level</label>
            <select value={experienceLevel} onChange={(e) => setExperienceLevel(e.target.value as UserProfile['experienceLevel'])} className="input-field">
              <option value="absolute_beginner">Absolute Beginner</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs text-slate-500">Daily Goal (problems/day)</label>
            <select value={dailyGoal} onChange={(e) => setDailyGoal(Number(e.target.value))} className="input-field">
              <option value={2}>2 questions daily</option>
              <option value={5}>5 questions daily</option>
              <option value={10}>10 questions daily</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs text-slate-500">Default C++ Standard</label>
            <select value={preferredStd} onChange={(e) => setPreferredStd(e.target.value as CppStandard)} className="input-field">
              <option value="cpp17">C++17</option>
              <option value="cpp20">C++20</option>
              <option value="cpp14">C++14</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs text-slate-500">Theme</label>
            <select value={theme} onChange={(e) => setTheme(e.target.value as 'dark' | 'light')} className="input-field">
              <option value="dark">Dark Mode</option>
              <option value="light">Light Mode</option>
            </select>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button type="submit" className="btn-primary">Save Preferences</button>
          {msg && <span className="text-xs text-emerald-500 font-semibold">{msg}</span>}
        </div>
      </form>

      <form onSubmit={handlePassword} className="card-surface p-5 space-y-4">
        <h2 className="text-sm font-bold">Security — Change Password</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          <input type="password" required placeholder="Current password" value={curPwd} onChange={(e) => setCurPwd(e.target.value)} className="input-field" />
          <input type="password" required minLength={8} placeholder="New password (min 8 chars)" value={newPwd} onChange={(e) => setNewPwd(e.target.value)} className="input-field" />
        </div>
        <div className="flex items-center gap-3">
          <button type="submit" className="btn-secondary">Update Password</button>
          {pwdMsg && <span className="text-xs text-slate-500">{pwdMsg}</span>}
        </div>
      </form>
    </div>
  );
}
