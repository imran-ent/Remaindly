import type { IntervalUnit } from '@/types';

/** All date-only values in the app are YYYY-MM-DD strings (calendar-safe, UTC arithmetic). */
export type ISODate = string;

const MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const DAYS_PER_UNIT: Record<IntervalUnit, number> = {
  days: 1,
  weeks: 7,
  months: 30.4375,
  years: 365.25,
};

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

/** Local calendar date as YYYY-MM-DD. */
export function todayISO(now: Date = new Date()): ISODate {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function isValidISODate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = parseISODate(value);
  return toISODateUTC(d) === value;
}

export function parseISODate(iso: ISODate): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

/** Local-midnight Date for native date pickers. */
export function parseISODateLocal(iso: ISODate): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** Local HH:mm Date for native time pickers. */
export function parseTimeLocal(time: string): Date {
  const [hh, mm] = time.split(':').map(Number);
  const d = new Date();
  d.setHours(hh || 0, mm || 0, 0, 0);
  return d;
}

function toISODateUTC(date: Date): ISODate {
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

export function addDays(iso: ISODate, days: number): ISODate {
  const d = parseISODate(iso);
  d.setUTCDate(d.getUTCDate() + days);
  return toISODateUTC(d);
}

/** Adds an interval, clamping month-end dates (e.g. Jan 31 + 1 month -> Feb 28). */
export function addInterval(
  iso: ISODate,
  value: number,
  unit: IntervalUnit,
): ISODate {
  if (unit === 'days' || unit === 'weeks') {
    return addDays(iso, value * DAYS_PER_UNIT[unit]);
  }

  const d = parseISODate(iso);
  const day = d.getUTCDate();
  const totalMonths =
    d.getUTCFullYear() * 12 +
    d.getUTCMonth() +
    value * (unit === 'years' ? 12 : 1);
  const targetYear = Math.floor(totalMonths / 12);
  const targetMonth = ((totalMonths % 12) + 12) % 12;
  const daysInTargetMonth = new Date(
    Date.UTC(targetYear, targetMonth + 1, 0),
  ).getUTCDate();

  return toISODateUTC(
    new Date(
      Date.UTC(
        targetYear,
        targetMonth,
        Math.min(day, daysInTargetMonth),
      ),
    ),
  );
}

/** Returns toISO - fromISO in whole calendar days. */
export function diffDays(fromISO: ISODate, toISO: ISODate): number {
  const ms = parseISODate(toISO).getTime() - parseISODate(fromISO).getTime();
  return Math.round(ms / 86_400_000);
}

/** Approximate length of the interval in days, used for progress rings. */
export function intervalInDays(value: number, unit: IntervalUnit): number {
  return Math.max(1, Math.round(value * DAYS_PER_UNIT[unit]));
}

export function formatMonthDay(iso: ISODate): string {
  const d = parseISODate(iso);
  return `${MONTHS_SHORT[d.getUTCMonth()]} ${d.getUTCDate()}`;
}

export function formatFullDate(iso: ISODate): string {
  const d = parseISODate(iso);
  return `${MONTHS_SHORT[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}

export function formatRelativeDays(daysRemaining: number): string {
  if (daysRemaining < -1) return `${Math.abs(daysRemaining)} days overdue`;
  if (daysRemaining === -1) return '1 day overdue';
  if (daysRemaining === 0) return 'Due today';
  if (daysRemaining === 1) return 'Tomorrow';
  return `In ${daysRemaining} days`;
}

/** Combines a YYYY-MM-DD date and HH:mm time into a local Date for notification triggers. */
export function combineDateAndTime(iso: ISODate, time: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  const [hh, mm] = time.split(':').map(Number);
  return new Date(y, m - 1, d, hh || 0, mm || 0, 0, 0);
}

export function isValidTime(value: string): boolean {
  if (!/^\d{2}:\d{2}$/.test(value)) return false;
  const [hh, mm] = value.split(':').map(Number);
  return hh >= 0 && hh <= 23 && mm >= 0 && mm <= 59;
}

export function formatTime12h(time: string): string {
  const [hh, mm] = time.split(':').map(Number);
  const suffix = hh >= 12 ? 'PM' : 'AM';
  const h12 = hh % 12 || 12;
  return `${h12}:${pad(mm)} ${suffix}`;
}

export function greetingForHour(hour: number): string {
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

const WEEKDAYS = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday',
  'Thursday', 'Friday', 'Saturday',
];

export function formatTodayHeading(now: Date = new Date()): string {
  return `${WEEKDAYS[now.getDay()]}, ${MONTHS_SHORT[now.getMonth()]} ${now.getDate()}`;
}

export function formatInterval(value: number, unit: IntervalUnit): string {
  const label =
    value === 1 ? unit.slice(0, -1) : unit;
  return `Every ${value} ${label}`;
}
