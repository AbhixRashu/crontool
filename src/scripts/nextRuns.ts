import { getNextRuns, formatRunTime } from '../lib/cron';

export type RunsContainer = HTMLElement;

export function renderNextRuns(el: RunsContainer, cron: string, count = 5): void {
  el.replaceChildren();
  let runs: Date[];
  try {
    runs = getNextRuns(cron, new Date(), count);
  } catch {
    runs = [];
  }

  if (runs.length === 0) {
    const li = document.createElement('li');
    li.className = 'text-sm text-neutral-500';
    li.textContent = 'No upcoming runs found for this expression.';
    el.appendChild(li);
    return;
  }

  for (const r of runs) {
    const li = document.createElement('li');
    li.className = 'result-row';
    const time = document.createElement('time');
    time.setAttribute('datetime', r.toISOString());
    time.className = 'font-mono text-sm font-semibold text-neutral-100 tabular-nums';
    time.textContent = formatRunTime(r);
    li.appendChild(time);
    el.appendChild(li);
  }
}

export function initNextRuns(): void {
  document.querySelectorAll<HTMLElement>('[data-cron-runs]').forEach((el) => {
    const cron = el.getAttribute('data-cron-runs');
    if (!cron) return;
    const n = Number(el.getAttribute('data-cron-count') ?? '5') || 5;
    renderNextRuns(el, cron, n);
  });
}