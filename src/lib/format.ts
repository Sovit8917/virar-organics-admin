const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
});
const inrCompact = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  notation: 'compact',
  maximumFractionDigits: 1,
});

export const formatCurrency = (v: number) => inr.format(v);
export const formatCompactCurrency = (v: number) => inrCompact.format(v);

const IST_TIMEZONE = 'Asia/Kolkata';

const istDateInputFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: IST_TIMEZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export const formatDate = (iso: string | null | undefined) =>
  iso
    ? new Date(iso).toLocaleDateString('en-IN', {
        timeZone: IST_TIMEZONE,
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : '—';

export const formatDateTime = (iso: string | null | undefined) =>
  iso
    ? new Date(iso).toLocaleString('en-IN', {
        timeZone: IST_TIMEZONE,
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '—';

export const humanize = (v: string) =>
  v
    .toLowerCase()
    .replace(/_/g, ' ')
    .replace(/^\w/, (c) => c.toUpperCase());

// <input type="date"> value (YYYY-MM-DD in Asia/Kolkata) <-> UTC ISO string
export const toDateInput = (iso: string | null | undefined) => {
  if (!iso) return '';
  return istDateInputFormatter.format(new Date(iso));
};

// Follow-ups use the backend's IST "today" window, so store IST noon as UTC ISO to avoid day-shifts.
export const dateInputToIso = (value: string) =>
  value ? new Date(`${value}T12:00:00+05:30`).toISOString() : null;

export const isOverdue = (iso: string | null) => {
  if (!iso) return false;
  const d = new Date(iso);
  const istToday = istDateInputFormatter.format(new Date());
  const todayStartIst = new Date(`${istToday}T00:00:00.000+05:30`);
  return d < todayStartIst;
};

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
