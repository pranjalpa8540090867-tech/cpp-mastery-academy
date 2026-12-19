import { useCallback, useEffect, useState } from 'react';
import { ShieldCheck, Upload, CheckCircle2, Trash2, Plus, Play } from 'lucide-react';
import { api } from '../lib/api';
import type { LearningStage, VerificationStatus } from '../../shared/types';
import { VerificationBadge } from '../components/StatusBadge';

interface AdminQuestion {
  id: string;
  code: string;
  title: string;
  topicTitle: string;
  stageNumber: number;
  difficultyLevel: number;
  verificationStatus: VerificationStatus;
  testCount: number;
  primarySolutionId: string | null;
}

export function AdminPage() {
  const [tab, setTab] = useState<'questions' | 'create' | 'import' | 'verifications' | 'curriculum'>('questions');
  const [overview, setOverview] = useState<Record<string, number> | null>(null);
  const [questions, setQuestions] = useState<AdminQuestion[]>([]);
  const [stages, setStages] = useState<LearningStage[]>([]);
  const [verifications, setVerifications] = useState<{ id: string; questionCode: string; questionTitle: string; status: VerificationStatus; compileOk: boolean; samplePassed: number; sampleTotal: number; hiddenPassed: number; hiddenTotal: number; maxTimeMs: number; providerUsed: string; createdAt: string }[]>([]);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [msg, setMsg] = useState('');

  // Create form
  const [form, setForm] = useState({
    code: '',
    topicId: '',
    title: '',
    statement: '',
    inputFormat: 'Standard input',
    outputFormat: 'Standard output',
    constraintsText: '1 <= N <= 10^5',
    difficultyLevel: 2,
    sampleInput: '',
    sampleOutput: '',
    hiddenInput: '',
    hiddenOutput: '',
    referenceSolution: '',
    hints: '',
  });

  // Bulk import
  const [importFormat, setImportFormat] = useState<'json' | 'csv'>('json');
  const [importPayload, setImportPayload] = useState('');
  const [importReport, setImportReport] = useState('');

  // Add topic
  const [newTopic, setNewTopic] = useState({ stageId: '', title: '', summary: '', orderIndex: 10 });

  const loadData = useCallback(async () => {
    const [ov, qs, st, vr] = await Promise.all([
      api.get<Record<string, number>>('/api/admin/overview'),
      api.get<{ questions: AdminQuestion[] }>('/api/admin/questions'),
      api.get<{ stages: LearningStage[] }>('/api/curriculum/stages'),
      api.get<{ verifications: typeof verifications }>('/api/admin/verifications'),
    ]);
    setOverview(ov);
    setQuestions(qs.questions);
    setStages(st.stages);
    setVerifications(vr.verifications);
    if (!form.topicId && st.stages[0]?.topics?.[0]?.id) {
      setForm((p) => ({ ...p, topicId: st.stages[0].topics![0].id }));
    }
    if (!newTopic.stageId && st.stages[0]?.id) {
      setNewTopic((p) => ({ ...p, stageId: st.stages[0].id }));
    }
  }, [form.topicId, newTopic.stageId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleVerify = async (solId: string) => {
    setVerifyingId(solId);
    setMsg('');
    try {
      const res = await api.post<{ verification: { status: string; samplePassed: number; sampleTotal: number; hiddenPassed: number; hiddenTotal: number } }>(
        `/api/admin/solutions/${solId}/verify`
      );
      setMsg(`Verification finished: ${res.verification.status} (${res.verification.samplePassed}/${res.verification.sampleTotal} sample, ${res.verification.hiddenPassed}/${res.verification.hiddenTotal} hidden).`);
      loadData();
    } catch (e: unknown) {
      setMsg(e instanceof Error ? e.message : 'Verification error');
    } finally {
      setVerifyingId(null);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/api/admin/questions', {
        ...form,
        difficultyLevel: Number(form.difficultyLevel),
        hints: form.hints.split('\n').map((h) => h.trim()).filter(Boolean),
      });
      setMsg(`Created question ${form.code}!`);
      setForm((p) => ({ ...p, code: '', title: '', statement: '', referenceSolution: '', hints: '' }));
      loadData();
    } catch (e: unknown) {
      setMsg(e instanceof Error ? e.message : 'Create failed.');
    }
  };

  const handleImport = async () => {
    try {
      const res = await api.post<{ imported: number; skippedDuplicates: string[]; errors: { index: number; message: string }[] }>(
        '/api/admin/questions/import',
        { format: importFormat, payload: importPayload }
      );
      setImportReport(JSON.stringify(res, null, 2));
      loadData();
    } catch (e: unknown) {
      setImportReport(e instanceof Error ? e.message : 'Import failed.');
    }
  };

  const handleArchive = async (id: string) => {
    await api.del(`/api/admin/questions/${id}`);
    loadData();
  };

  const handleAddTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/api/admin/topics', newTopic);
    setMsg(`Added topic "${newTopic.title}"`);
    setNewTopic((p) => ({ ...p, title: '', summary: '' }));
    loadData();
  };

  const allTopics = stages.flatMap((s) => (s.topics || []).map((t) => ({ ...t, stageNumber: s.stageNumber })));

  return (
    <div className="p-5 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-violet-500" /> Admin Panel & Question CMS
        </h1>
        <p className="text-sm text-slate-500">
          Manage questions, test cases, external links, curriculum order, CSV/JSON bulk imports, and multi-stage solution verification.
        </p>
      </div>

      {overview && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            ['Total Questions', overview.questionsTotal],
            ['Verified Solutions', overview.questionsVerified],
            ['Pending Verification', overview.questionsPending],
            ['External Mappings', overview.externalRefsTotal],
          ].map(([label, val]) => (
            <div key={label as string} className="card-surface p-4">
              <div className="text-xs text-slate-500">{label}</div>
              <div className="text-2xl font-bold font-mono">{val}</div>
            </div>
          ))}
        </div>
      )}

      {msg && (
        <div className="rounded-lg border border-brand-500/30 bg-brand-500/10 px-4 py-2.5 text-xs text-brand-700 dark:text-brand-300">
          {msg}
        </div>
      )}

      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800">
        {(
          [
            ['questions', 'Question Bank'],
            ['create', 'Add Question'],
            ['import', 'Bulk CSV/JSON Import'],
            ['verifications', 'Verification History'],
            ['curriculum', 'Curriculum Topics'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition ${
              tab === id ? 'border-violet-500 text-violet-600 dark:text-violet-300' : 'border-transparent text-slate-500'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'questions' && (
        <div className="card-surface overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 dark:bg-slate-900/70 border-b border-slate-200 dark:border-slate-800 text-slate-500">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Stage/Topic</th>
                <th className="px-4 py-3">Tests</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {questions.map((q) => (
                <tr key={q.id}>
                  <td className="px-4 py-2.5 font-mono">{q.code}</td>
                  <td className="px-4 py-2.5 font-semibold">{q.title}</td>
                  <td className="px-4 py-2.5 text-slate-500">S{q.stageNumber} · {q.topicTitle}</td>
                  <td className="px-4 py-2.5 font-mono">{q.testCount}</td>
                  <td className="px-4 py-2.5"><VerificationBadge status={q.verificationStatus} /></td>
                  <td className="px-4 py-2.5 text-right space-x-2 whitespace-nowrap">
                    {q.primarySolutionId && (
                      <button
                        onClick={() => handleVerify(q.primarySolutionId!)}
                        disabled={verifyingId === q.primarySolutionId}
                        className="btn-secondary py-1 px-2 text-[11px]"
                      >
                        <Play className="w-3 h-3" /> {verifyingId === q.primarySolutionId ? 'Verifying...' : 'Verify'}
                      </button>
                    )}
                    <button onClick={() => handleArchive(q.id)} className="p-1 text-slate-400 hover:text-rose-500" title="Archive">
                      <Trash2 className="w-3.5 h-3.5 inline" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'create' && (
        <form onSubmit={handleCreate} className="card-surface p-5 space-y-3 max-w-3xl">
          <div className="grid sm:grid-cols-3 gap-3">
            <input required placeholder="Code (e.g. CPP-399)" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className="input-field" />
            <select required value={form.topicId} onChange={(e) => setForm({ ...form, topicId: e.target.value })} className="input-field sm:col-span-2">
              {allTopics.map((t) => (
                <option key={t.id} value={t.id}>S{t.stageNumber}: {t.title}</option>
              ))}
            </select>
          </div>
          <div className="grid sm:grid-cols-4 gap-3">
            <input required placeholder="Question Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-field sm:col-span-3" />
            <select value={form.difficultyLevel} onChange={(e) => setForm({ ...form, difficultyLevel: Number(e.target.value) })} className="input-field">
              {[1,2,3,4,5,6,7,8].map((n) => <option key={n} value={n}>Level {n}</option>)}
            </select>
          </div>
          <textarea required rows={3} placeholder="Problem statement..." value={form.statement} onChange={(e) => setForm({ ...form, statement: e.target.value })} className="input-field" />
          <div className="grid sm:grid-cols-2 gap-3">
            <input placeholder="Sample Input" value={form.sampleInput} onChange={(e) => setForm({ ...form, sampleInput: e.target.value })} className="input-field font-mono text-xs" />
            <input required placeholder="Sample Output" value={form.sampleOutput} onChange={(e) => setForm({ ...form, sampleOutput: e.target.value })} className="input-field font-mono text-xs" />
            <input placeholder="Hidden Input" value={form.hiddenInput} onChange={(e) => setForm({ ...form, hiddenInput: e.target.value })} className="input-field font-mono text-xs" />
            <input placeholder="Hidden Output" value={form.hiddenOutput} onChange={(e) => setForm({ ...form, hiddenOutput: e.target.value })} className="input-field font-mono text-xs" />
          </div>
          <textarea rows={3} placeholder="Hints (one per line, up to 4)..." value={form.hints} onChange={(e) => setForm({ ...form, hints: e.target.value })} className="input-field text-xs" />
          <textarea rows={6} placeholder="Candidate C++ reference solution..." value={form.referenceSolution} onChange={(e) => setForm({ ...form, referenceSolution: e.target.value })} className="input-field font-mono text-xs" />
          <button type="submit" className="btn-primary"><Plus className="w-4 h-4" /> Save Question</button>
        </form>
      )}

      {tab === 'import' && (
        <div className="card-surface p-5 space-y-4">
          <div className="flex items-center gap-3">
            <select value={importFormat} onChange={(e) => setImportFormat(e.target.value as 'json' | 'csv')} className="input-field w-40">
              <option value="json">JSON Array</option>
              <option value="csv">CSV</option>
            </select>
            <span className="text-xs text-slate-500">Automatically validates schema & skips duplicates by code, slug, or title.</span>
          </div>
          <textarea
            rows={10}
            value={importPayload}
            onChange={(e) => setImportPayload(e.target.value)}
            placeholder={
              importFormat === 'json'
                ? '[{"code":"CPP-999","topicSlug":"loops-and-patterns","title":"Print Hello","statement":"Print Hi.","inputFormat":"None","outputFormat":"Hi","difficultyLevel":1,"testCases":[{"inputData":"","expectedOutput":"Hi","isHidden":false}]}]'
                : 'code,topicSlug,title,statement,difficultyLevel,sampleInput,sampleOutput,hiddenInput,hiddenOutput'
            }
            className="input-field font-mono text-xs"
          />
          <button onClick={handleImport} className="btn-primary">
            <Upload className="w-4 h-4" /> Run Bulk Import
          </button>
          {importReport && (
            <pre className="p-3 rounded-lg bg-slate-950 text-emerald-300 text-xs font-mono overflow-x-auto">
              {importReport}
            </pre>
          )}
        </div>
      )}

      {tab === 'verifications' && (
        <div className="card-surface overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 dark:bg-slate-900/70 border-b border-slate-200 dark:border-slate-800 text-slate-500">
              <tr>
                <th className="px-4 py-3">Question</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Compile</th>
                <th className="px-4 py-3">Sample</th>
                <th className="px-4 py-3">Hidden</th>
                <th className="px-4 py-3">Time</th>
                <th className="px-4 py-3">Provider</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {verifications.map((v) => (
                <tr key={v.id}>
                  <td className="px-4 py-2 font-semibold"><span className="font-mono text-slate-400 mr-1.5">{v.questionCode}</span>{v.questionTitle}</td>
                  <td className="px-4 py-2"><VerificationBadge status={v.status} /></td>
                  <td className="px-4 py-2">{v.compileOk ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : 'FAIL'}</td>
                  <td className="px-4 py-2 font-mono">{v.samplePassed}/{v.sampleTotal}</td>
                  <td className="px-4 py-2 font-mono">{v.hiddenPassed}/{v.hiddenTotal}</td>
                  <td className="px-4 py-2 font-mono">{v.maxTimeMs}ms</td>
                  <td className="px-4 py-2 font-mono text-slate-500">{v.providerUsed}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'curriculum' && (
        <form onSubmit={handleAddTopic} className="card-surface p-5 space-y-3 max-w-xl">
          <h3 className="text-sm font-bold">Add New Curriculum Topic</h3>
          <select value={newTopic.stageId} onChange={(e) => setNewTopic({ ...newTopic, stageId: e.target.value })} className="input-field">
            {stages.map((s) => (
              <option key={s.id} value={s.id}>Stage {s.stageNumber}: {s.title}</option>
            ))}
          </select>
          <input required placeholder="Topic title" value={newTopic.title} onChange={(e) => setNewTopic({ ...newTopic, title: e.target.value })} className="input-field" />
          <textarea required rows={3} placeholder="Short summary..." value={newTopic.summary} onChange={(e) => setNewTopic({ ...newTopic, summary: e.target.value })} className="input-field" />
          <button type="submit" className="btn-primary">Add Topic</button>
        </form>
      )}
    </div>
  );
}
