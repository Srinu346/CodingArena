export const cardClass = 'bg-surface border border-line rounded-xl p-6';

export const inputClass =
  'bg-white border border-line rounded-lg text-paper px-3 py-2 text-sm placeholder:text-muted focus:outline-none focus:border-paper/40 transition-colors';

export const labelClass = 'flex flex-col gap-1.5 mb-4 text-sm text-muted';

export const buttonClass =
  'bg-paper text-white hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg px-4 py-2 text-sm font-medium transition-opacity';

export const secondaryButtonClass =
  'border border-line bg-white text-paper hover:bg-black/[0.03] disabled:opacity-40 disabled:cursor-not-allowed rounded-lg px-4 py-2 text-sm font-medium transition-colors';

export const dangerButtonClass =
  'border border-danger/30 bg-white text-danger hover:bg-danger/5 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg px-4 py-2 text-sm font-medium transition-colors';

export const badgeClass = 'bg-black/5 text-paper rounded-full px-2 py-0.5 text-xs font-medium';

export function verdictClass(verdict) {
  if (verdict === 'Accepted') return 'text-success';
  if (!verdict || verdict === 'Pending' || verdict === 'Queued' || verdict === 'Processing') return 'text-muted';
  return 'text-danger';
}
