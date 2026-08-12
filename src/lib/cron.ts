// Pure client-side cron expression parsing, explanation, and next-run-time calculation.
// Supports the standard 5-field format: minute hour day-of-month month day-of-week
// with *, /, -, , and month/weekday names (JAN-DEC, SUN-SAT).

export interface CronField {
  raw: string;
  min: number;
  max: number;
  isStar: boolean;
  step: number | null;
  single: number | null;
  range: { from: number; to: number } | null;
  values: Set<number>;
}

export interface ParsedCron {
  expression: string;
  minute: CronField;
  hour: CronField;
  dom: CronField;
  month: CronField;
  dow: CronField;
}

const MONTHS: Record<string, number> = {
  JAN: 1, FEB: 2, MAR: 3, APR: 4, MAY: 5, JUN: 6,
  JUL: 7, AUG: 8, SEP: 9, OCT: 10, NOV: 11, DEC: 12,
};

const DAYS: Record<string, number> = {
  SUN: 0, MON: 1, TUE: 2, WED: 3, THU: 4, FRI: 5, SAT: 6,
};

export const MONTH_NAMES = ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const MONTH_SHORT = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function parseAtom(token: string, names?: Record<string, number>, normalize?: (v: number) => number): number {
  const up = token.trim().toUpperCase();
  if (names && up in names) {
    return normalize ? normalize(names[up]) : names[up];
  }
  const n = Number(token);
  if (!Number.isInteger(n) || Number.isNaN(n)) {
    throw new Error(`"${token}" is not a valid value`);
  }
  return normalize ? normalize(n) : n;
}

function rangeValues(from: number, to: number, min: number, max: number): number[] {
  if (from < min || from > max || to < min || to > max) {
    throw new Error(`value out of range (${min}-${max})`);
  }
  if (from <= to) {
    const out: number[] = [];
    for (let v = from; v <= to; v++) out.push(v);
    return out;
  }
  // wrap-around range, e.g. 22-2 in the hour field
  const out: number[] = [];
  for (let v = from; v <= max; v++) out.push(v);
  for (let v = min; v <= to; v++) out.push(v);
  return out;
}

function parseField(raw: string, min: number, max: number, names?: Record<string, number>, normalize?: (v: number) => number): CronField {
  const field: CronField = {
    raw,
    min,
    max,
    isStar: false,
    step: null,
    single: null,
    range: null,
    values: new Set<number>(),
  };

  const tokens = raw.split(',').map((t) => t.trim()).filter((t) => t.length > 0);
  if (tokens.length === 0) throw new Error('empty field');

  for (const token of tokens) {
    const [basePart, stepPart] = token.includes('/') ? token.split('/') : [token, null];
    const step = stepPart === null ? null : Number(stepPart);
    if (step !== null && (!Number.isInteger(step) || step < 1)) {
      throw new Error(`invalid step "/${stepPart}" in "${token}"`);
    }

    const base = basePart.trim();
    let kind: 'star' | 'range' | 'single';
    let baseValues: number[] = [];
    let rng: { from: number; to: number } | null = null;
    if (step !== null) field.step = step;

    if (base === '*') {
      kind = 'star';
    } else if (base.includes('-')) {
      const [aRaw, zRaw] = base.split('-');
      const a = parseAtom(aRaw, names, normalize);
      const z = parseAtom(zRaw, names, normalize);
      baseValues = rangeValues(a, z, min, max);
      rng = { from: a, to: z };
      kind = 'range';
    } else {
      baseValues = [parseAtom(base, names, normalize)];
      kind = 'single';
    }

    let resolved: number[];
    if (step === null) {
      resolved = kind === 'star' ? rangeValues(min, max, min, max) : baseValues;
    } else {
      if (kind === 'star') {
        resolved = [];
        for (let v = min; v <= max; v++) {
          if ((v - min) % step === 0) resolved.push(v);
        }
      } else if (kind === 'range') {
        resolved = [];
        for (let v = rng!.from; v <= rng!.to; v += step) {
          if (v > max) break;
          resolved.push(v);
        }
      } else {
        const v0 = baseValues[0];
        resolved = [];
        for (let v = v0; v <= max; v += step) resolved.push(v);
      }
    }

    for (const v of resolved) {
      if (v < min || v > max) {
        throw new Error(`value ${v} out of range (${min}-${max})`);
      }
      field.values.add(v);
    }
    if (kind === 'star') field.isStar = true;
    if (rng) field.range = rng;
  }

  const clean = raw.trim();
  if (!clean.includes(',') && !clean.includes('*') && !clean.includes('-')) {
    const [b, sp] = clean.includes('/') ? clean.split('/') : [clean, null];
    if (/^\d+$/.test(b.trim())) {
      const n = normalize ? normalize(Number(b)) : Number(b);
      if (n >= min && n <= max) {
        field.single = n;
        field.step = sp === null ? null : Number(sp);
      }
    }
  }

  return field;
}

