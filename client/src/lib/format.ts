/** Formats "YYYY-MM" (or a full ISO date) as "Mar 2023". Returns "" for empty input. */
export function formatMonth(value: string | null | undefined): string {
  if (!value) return '';
  const d = new Date(/^\d{4}-\d{2}$/.test(value) ? `${value}-01T00:00:00` : value);
  if (Number.isNaN(d.getTime())) return value;
  return new Intl.DateTimeFormat('en', { month: 'short', year: 'numeric' }).format(d);
}

export function formatPeriod(start: string, end: string | null, isCurrent: boolean): string {
  const from = formatMonth(start) || '[Start date]';
  const to = isCurrent ? 'Present' : formatMonth(end) || '[End date]';
  return `${from} — ${to}`;
}
