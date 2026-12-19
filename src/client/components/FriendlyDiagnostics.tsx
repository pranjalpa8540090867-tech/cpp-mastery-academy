import { useState } from 'react';
import { AlertTriangle, ChevronDown, ChevronRight, Sparkles, CheckCircle2, XCircle, Lightbulb } from 'lucide-react';
import type { CompilerDiagnostic } from '../../shared/types';
import { MarkdownView } from './MarkdownView';

interface FriendlyDiagnosticsProps {
  diagnostics: CompilerDiagnostic[];
  rawOutput?: string;
  wrongAnswerTip?: string | null;
  onAskAi?: () => void;
}

export function FriendlyDiagnostics({
  diagnostics,
  rawOutput,
  wrongAnswerTip,
  onAskAi,
}: FriendlyDiagnosticsProps) {
  const [showRaw, setShowRaw] = useState(false);

  if (diagnostics.length === 0 && !rawOutput && !wrongAnswerTip) return null;

  return (
    <div className="space-y-2.5">
      {wrongAnswerTip && (
        <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-3 text-xs space-y-1">
          <div className="font-bold text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
            <Lightbulb className="w-4 h-4 shrink-0" />
            Why your output didn’t match (Simple Hint)
          </div>
          <MarkdownView content={wrongAnswerTip} />
        </div>
      )}

      {diagnostics.map((d, idx) => {
        const isWarn = d.severity === 'warning';
        return (
          <div
            key={idx}
            className={`rounded-xl border p-3.5 text-xs space-y-2 ${
              isWarn
                ? 'border-amber-500/30 bg-amber-500/5'
                : 'border-rose-500/35 bg-rose-500/5'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-bold text-sm flex items-center gap-2 text-slate-900 dark:text-white">
                <AlertTriangle className={`w-4 h-4 shrink-0 ${isWarn ? 'text-amber-500' : 'text-rose-500'}`} />
                <span>{d.plainTitle || (isWarn ? 'Warning' : 'Compiler Error')}</span>
              </div>
              {d.line && (
                <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-300 border border-rose-500/25">
                  Line {d.line}{d.column ? `:${d.column}` : ''}
                </span>
              )}
            </div>

            {d.codeLine && (
              <pre className="rounded-lg bg-slate-950 text-rose-200 px-3 py-1.5 font-mono text-[11px] overflow-x-auto">
                <code>{d.line ? `${d.line} | ` : ''}{d.codeLine}</code>
              </pre>
            )}

            <div className="space-y-1">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                What happened (in plain English)
              </div>
              <MarkdownView content={d.explanation} />
            </div>

            <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/25 px-3 py-2 space-y-0.5">
              <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                How to fix it
              </div>
              <MarkdownView content={d.fixHint} />
            </div>

            {d.wrongExample && d.rightExample && (
              <div className="grid sm:grid-cols-2 gap-2 pt-1">
                <div className="rounded-lg border border-rose-500/25 bg-slate-950 p-2">
                  <div className="flex items-center gap-1 text-[10px] font-bold text-rose-400 mb-1">
                    <XCircle className="w-3 h-3" /> Wrong
                  </div>
                  <pre className="font-mono text-[11px] text-rose-200 overflow-x-auto">{d.wrongExample}</pre>
                </div>
                <div className="rounded-lg border border-emerald-500/25 bg-slate-950 p-2">
                  <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-400 mb-1">
                    <CheckCircle2 className="w-3 h-3" /> Right
                  </div>
                  <pre className="font-mono text-[11px] text-emerald-200 overflow-x-auto">{d.rightExample}</pre>
                </div>
              </div>
            )}
          </div>
        );
      })}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        {rawOutput && (
          <button
            type="button"
            onClick={() => setShowRaw((v) => !v)}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
          >
            {showRaw ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            {showRaw ? 'Hide raw g++ compiler output' : 'Show raw g++ compiler output (advanced)'}
          </button>
        )}
        {onAskAi && (
          <button
            type="button"
            onClick={onAskAi}
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-violet-600 dark:text-violet-300 hover:underline"
          >
            <Sparkles className="w-3.5 h-3.5" /> Still confused? Ask AI Tutor to explain
          </button>
        )}
      </div>

      {showRaw && rawOutput && (
        <pre className="rounded-lg bg-slate-950 border border-slate-800 text-slate-300 p-2.5 text-[11px] font-mono overflow-x-auto whitespace-pre-wrap">
          {rawOutput}
        </pre>
      )}
    </div>
  );
}