export function parseCron(expression: string): ParsedCron {
  const parts = expression.trim().split(/\s+/);
  if (parts.length !== 5) {
    throw new Error(`Expected 5 fields but found ${parts.length} (e.g. "*/5 * * * *")`);
  }
  const [minuteRaw, hourRaw, domRaw, monthRaw, dowRaw] = parts;
  const minute = parseField(minuteRaw, 0, 59);
  const hour = parseField(hourRaw, 0, 23);
  const dom = parseField(domRaw, 1, 31);
  const month = parseField(monthRaw, 1, 12, MONTHS);
  const dow = parseField(dowRaw, 0, 6, DAYS, (v) => (v === 7 ? 0 : v));
  return { expression: expression.trim(), minute, hour, dom, month, dow };
}

export function validateCron(expression: string): string | null {
  try {
    parseCron(expression);
    return null;
  } catch (e) {
    return e instanceof Error ? e.message : 'Invalid cron expression';
  }
}

function joinList(items: string[]): string {
  if (items.length === 0) return '';
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

function clockTime(hour: number, minute: number): string {
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  const ampm = hour < 12 ? 'AM' : 'PM';
  return `${h12}:${String(minute).padStart(2, '0')} ${ampm}`;
}

function hourLabel(f: CronField): string {
  if (f.isStar && f.step === null) return 'every hour';
  if (f.isStar && f.step !== null) return `every ${f.step} hours`;
  if (f.single !== null) return `at ${clockTime(f.single, 0)}`;
  if (f.range && f.step === null) return `hours ${f.range.from} to ${f.range.to}`;
  if (f.range && f.step !== null) return `every ${f.step} hours from ${f.range.from} to ${f.range.to}`;
  if (f.step !== null && f.single !== null) return `every ${f.step} hours starting at ${clockTime(f.single, 0)}`;
  const list = Array.from(f.values).sort((a, b) => a - b).map((v) => clockTime(v, 0));
  return `at ${joinList(list)}`;
}

function minuteLabel(f: CronField): string {
  if (f.isStar && f.step === null) return 'any minute';
  if (f.isStar && f.step !== null) return `every ${f.step} minutes`;
  if (f.single !== null && f.step === null) return `at minute ${f.single}`;
  if (f.single !== null && f.step !== null) return `every ${f.step} minutes starting at minute ${f.single}`;
  if (f.range && f.step === null) return `minutes ${f.range.from} to ${f.range.to}`;
  if (f.range && f.step !== null) return `every ${f.step} minutes from minute ${f.range.from} to ${f.range.to}`;
  const list = Array.from(f.values).sort((a, b) => a - b).map((v) => String(v));
  return `at minutes ${joinList(list)}`;
}

function domLabel(f: CronField, withOn = true): string {
  const on = withOn ? 'on ' : '';
  if (f.isStar && f.step === null) return 'every day of the month';
  if (f.isStar && f.step !== null) return `every ${f.step} days of the month`;
  if (f.single !== null) return `${on}day ${f.single} of the month`;
  if (f.range && f.step === null) return `${on}days ${f.range.from} to ${f.range.to} of the month`;
  if (f.range && f.step !== null) return `every ${f.step} days from day ${f.range.from} to ${f.range.to} of the month`;
  const list = Array.from(f.values).sort((a, b) => a - b).map((v) => String(v));
  return `${on}days ${joinList(list)} of the month`;
}

function dowLabel(f: CronField, withOn = true): string {
  const on = withOn ? 'on ' : '';
  if (f.isStar && f.step === null) return 'every day of the week';
  if (f.range && f.range.from === 1 && f.range.to === 5 && f.step === null) return `${on}weekdays (Monday to Friday)`;
  if (f.range && f.range.from === 6 && f.range.to === 6 && f.step === null) return `${on}Saturday`;
  if (f.range && f.step === null) return `${on}${WEEKDAY_NAMES[f.range.from]} through ${WEEKDAY_NAMES[f.range.to]}`;
  if (f.single !== null) return `${on}${WEEKDAY_NAMES[f.single]}`;
  const list = Array.from(f.values).sort((a, b) => a - b).map((v) => WEEKDAY_NAMES[v]);
  return `${on}${joinList(list)}`;
}

function monthLabel(f: CronField, withIn = true): string {
  const inStr = withIn ? 'in ' : '';
  if (f.isStar && f.step === null) return 'every month';
  if (f.isStar && f.step !== null) return `every ${f.step} months`;
  if (f.single !== null) return `${inStr}${MONTH_NAMES[f.single]}`;
  if (f.range && f.step === null) return `${inStr}${MONTH_NAMES[f.range.from]} to ${MONTH_NAMES[f.range.to]}`;
  if (f.range && f.step !== null) return `every ${f.step} months from ${MONTH_NAMES[f.range.from]} to ${MONTH_NAMES[f.range.to]}`;
  const list = Array.from(f.values).sort((a, b) => a - b).map((v) => MONTH_NAMES[v]);
  return `${inStr}${joinList(list)}`;
}

function timeClause(min: CronField, hour: CronField): string {
  const minuteStar = min.isStar;
  const hourStar = hour.isStar;
  const minuteStepStar = min.isStar && min.step !== null;

  if (minuteStar && hourStar && !minuteStepStar) return 'every minute';
  if (minuteStepStar) return `every ${min.step} minutes`;
  if (minuteStar && hour.step !== null && hour.isStar) return `every ${hour.step} hours`;
  if (minuteStar && hour.single !== null) return `every minute of hour ${clockTime(hour.single, 0)}`;
  if (minuteStar) return `every minute, ${hourLabel(hour)}`;

  if (hourStar) {
    if (hour.step !== null) return `every ${hour.step} hours, ${minuteLabel(min)}`;
    return `every hour, ${minuteLabel(min)}`;
  }

  if (hour.single !== null && min.single !== null) {
    return `at ${clockTime(hour.single, min.single)}`;
  }
  if (hour.single !== null && min.step !== null) {
    return `every ${min.step} minutes starting at ${clockTime(hour.single, min.single ?? 0)}`;
  }
  if (hour.single !== null && min.range) {
    return `${minuteLabel(min)} of hour ${clockTime(hour.single, 0)}`;
  }
  return `${minuteLabel(min)}, ${hourLabel(hour)}`;
}

function dayClauses(p: ParsedCron): string[] {
  const { dom, month, dow } = p;
  const out: string[] = [];
  const domStar = dom.isStar;
  const dowStar = dow.isStar;

  if (!domStar && !dowStar) {
    out.push(`on ${domLabel(dom, false)} or ${dowLabel(dow, false)}`);
  } else {
    if (!domStar) out.push(domLabel(dom));
    if (!dowStar) out.push(dowLabel(dow));
  }
  if (!month.isStar) out.push(monthLabel(month));
  return out;
}

export function explainCron(expression: string): string {
  const p = parseCron(expression);
  const t = timeClause(p.minute, p.hour);
  const days = dayClauses(p);
  const base = t.charAt(0).toUpperCase() + t.slice(1);
  if (days.length === 0) return `${base}.`;
  return `${base}, ${days.join(', ')}.`;
}

export interface FieldBreakdown {
  label: string;
  raw: string;
  desc: string;
}

export function describeFields(expression: string): FieldBreakdown[] {
  const p = parseCron(expression);
  return [
    { label: 'Minute', raw: p.minute.raw, desc: minuteLabel(p.minute) },
    { label: 'Hour', raw: p.hour.raw, desc: hourLabel(p.hour) },
    { label: 'Day of month', raw: p.dom.raw, desc: domLabel(p.dom) },
    { label: 'Month', raw: p.month.raw, desc: monthLabel(p.month) },
    { label: 'Day of week', raw: p.dow.raw, desc: dowLabel(p.dow) },
  ];
}

export function getNextRuns(expression: string, from: Date, count = 5): Date[] {
  const p = parseCron(expression);
  const start = new Date(from);
  start.setSeconds(0, 0);
  start.setMinutes(start.getMinutes() + 1);

  const results: Date[] = [];
  const d = new Date(start.getFullYear(), start.getMonth(), start.getDate(), 0, 0, 0, 0);
  const maxDays = 3660;

  for (let i = 0; i < maxDays && results.length < count; i++) {
    const day = d.getDate();
    const month = d.getMonth() + 1;
    const wday = d.getDay();

    const monthOk = p.month.values.has(month);
    let dayOk: boolean;
    if (p.dom.isStar && p.dow.isStar) dayOk = true;
    else if (p.dom.isStar) dayOk = p.dow.values.has(wday);
    else if (p.dow.isStar) dayOk = p.dom.values.has(day);
    else dayOk = p.dom.values.has(day) || p.dow.values.has(wday);

    if (monthOk && dayOk) {
      for (let h = 0; h < 24 && results.length < count; h++) {
        if (!p.hour.values.has(h)) continue;
        for (let m = 0; m < 60 && results.length < count; m++) {
          if (!p.minute.values.has(m)) continue;
          const t = new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m, 0, 0);
          if (t.getTime() >= start.getTime()) results.push(t);
        }
      }
    }
    d.setDate(d.getDate() + 1);
  }

  return results;
}

const runFormatter = new Intl.DateTimeFormat(undefined, {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

export function formatRunTime(d: Date): string {
  return runFormatter.format(d);
}
