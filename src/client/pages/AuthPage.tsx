import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Code2, CheckCircle2, Sparkles, ShieldCheck, Cpu } from 'lucide-react';

export function AuthPage() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register({ email, password, displayName });
      }
      navigate('/dashboard');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-[#0b0f17]">
      {/* Brand Panel */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 bg-gradient-to-br from-[#0f1a33] via-[#0c1428] to-[#0b0f17] text-white border-r border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600 font-mono font-bold text-lg shadow-lg shadow-brand-600/30">
            C++
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight">C++ MASTERY ACADEMY</h1>
            <p className="text-xs text-blue-300/80">From Absolute Beginner to Advanced Problem Solver</p>
          </div>
        </div>

        <div className="space-y-6 max-w-md">
          <h2 className="text-3xl font-extrabold leading-tight">
            Don’t just watch C++.<br />
            <span className="text-brand-400">Build, Debug & Master it.</span>
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            LEARN → UNDERSTAND → PRACTISE → DEBUG → IMPROVE → MASTER
          </p>
          <div className="space-y-3 text-sm text-slate-200">
            {[
              { icon: Code2, text: '10-Stage Curriculum with 105+ compiler-verified C++ problems (Levels 1–8).' },
              { icon: Sparkles, text: 'No-spoiler AI Personal Coding Tutor with 4-stage progressive hints.' },
              { icon: Cpu, text: 'Integrated Monaco C++ IDE with real compilation, hidden tests & diagnostics.' },
              { icon: ShieldCheck, text: 'Mastery-gated progression, assessments & SM-2 automatic revision notebook.' },
            ].map(({ icon: Icon, text }, idx) => (
              <div key={idx} className="flex items-start gap-3">
                <Icon className="w-4 h-4 text-brand-400 mt-0.5 shrink-0" />
                <span className="text-slate-300">{text}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          <span>Free & open-source stack · Secure sandboxed execution architecture</span>
        </div>
      </div>

      {/* Form Panel */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md card-surface p-7 space-y-6">
          <div className="lg:hidden flex items-center gap-2.5 justify-center">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white font-mono font-bold text-sm">
              C++
            </div>
            <span className="font-bold text-base">C++ Mastery Academy</span>
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              {mode === 'login' ? 'Sign in to continue' : 'Create your learner account'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {mode === 'login'
                ? 'Resume your streak, roadmap, tutorials, and coding notebook.'
                : 'Creates a permanent account saved in the relational database — sign in anytime with your email & password.'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => { setMode('login'); setError(''); }}
              className={`py-1.5 text-xs font-semibold rounded-md transition ${
                mode === 'login' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setMode('register'); setError(''); }}
              className={`py-1.5 text-xs font-semibold rounded-md transition ${
                mode === 'register' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500'
              }`}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Full Name</label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g., Rohan Sharma"
                  className="input-field"
                />
              </div>
            )}
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input-field"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300">Password</label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'register' ? 'At least 8 characters' : 'Your password'}
                className="input-field"
              />
            </div>
            <button type="submit" disabled={busy} className="w-full btn-primary py-2.5">
              {busy ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          {mode === 'login' && (
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-3 text-[11px] space-y-1.5 text-slate-600 dark:text-slate-400">
              <div className="font-semibold text-slate-700 dark:text-slate-300">Local Demo Credentials</div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono">learner@cppmastery.local / Learner!2026</span>
                <button
                  type="button"
                  onClick={() => { setEmail('learner@cppmastery.local'); setPassword('Learner!2026'); }}
                  className="text-brand-600 dark:text-brand-400 font-semibold hover:underline"
                >
                  Fill
                </button>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono">admin@cppmastery.local / AdminMastery!2026</span>
                <button
                  type="button"
                  onClick={() => { setEmail('admin@cppmastery.local'); setPassword('AdminMastery!2026'); }}
                  className="text-violet-600 dark:text-violet-400 font-semibold hover:underline"
                >
                  Fill
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
