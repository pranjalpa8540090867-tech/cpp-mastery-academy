import { useEffect, useRef } from 'react';
import Editor, { type OnMount } from '@monaco-editor/react';
import { useTheme } from '../context/ThemeContext';
import type { CompilerDiagnostic, CppStandard } from '../../shared/types';
import { RotateCcw, Save, Play, Send, Sparkles, Wand2 } from 'lucide-react';

interface CodeEditorPaneProps {
  code: string;
  onChange: (value: string) => void;
  languageStd: CppStandard;
  onStdChange: (std: CppStandard) => void;
  diagnostics?: CompilerDiagnostic[];
  onRun?: () => void;
  onSubmit?: () => void;
  onReset?: () => void;
  onSave?: () => void;
  onAiDebug?: () => void;
  running?: boolean;
  submitting?: boolean;
  height?: string;
}

export function CodeEditorPane({
  code,
  onChange,
  languageStd,
  onStdChange,
  diagnostics = [],
  onRun,
  onSubmit,
  onReset,
  onSave,
  onAiDebug,
  running,
  submitting,
  height = '100%',
}: CodeEditorPaneProps) {
  const { theme } = useTheme();
  const editorRef = useRef<Parameters<OnMount>[0] | null>(null);
  const monacoRef = useRef<Parameters<OnMount>[1] | null>(null);

  const handleMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
  };

  useEffect(() => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    if (!editor || !monaco) return;
    const model = editor.getModel();
    if (!model) return;
    const lineCount = model.getLineCount();
    const markers = diagnostics
      .filter((d) => d.line !== null && d.line >= 1 && d.line <= lineCount)
      .map((d) => ({
        startLineNumber: d.line!,
        endLineNumber: d.line!,
        startColumn: 1,
        endColumn: model.getLineMaxColumn(d.line!),
        message: `${d.plainTitle}: ${d.fixHint}`,
        severity:
          d.severity === 'error'
            ? monaco.MarkerSeverity.Error
            : d.severity === 'warning'
            ? monaco.MarkerSeverity.Warning
            : monaco.MarkerSeverity.Info,
      }));
    monaco.editor.setModelMarkers(model, 'cpp-mastery', markers);
  }, [diagnostics, code]);

  const handleFormat = () => {
    editorRef.current?.getAction('editor.action.formatDocument')?.run();
  };

  return (
    <div className="flex flex-col h-full min-h-[260px] bg-white dark:bg-[#0d121d] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111827]">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 font-mono px-2 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800">
            main.cpp
          </span>
          <select
            value={languageStd}
            onChange={(e) => onStdChange(e.target.value as CppStandard)}
            className="text-xs font-mono rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-slate-700 dark:text-slate-200"
            aria-label="C++ Standard"
          >
            <option value="cpp17">C++17</option>
            <option value="cpp20">C++20</option>
            <option value="cpp14">C++14</option>
          </select>
          <button
            onClick={handleFormat}
            type="button"
            title="Format Code"
            className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800 transition"
          >
            <Wand2 className="w-3.5 h-3.5" />
          </button>
          {onSave && (
            <button
              onClick={onSave}
              type="button"
              title="Save Draft Locally"
              className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800 transition"
            >
              <Save className="w-3.5 h-3.5" />
            </button>
          )}
          {onReset && (
            <button
              onClick={onReset}
              type="button"
              title="Reset to Starter Code"
              className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {onAiDebug && (
            <button
              type="button"
              onClick={onAiDebug}
              className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg border border-violet-500/30 bg-violet-500/10 text-violet-600 dark:text-violet-300 hover:bg-violet-500/20 transition"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Debug AI
            </button>
          )}
          {onRun && (
            <button
              type="button"
              onClick={onRun}
              disabled={running || submitting}
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 transition disabled:opacity-50"
            >
              <Play className="w-3.5 h-3.5" />
              {running ? 'Running...' : 'Run'}
            </button>
          )}
          {onSubmit && (
            <button
              type="button"
              onClick={onSubmit}
              disabled={running || submitting}
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              {submitting ? 'Judging...' : 'Submit'}
            </button>
          )}
        </div>
      </div>

      {/* Monaco Editor */}
      <div className="flex-1 min-h-[200px]">
        <Editor
          height={height}
          defaultLanguage="cpp"
          language="cpp"
          value={code}
          theme={theme === 'dark' ? 'vs-dark' : 'light'}
          onChange={(v) => onChange(v ?? '')}
          onMount={handleMount}
          options={{
            fontSize: 13.5,
            fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            automaticLayout: true,
            autoIndent: 'full',
            autoClosingBrackets: 'always',
            autoClosingQuotes: 'always',
            tabSize: 4,
            wordWrap: 'on',
            lineNumbers: 'on',
            padding: { top: 12, bottom: 12 },
          }}
        />
      </div>
    </div>
  );
}
