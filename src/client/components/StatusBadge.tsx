import type { DifficultyBand, QuestionProgressStatus, SubmissionStatus, VerificationStatus } from '../../shared/types';

export function DifficultyBadge({ band, level }: { band: DifficultyBand; level?: number }) {
  const colors = {
    easy: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
    medium: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/25',
    hard: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/25',
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold capitalize ${colors[band]}`}>
      {level ? `L${level} · ` : ''}
      {band}
    </span>
  );
}

export function ProgressBadge({ status }: { status: QuestionProgressStatus }) {
  if (status === 'solved') {
    return (
      <span className="inline-flex items-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/25 px-2 py-0.5 text-[11px] font-medium">
        Solved
      </span>
    );
  }
  if (status === 'attempted') {
    return (
      <span className="inline-flex items-center rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-500/25 px-2 py-0.5 text-[11px] font-medium">
        Attempted
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-slate-500/10 text-slate-500 dark:text-slate-400 border border-slate-500/20 px-2 py-0.5 text-[11px] font-medium">
      Unstarted
    </span>
  );
}

export function VerdictBadge({ status }: { status: SubmissionStatus }) {
  const map: Record<SubmissionStatus, { label: string; cls: string }> = {
    accepted: { label: 'Accepted', cls: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30' },
    wrong_answer: { label: 'Wrong Answer', cls: 'bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-500/30' },
    compile_error: { label: 'Compile Error', cls: 'bg-orange-500/15 text-orange-600 dark:text-orange-300 border-orange-500/30' },
    runtime_error: { label: 'Runtime Error', cls: 'bg-red-500/15 text-red-600 dark:text-red-300 border-red-500/30' },
    time_limit_exceeded: { label: 'Time Limit', cls: 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/30' },
    memory_limit_exceeded: { label: 'Memory Limit', cls: 'bg-purple-500/15 text-purple-600 dark:text-purple-300 border-purple-500/30' },
    pending: { label: 'Pending', cls: 'bg-slate-500/15 text-slate-500 border-slate-500/30' },
  };
  const info = map[status] || map.pending;
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${info.cls}`}>
      {info.label}
    </span>
  );
}

export function VerificationBadge({ status }: { status: VerificationStatus }) {
  const isVerified = status === 'verified' || status === 'full_test_suite_passed';
  const cls = isVerified
    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/25'
    : 'bg-slate-500/15 text-slate-500 dark:text-slate-400 border-slate-500/25';
  const label = status.replace(/_/g, ' ');
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${cls}`}>
      {label}
    </span>
  );
}
