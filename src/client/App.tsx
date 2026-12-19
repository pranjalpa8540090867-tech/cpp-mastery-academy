import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { Layout } from './components/Layout';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { LearnPage } from './pages/LearnPage';
import { PracticePage } from './pages/PracticePage';
import { ProblemPage } from './pages/ProblemPage';
import { RoadmapPage } from './pages/RoadmapPage';
import { PlaygroundPage } from './pages/PlaygroundPage';
import { AiTutorPage } from './pages/AiTutorPage';
import { NotebookPage } from './pages/NotebookPage';
import { AssessmentsPage } from './pages/AssessmentsPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { AdminPage } from './pages/AdminPage';
import { SettingsPage } from './pages/SettingsPage';
import { TutorialsPage } from './pages/TutorialsPage';
import { FillBlanksPage } from './pages/FillBlanksPage';

function Protected({ children, adminOnly = false }: { children: React.ReactNode; adminOnly?: boolean }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#0b0f17] text-sm text-slate-500">
        Loading C++ Mastery Academy...
      </div>
    );
  }
  if (!user) return <Navigate to="/auth" replace />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/auth" element={<AuthPage />} />
      <Route path="/problems/:slug" element={<Protected><ProblemPage /></Protected>} />
      <Route
        path="/*"
        element={
          <Protected>
            <Layout>
              <Routes>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/tutorials" element={<TutorialsPage />} />
                <Route path="/tutorials/:slug" element={<TutorialsPage />} />
                <Route path="/learn" element={<LearnPage />} />
                <Route path="/learn/:slug" element={<LearnPage />} />
                <Route path="/practice" element={<PracticePage />} />
                <Route path="/fill-blanks" element={<FillBlanksPage />} />
                <Route path="/roadmap" element={<RoadmapPage />} />
                <Route path="/playground" element={<PlaygroundPage />} />
                <Route path="/ai-tutor" element={<AiTutorPage />} />
                <Route path="/notebook" element={<NotebookPage />} />
                <Route path="/assessments" element={<AssessmentsPage />} />
                <Route path="/assessments/:slug" element={<AssessmentsPage />} />
                <Route path="/analytics" element={<AnalyticsPage />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="/admin" element={<Protected adminOnly><AdminPage /></Protected>} />
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Routes>
            </Layout>
          </Protected>
        }
      />
    </Routes>
  );
}
