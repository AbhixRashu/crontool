export interface CronPattern {
  slug: string;
  path: string;
  label: string;
  h1: string;
  title: string;
  description: string;
  cron: string;
  blurb: string;
}

export const PATTERNS: CronPattern[] = [
  {
    slug: 'every-5-minutes',
    path: '/cron/every-5-minutes',
    label: 'Every 5 minutes',
    h1: 'Cron Expression for Every 5 Minutes',
    title: 'Cron Expression for Every 5 Minutes (*/5 * * * *)',
    description:
      'The cron expression for every 5 minutes is */5 * * * *. Learn what each of the five fields does and preview the next 5 run times.',
    cron: '*/5 * * * *',
    blurb: 'Run a job every 5 minutes around the clock with */5 * * * *.',
  },
  {
    slug: 'every-15-minutes',
    path: '/cron/every-15-minutes',
    label: 'Every 15 minutes',
    h1: 'Cron Expression for Every 15 Minutes',
    title: 'Cron Expression for Every 15 Minutes (*/15 * * * *)',
    description:
      'The cron expression for every 15 minutes is */15 * * * *. See the field-by-field syntax and the next five scheduled run times.',
    cron: '*/15 * * * *',
    blurb: 'Quarter-hour scheduling with */15 * * * * — 96 runs a day.',
  },
  {
    slug: 'every-hour',
    path: '/cron/every-hour',
    label: 'Every hour',
    h1: 'Cron Expression for Every Hour',
    title: 'Cron Expression for Every Hour (0 * * * *)',
    description:
      'The cron expression for every hour is 0 * * * * — on the hour, every hour. Understand each field and see the next 5 run times.',
    cron: '0 * * * *',
    blurb: 'Fire a job on the hour every hour with 0 * * * *.',
  },
  {
    slug: 'every-day-at-midnight',
    path: '/cron/every-day-at-midnight',
    label: 'Every day at midnight',
    h1: 'Cron Expression for Every Day at Midnight',
    title: 'Cron Expression for Every Day at Midnight (0 0 * * *)',
    description:
      'The cron expression for every day at midnight is 0 0 * * *. A plain-English explanation of the syntax plus the next five run times.',
    cron: '0 0 * * *',
    blurb: 'The classic daily job: 0 0 * * * runs at 12:00 AM every day.',
  },
  {
    slug: 'every-monday',
    path: '/cron/every-monday',
    label: 'Every Monday',
    h1: 'Cron Expression for Every Monday',
    title: 'Cron Expression for Every Monday (0 9 * * 1)',
    description:
      'The cron expression to run every Monday at 9 AM is 0 9 * * 1. See how the day-of-week field works and preview the next five runs.',
    cron: '0 9 * * 1',
    blurb: 'A weekly Monday morning job with 0 9 * * 1.',
  },
  {
    slug: 'first-day-of-month',
    path: '/cron/first-day-of-month',
    label: 'First day of month',
    h1: 'Cron Expression for the First Day of Each Month',
    title: 'Cron Expression for the First Day of Each Month (0 0 1 * *)',
    description:
      'The cron expression for the first day of each month is 0 0 1 * *. A breakdown of the day-of-month field and the next five run times.',
    cron: '0 0 1 * *',
    blurb: 'Monthly billing and reporting jobs start with 0 0 1 * *.',
  },
  {
    slug: 'weekdays-only',
    path: '/cron/weekdays-only',
    label: 'Weekdays only',
    h1: 'Cron Expression for Weekdays Only',
    title: 'Cron Expression for Weekdays Only (0 9 * * 1-5)',
    description:
      'The cron expression for weekdays only (Monday to Friday at 9 AM) is 0 9 * * 1-5. Learn range syntax and preview the next runs.',
    cron: '0 9 * * 1-5',
    blurb: 'Business-hours scheduling with 0 9 * * 1-5 (Mon–Fri).',
  },
  {
    slug: 'every-sunday',
    path: '/cron/every-sunday',
    label: 'Every Sunday',
    h1: 'Cron Expression for Every Sunday',
    title: 'Cron Expression for Every Sunday (0 9 * * 0)',
    description:
      'The cron expression for every Sunday at 9 AM is 0 9 * * 0. Understand how Sunday maps to 0 and see the next five run times.',
    cron: '0 9 * * 0',
    blurb: 'A weekly Sunday routine with 0 9 * * 0.',
  },
];

export const PRESETS: { label: string; cron: string }[] = [
  { label: 'Every minute', cron: '* * * * *' },
  { label: 'Every 5 minutes', cron: '*/5 * * * *' },
  { label: 'Every 15 minutes', cron: '*/15 * * * *' },
  { label: 'Every 30 minutes', cron: '*/30 * * * *' },
  { label: 'Every hour', cron: '0 * * * *' },
  { label: 'Daily at midnight', cron: '0 0 * * *' },
  { label: 'Every Monday', cron: '0 9 * * 1' },
  { label: 'Weekdays 9 AM', cron: '0 9 * * 1-5' },
  { label: 'First of month', cron: '0 0 1 * *' },
];

export function patternBySlug(slug: string): CronPattern | undefined {
  return PATTERNS.find((p) => p.slug === slug);
}