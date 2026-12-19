import { useEffect, useState } from 'react';
import { Sparkles, Send } from 'lucide-react';
import { api } from '../lib/api';
import type { QuestionListItem, TutorMode, TutorResponseDTO } from '../../shared/types';
import { MarkdownView } from '../components/MarkdownView';

const MODES: { id: TutorMode; title: string; desc: string }[] = [
  { id: 'understand', title: 'Understand Question', desc: 'Plain-language breakdown & edge cases' },
  { id: 'logic', title: 'Logic Building', desc: 'Think through state & strategy before coding' },
  { id: 'pseudocode', title: 'Pseudocode', desc: 'Step-by-step algorithm blueprint' },
  { id: 'hint', title: 'Progressive Hint', desc: 'Small clue without spoiling full code' },
  { id: 'debug', title: 'Debug My Code', desc: 'Find compile, logic, overflow & edge bugs' },
  { id: 'explain', title: 'Code Explanation', desc: 'Line-by-line walkthrough of your C++' },
  { id: 'optimize', title: 'Optimisation', desc: 'Improve time & space complexity' },
  { id: 'practice', title: 'Related Practice', desc: 'Targeted drills for your weak areas' },
];

export function AiTutorPage() {
  const [provider, setProvider] = useState('local-guided');
  const [questions, setQuestions] = useState<QuestionListItem[]>([]);
  const [questionId, setQuestionId] = useState('');
  const [mode, setMode] = useState<TutorMode>('debug');
  const [hintLevel, setHintLevel] = useState(1);
  const [userCode, setUserCode] = useState('');
  const [compileOutput, setCompileOutput] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [history, setHistory] = useState<TutorResponseDTO[]>([]);

  useEffect(() => {
    api.get<{ provider: string }>('/api/ai/status').then((s) => setProvider(s.provider));
    api.get<{ questions: QuestionListItem[] }>('/api/questions?limit=100').then((r) => setQuestions(r.questions));
    api.get<{ interactions: TutorResponseDTO[] }>('/api/ai/history').then((r) => setHistory(r.interactions));
  }, []);

  const handleSubmit = async () => {
    setBusy(true);
    try {
      const res = await api.post<TutorResponseDTO>('/api/ai/assist', {
        mode,
        questionId: questionId || undefined,
        userCode: userCode || undefined,
        compileOutput: compileOutput || undefined,
        userMessage: message || undefined,
        hintLevel,
      });
      setHistory((prev) => [res, ...prev]);
      setMessage('');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="p-5 lg:p-8 max-w-6xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-violet-500" /> AI Personal Coding Tutor
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Encourages independent thinking — guides logic, debugging, and complexity without instantly giving away solutions.
          </p>
        </div>
        <span className="text-xs font-mono px-3 py-1 rounded-full border border-violet-500/30 bg-violet-500/10 text-violet-600 dark:text-violet-300">
          Engine: {provider === 'local-guided' ? 'Guided Tutor Engine (Local Mode)' : provider}
        </span>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setMode(m.id)}
            className={`text-left rounded-xl border p-3 transition ${
              mode === m.id
                ? 'border-violet-500 bg-violet-500/10'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] hover:bg-slate-50 dark:hover:bg-slate-800/40'
            }`}
          >
            <div className="text-xs font-bold">{m.title}</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{m.desc}</div>
          </button>
        ))}
      </div>

      <div className="card-surface p-5 space-y-4">
        <div className="grid md:grid-cols-3 gap-3">
          <select value={questionId} onChange={(e) => setQuestionId(e.target.value)} className="input-field md:col-span-2">
            <option value="">General C++ Question (optional problem context)</option>
            {questions.map((q) => (
              <option key={q.id} value={q.id}>
                {q.code} — {q.title} (L{q.difficultyLevel})
              </option>
            ))}
          </select>
          {mode === 'hint' && (
            <select value={hintLevel} onChange={(e) => setHintLevel(Number(e.target.value))} className="input-field">
              <option value={1}>Hint 1: Conceptual Clue</option>
              <option value={2}>Hint 2: Relevant Concept</option>
              <option value={3}>Hint 3: Approach Sketch</option>
              <option value={4}>Hint 4: Detailed Guidance</option>
            </select>
          )}
        </div>

        <div className="grid md:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-500">Your C++ Code (optional)</label>
            <textarea
              value={userCode}
              onChange={(e) => setUserCode(e.target.value)}
              rows={6}
              placeholder="#include <iostream>..."
              className="input-field font-mono text-xs"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-500">Compiler / Runtime Error (optional)</label>
            <textarea
              value={compileOutput}
              onChange={(e) => setCompileOutput(e.target.value)}
              rows={6}
              placeholder="Paste g++ error output here..."
              className="input-field font-mono text-xs"
            />
          </div>
        </div>

        <div className="flex gap-2">
          <input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Describe where you're stuck or what you tried..."
            className="input-field"
          />
          <button onClick={handleSubmit} disabled={busy} className="btn-primary whitespace-nowrap">
            <Send className="w-4 h-4" /> {busy ? 'Analyzing...' : 'Ask Tutor'}
          </button>
        </div>
      </div>

      <div className="space-y-3">
        <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wide">Tutor Conversation History</h2>
        {history.length === 0 ? (
          <p className="text-xs text-slate-500">No tutor sessions yet. Select a mode and ask your first question!</p>
        ) : (
          history.map((h) => (
            <div key={h.id} className="card-surface p-5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-500">
                <span className="font-bold text-violet-600 dark:text-violet-300 uppercase">
                  {h.mode}{h.hintLevel ? ` · Hint ${h.hintLevel}` : ''}
                </span>
                <span>{h.isLocalFallback ? 'Guided Tutor Engine (Local Mode)' : h.providerUsed}</span>
              </div>
              <MarkdownView content={h.response} />
            </div>
          ))
        )}
      </div>
    </div>
  );
}
