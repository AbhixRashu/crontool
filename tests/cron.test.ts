import { parseCron, explainCron, getNextRuns, validateCron, describeFields, formatRunTime } from '../src/lib/cron.ts';

let failures = 0;
function check(label: string, actual: unknown, expected: unknown) {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a === e) {
    console.log(`  ok   ${label}`);
  } else {
    failures++;
    console.log(`  FAIL ${label}\n       expected: ${e}\n       actual:   ${a}`);
  }
}
const nums = (s: Iterable<number>) => Array.from(s).sort((a, b) => a - b);

console.log('-- parse --');
check('fields count', parseCron('*/5 * * * *').minute.step, 5);
check('star hour', parseCron('*/5 * * * *').hour.isStar, true);
check('dow 7 -> 0', parseCron('0 0 * * 7').dow.values.has(0), true);
check('dow SUN -> 0', parseCron('0 0 * * SUN').dow.values.has(0), true);
check('month JAN', parseCron('0 0 1 JAN *').month.values.has(1), true);
check('dow 1-5', nums(parseCron('0 0 * * 1-5').dow.values), [1, 2, 3, 4, 5]);
check('list', nums(parseCron('5,10,15 * * * *').minute.values), [5, 10, 15]);
check('range wrap 22-2', nums(parseCron('0 22-2 * * *').hour.values), [0, 1, 2, 22, 23]);
check('single step 5/15', nums(parseCron('5/15 * * * *').minute.values), [5, 20, 35, 50]);

console.log('-- validate --');
check('valid */5', validateCron('*/5 * * * *'), null);
check('too few fields', validateCron('* * * *') !== null, true);
check('bad minute', validateCron('99 * * * *') !== null, true);
check('bad dow 8', validateCron('0 0 * * 8') !== null, true);
check('bad month name', validateCron('0 0 * XYZ *') !== null, true);
check('bad step', validateCron('*/0 * * * *') !== null, true);

console.log('-- explain --');
check('every 5 min', explainCron('*/5 * * * *'), 'Every 5 minutes.');
check('every hour', explainCron('0 * * * *'), 'Every hour, at minute 0.');
check('midnight', explainCron('0 0 * * *'), 'At 12:00 AM.');
check('every monday', explainCron('0 9 * * 1'), 'At 9:00 AM, on Monday.');
check('every sunday', explainCron('0 9 * * 0'), 'At 9:00 AM, on Sunday.');
check('first of month', explainCron('0 0 1 * *'), 'At 12:00 AM, on day 1 of the month.');
check('weekdays', explainCron('0 9 * * 1-5'), 'At 9:00 AM, on weekdays (Monday to Friday).');
check('every minute', explainCron('* * * * *'), 'Every minute.');
check('every 15 min', explainCron('*/15 * * * *'), 'Every 15 minutes.');
check('dom OR dow', explainCron('30 4 1,15 * 5'), 'At 4:30 AM, on days 1 and 15 of the month or Friday.');
check('dow list', explainCron('0 0 * * 0,6'), 'At 12:00 AM, on Sunday and Saturday.');
check('in january', explainCron('0 12 1 JAN *'), 'At 12:00 PM, on day 1 of the month, in January.');

console.log('-- next runs --');
const from = new Date(2026, 7, 12, 10, 30, 0, 0); // Aug 12 2026 10:30 local
const runs = getNextRuns('*/5 * * * *', from, 5);
check('next5 every5 count', runs.length, 5);
check('next5 every5 values', runs.map((r) => `${r.getMinutes()}`), ['35', '40', '45', '50', '55']);
const hr = getNextRuns('0 0 * * *', from, 3);
check('midnight next3', hr.map((r) => `${r.getDate()}/2026 00:00`), ['13/2026 00:00', '14/2026 00:00', '15/2026 00:00']);
const mon = getNextRuns('0 9 * * 1', from, 2);
check('monday next2 weekday', mon.map((r) => `${r.getDay()}`), ['1', '1']);
const feb = getNextRuns('0 0 29 2 *', from, 1);
check('feb29 finds run', feb.length, 1);
const domOrDow = getNextRuns('0 0 1,15 * 5', from, 4);
check('dom-or-dow count', domOrDow.length, 4);
console.log('  sample formats:', runs.map(formatRunTime).join(' | '));

console.log('-- breakdown --');
console.log(describeFields('30 4 1,15 * 5').map((f) => `${f.label}: ${f.raw} -> ${f.desc}`).join('\n'));

console.log(failures === 0 ? '\nALL TESTS PASSED' : `\n${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
