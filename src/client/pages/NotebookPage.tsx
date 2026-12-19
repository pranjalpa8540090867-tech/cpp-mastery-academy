import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { NotebookPen, Plus, Trash2, RefreshCw, Bookmark, Pin } from 'lucide-react';
import { api } from '../lib/api';
import type { NoteDTO, NoteType, RevisionItemDTO } from '../../shared/types';
import { DifficultyBadge, ProgressBadge } from '../components/StatusBadge';

export function NotebookPage() {
  const [tab, setTab] = useState<'revisions' | 'notes' | 'saved'>('revisions');
  const [revisions, setRevisions] = useState<RevisionItemDTO[]>([]);
  const [notes, setNotes] = useState<NoteDTO[]>([]);
  const [saved, setSaved] = useState<{ id: string; code: string; title: string; slug: string; topicTitle: string; difficultyLevel: number; difficultyBand: 'easy' | 'medium' | 'hard'; userStatus: 'not_started' | 'attempted' | 'solved' }[]>([]);
  const [noteFilter, setNoteFilter] = useState('');

  // Create Note form
  const [title, setTitle] = useState('');
  const [noteType, setNoteType] = useState<NoteType>('note');
  const [content, setContent] = useState('');
  const [codeSnippet, setCodeSnippet] = useState('');

  const loadAll = useCallback(async () => {
    const [r1, r2, r3] = await Promise.all([
      api.get<{ revisions: RevisionItemDTO[] }>('/api/notebook/revisions'),
      api.get<{ notes: NoteDTO[] }>(`/api/notebook/notes${noteFilter ? `?type=${noteFilter}` : ''}`),
      api.get<{ saved: typeof saved }>('/api/notebook/saved'),
    ]);
    setRevisions(r1.revisions);
    setNotes(r2.notes);
    setSaved(r3.saved);
  }, [noteFilter]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleReview = async (id: string, quality: number) => {
    await api.post(`/api/notebook/revisions/${id}/review`, { quality });
    loadAll();
  };

  const handleCreateNote = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/api/notebook/notes', {
      title,
      noteType,
      content,
      codeSnippet: codeSnippet.trim() || null,
    });
    setTitle('');
    setContent('');
    setCodeSnippet('');
    loadAll();
  };

  const handleDeleteNote = async (id: string) => {
    await api.del(`/api/notebook/notes/${id}`);
    loadAll();
  };

  const handlePin = async (n: NoteDTO) => {
    await api.patch(`/api/notebook/notes/${n.id}`, { isPinned: !n.isPinned });
    loadAll();
  };

  return (
    <div className="p-5 lg:p-8 max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold flex items-center gap-2">
          <NotebookPen className="w-6 h-6 text-brand-500" /> My Coding Notebook
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Automatic mistake logs, SM-2 spaced repetition revisions, syntax cheat-sheets, saved solutions & bookmarks.
        </p>
      </div>

      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800">
        {(
          [
            ['revisions', `Spaced Repetition (${revisions.filter((r) => !r.resolved).length})`, RefreshCw],
            ['notes', `Notes & Mistakes (${notes.length})`, NotebookPen],
            ['saved', `Saved Questions (${saved.length})`, Bookmark],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border-b-2 transition ${
              tab === id ? 'border-brand-500 text-brand-600 dark:text-brand-400' : 'border-transparent text-slate-500'
            }`}
          >
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </div>

      {tab === 'revisions' && (
        <div className="space-y-3">
          {revisions.length === 0 ? (
            <div className="card-surface p-8 text-center text-sm text-slate-500">
              No revisions scheduled yet. Missed submissions or “Revise Later” bookmarks automatically appear here!
            </div>
          ) : (
            revisions.map((r) => (
              <div key={r.id} className="card-surface p-4 flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-slate-400">{r.questionCode}</span>
                    <Link to={`/problems/${r.questionSlug}`} className="text-sm font-bold hover:text-brand-500">
                      {r.questionTitle}
                    </Link>
                    <DifficultyBadge band={r.difficultyBand} level={r.difficultyLevel} />
                    <span className="text-[10px] uppercase px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-300 font-semibold">
                      {r.reason.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 font-mono">
                    {r.topicTitle} · Due: {r.dueDate} · Interval: {r.intervalDays}d · Reps: {r.repetitions} · EF: {r.easeFactor}
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    [1, 'Again', 'bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-500/30'],
                    [3, 'Hard', 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/30'],
                    [4, 'Good', 'bg-brand-500/15 text-brand-600 dark:text-brand-300 border-brand-500/30'],
                    [5, 'Mastered', 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30'],
                  ].map(([q, label, cls]) => (
                    <button
                      key={label as string}
                      onClick={() => handleReview(r.id, q as number)}
                      className={`px-2.5 py-1 rounded-lg border text-xs font-semibold ${cls}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'notes' && (
        <div className="grid lg:grid-cols-3 gap-6">
          <form onSubmit={handleCreateNote} className="card-surface p-4 space-y-3 h-fit">
            <h3 className="text-sm font-bold flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-brand-500" /> Add Note / Syntax Snippet
            </h3>
            <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title (e.g., Overflow-safe LCM)" className="input-field" />
            <select value={noteType} onChange={(e) => setNoteType(e.target.value as NoteType)} className="input-field">
              <option value="note">Personal Note</option>
              <option value="mistake">Mistake Log</option>
              <option value="syntax">C++ Syntax</option>
              <option value="concept">Key Concept</option>
              <option value="saved_solution">Saved Solution</option>
            </select>
            <textarea required rows={3} value={content} onChange={(e) => setContent(e.target.value)} placeholder="Write your takeaway..." className="input-field" />
            <textarea rows={3} value={codeSnippet} onChange={(e) => setCodeSnippet(e.target.value)} placeholder="Optional C++ snippet..." className="input-field font-mono text-xs" />
            <button type="submit" className="btn-primary w-full">Save to Notebook</button>
          </form>

          <div className="lg:col-span-2 space-y-3">
            <select value={noteFilter} onChange={(e) => setNoteFilter(e.target.value)} className="input-field max-w-xs">
              <option value="">All Note Types</option>
              <option value="mistake">Mistake Logs</option>
              <option value="note">Personal Notes</option>
              <option value="syntax">C++ Syntax</option>
              <option value="concept">Concepts</option>
              <option value="saved_solution">Saved Solutions</option>
            </select>

            {notes.length === 0 ? (
              <div className="card-surface p-6 text-xs text-slate-500">No notes yet.</div>
            ) : (
              notes.map((n) => (
                <div key={n.id} className="card-surface p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-slate-200/70 dark:bg-slate-800">
                          {n.noteType.replace('_', ' ')}
                        </span>
                        <h4 className="text-sm font-bold">{n.title}</h4>
                      </div>
                      {n.questionCode && <div className="text-[11px] font-mono text-slate-400 mt-0.5">{n.questionCode} · {n.questionTitle}</div>}
                    </div>
                    <div className="flex gap-1">
                      <button onClick={() => handlePin(n)} className={`p-1.5 rounded hover:bg-slate-200/50 dark:hover:bg-slate-800 ${n.isPinned ? 'text-amber-500' : 'text-slate-400'}`}>
                        <Pin className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => handleDeleteNote(n.id)} className="p-1.5 rounded text-slate-400 hover:text-rose-500">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 whitespace-pre-wrap">{n.content}</p>
                  {n.codeSnippet && (
                    <pre className="rounded-lg bg-slate-950 text-slate-100 p-3 text-[11px] font-mono overflow-x-auto">
                      <code>{n.codeSnippet}</code>
                    </pre>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === 'saved' && (
        <div className="card-surface divide-y divide-slate-200 dark:divide-slate-800">
          {saved.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">Bookmark problems in the IDE to review them here.</div>
          ) : (
            saved.map((q) => (
              <Link
                key={q.id}
                to={`/problems/${q.slug}`}
                className="flex items-center justify-between px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/40"
              >
                <div>
                  <span className="font-mono text-xs text-slate-400 mr-2">{q.code}</span>
                  <span className="text-sm font-semibold">{q.title}</span>
                  <div className="text-[11px] text-slate-500">{q.topicTitle}</div>
                </div>
                <div className="flex items-center gap-2">
                  <DifficultyBadge band={q.difficultyBand} level={q.difficultyLevel} />
                  <ProgressBadge status={q.userStatus} />
                </div>
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  );
}
