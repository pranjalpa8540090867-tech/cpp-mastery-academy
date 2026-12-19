import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  Code2,
  Map,
  TerminalSquare,
  Sparkles,
  NotebookPen,
  ClipboardCheck,
  BarChart3,
  Settings,
  ShieldCheck,
  GraduationCap,
  Puzzle,
  Sun,
  Moon,
  LogOut,
  Menu,
  X,
  Flame,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { OnboardingModal } from './OnboardingModal';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/tutorials', label: 'C++ Tutorials (GFG)', icon: GraduationCap },
  { to: '/learn', label: 'Stage Lessons', icon: BookOpen },
  { to: '/practice', label: 'Practice Problems', icon: Code2 },
  { to: '/fill-blanks', label: 'Fill-in-the-Code Test', icon: Puzzle },
  { to: '/roadmap', label: 'DSA Roadmap', icon: Map },
  { to: '/playground', label: 'Coding Playground', icon: TerminalSquare },
  { to: '/ai-tutor', label: 'AI Tutor', icon: Sparkles },
  { to: '/notebook', label: 'My Notebook', icon: NotebookPen },
  { to: '/assessments', label: 'Tests & Assessments', icon: ClipboardCheck },
  { to: '/analytics', label: 'Progress Analytics', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/auth');
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="px-4 py-4 border-b border-slate-200 dark:border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white font-mono font-bold text-sm shadow-sm">
            C++
          </div>
          <div>
            <div className="text-sm font-bold leading-tight text-slate-900 dark:text-white">
              Mastery Academy
            </div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400">
              Beginner → Advanced
            </div>
          </div>
        </div>
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-200/60 dark:hover:bg-slate-800"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition ${
                isActive
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
              }`
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}

        {user?.role === 'admin' && (
          <NavLink
            to="/admin"
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-2.5 px-3 py-2 mt-2 rounded-lg text-sm font-medium border transition ${
                isActive
                  ? 'bg-violet-600 text-white border-violet-600'
                  : 'border-violet-500/25 text-violet-600 dark:text-violet-300 bg-violet-500/5 hover:bg-violet-500/15'
              }`
            }
          >
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Admin CMS</span>
          </NavLink>
        )}
      </nav>

      <div className="p-3 border-t border-slate-200 dark:border-slate-800/80 space-y-2">
        {user && (
          <div className="flex items-center justify-between px-2.5 py-2 rounded-lg bg-slate-100 dark:bg-slate-900/70">
            <div className="min-w-0">
              <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                {user.displayName}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Flame className="w-3 h-3 text-amber-500" />
                {user.streakCurrent}d streak · {user.totalXp} XP
              </div>
            </div>
            <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-brand-500/15 text-brand-600 dark:text-brand-300">
              {user.role}
            </span>
          </div>
        )}
        <div className="flex items-center gap-2">
          <button
            onClick={toggleTheme}
            className="flex-1 btn-secondary py-1.5 text-xs"
            type="button"
          >
            {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            {theme === 'dark' ? 'Light' : 'Dark'}
          </button>
          <button
            onClick={handleLogout}
            className="btn-secondary py-1.5 px-2.5 text-xs text-rose-600 dark:text-rose-400"
            title="Sign out"
            type="button"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-[#0b0f17] text-slate-900 dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 border-r border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#0f1623]">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-50 w-64 bg-white dark:bg-[#0f1623] border-r border-slate-200 dark:border-slate-800 h-full">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-[#0f1623]/90 backdrop-blur">
          <button
            onClick={() => setMobileOpen(true)}
            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-bold text-sm">C++ Mastery Academy</span>
          <button onClick={toggleTheme} className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800">
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </header>

        <main className="flex-1 min-w-0">{children}</main>
      </div>

      <OnboardingModal />
    </div>
  );
}
