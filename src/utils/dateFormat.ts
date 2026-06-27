/** Shared date/time formatting — dates as DD-MM-YYYY, times as HH:MM:SS. */

export const DATE_DISPLAY_CLASS = 'date-text tabular-nums whitespace-nowrap';
export const TIME_DISPLAY_CLASS = 'time-text tabular-nums whitespace-nowrap';

function pad2(n: number): string {
  return n.toString().padStart(2, '0');
}

/** Normalize to YYYY-MM-DD for storage, sorting, and date inputs. */
export function toIsoDate(value: string | Date | null | undefined): string | null {
  if (value == null) return null;

  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    return value.toISOString().slice(0, 10);
  }

  const trimmed = value.trim();
  if (!trimmed) return null;

  if (trimmed.includes('T')) {
    return trimmed.split('T')[0];
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return trimmed;
  }

  const dmyDash = trimmed.match(/^(\d{1,2})-(\d{1,2})-(\d{4})$/);
  if (dmyDash) {
    const [, d, m, y] = dmyDash;
    return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }

  const dmySlash = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (dmySlash) {
    const [, d, m, y] = dmySlash;
    return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }

  const parsed = new Date(trimmed);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString().slice(0, 10);
  }

  return null;
}

/** Display date as DD-MM-YYYY */
export function formatDate(value: string | Date | null | undefined): string {
  const iso = toIsoDate(value);
  if (!iso) return value ? String(value) : '—';
  const [y, m, d] = iso.split('-');
  return `${d}-${m}-${y}`;
}

/** Display time as HH:MM:SS from HH:mm or HH:mm:ss strings */
export function formatTime(time: string | null | undefined): string {
  if (!time) return '—';
  const parts = time.split(':');
  const h = parseInt(parts[0], 10);
  const m = parseInt(parts[1] ?? '0', 10);
  const s = parseInt(parts[2] ?? '0', 10);
  if (Number.isNaN(h)) return time;
  return `${pad2(h)}:${pad2(m)}:${pad2(s)}`;
}

/** Display clock time as HH:MM:SS from a Date instance */
export function formatClockTime(value: Date | null | undefined): string {
  if (!value || Number.isNaN(value.getTime())) return '—';
  return `${pad2(value.getHours())}:${pad2(value.getMinutes())}:${pad2(value.getSeconds())}`;
}

/** Display datetime as DD-MM-YYYY, HH:MM:SS */
export function formatDateTime(value: string | Date | null | undefined): string {
  if (value == null) return '—';
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  const date = formatDate(d.toISOString().slice(0, 10));
  return `${date}, ${formatClockTime(d)}`;
}

export function formatSessionTime(start: string, end: string): string {
  return `${formatTime(start)} – ${formatTime(end)}`;
}

/** Wrap formatted date for tables and detail rows */
export function formatDateLabel(value: string | Date | null | undefined): string {
  return formatDate(value);
}
