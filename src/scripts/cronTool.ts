import { validateCron, explainCron, describeFields } from '../lib/cron';
import { renderNextRuns } from './nextRuns';

const SELECT_IDS = ['cb-minute', 'cb-hour', 'cb-dom', 'cb-month', 'cb-dow'] as const;

function el<T extends HTMLElement>(id: string): T {
  const node = document.getElementById(id);
  if (!node) throw new Error(`missing element #${id}`);
  return node as T;
}

function currentExpression(): string {
  return SELECT_IDS.map((id) => (document.getElementById(id) as HTMLSelectElement).value).join(' ');
}

function buildBreakdown(container: HTMLElement, raw: string): void {
  container.replaceChildren();
  const shell = document.createElement('div');
  shell.className = 'table-shell mt-5';
  const table = document.createElement('table');
  const thead = document.createElement('thead');
  const hrow = document.createElement('tr');
  for (const head of ['Field', 'Value', 'Meaning']) {
    const th = document.createElement('th');
    th.textContent = head;
    hrow.appendChild(th);
  }
  thead.appendChild(hrow);
  const tbody = document.createElement('tbody');
  for (const f of describeFields(raw)) {
    const tr = document.createElement('tr');
    const td1 = document.createElement('td');
    td1.className = 'font-semibold text-neutral-100';
    td1.textContent = f.label;
    const td2 = document.createElement('td');
    td2.className = 'font-mono text-[#6a55f5]';
    td2.textContent = f.raw;
    const td3 = document.createElement('td');
    td3.className = 'text-neutral-500';
    td3.textContent = f.desc;
    tr.append(td1, td2, td3);
    tbody.appendChild(tr);
  }
  table.append(thead, tbody);
  shell.appendChild(table);
  container.appendChild(shell);
}

export function mountCronBuilder(): void {
  const root = document.getElementById('cron-builder');
  if (!root) return;

  const exprEl = el<HTMLElement>('cb-expr');
  const copyBtn = el<HTMLButtonElement>('cb-copy-btn');
  const meaning = el<HTMLElement>('cb-meaning');
  const next = el<HTMLOListElement>('cb-next');

  const crInput = el<HTMLTextAreaElement>('cr-input');
  const crError = el<HTMLElement>('cr-error');
  const crExpr = el<HTMLElement>('cr-expr');
  const crCopy = el<HTMLButtonElement>('cr-copy-btn');
  const crMeaning = el<HTMLElement>('cr-meaning');
  const crBreakdown = el<HTMLElement>('cr-breakdown');
  const crNext = el<HTMLOListElement>('cr-next');
  const crExplainBtn = el<HTMLButtonElement>('cr-explain');

  function renderBuilder(): void {
    const expr = currentExpression();
    exprEl.textContent = expr;
    copyBtn.dataset.copy = expr;
    meaning.textContent = explainCron(expr);
    renderNextRuns(next, expr, 5);
  }

  function renderReverse(): void {
    const raw = crInput.value.trim();
    const err = validateCron(raw);
    crError.classList.add('hidden');
    crBreakdown.replaceChildren();

    if (!raw) {
      crExpr.textContent = '';
      crMeaning.textContent = 'Paste a cron expression above to see what it means.';
      crNext.replaceChildren();
      return;
    }
    if (err) {
      crExpr.textContent = raw;
      crMeaning.textContent = '';
      crError.textContent = err;
      crError.classList.remove('hidden');
      crNext.replaceChildren();
      return;
    }
    crExpr.textContent = raw;
    crCopy.dataset.copy = raw;
    crMeaning.textContent = explainCron(raw);
    buildBreakdown(crBreakdown, raw);
    renderNextRuns(crNext, raw, 5);
  }

  SELECT_IDS.forEach((id) => {
    (document.getElementById(id) as HTMLSelectElement).addEventListener('change', renderBuilder);
  });

  document.querySelectorAll<HTMLButtonElement>('#cb-presets [data-cron]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const parts = (btn.dataset.cron ?? '').trim().split(/\s+/);
      if (parts.length !== 5) return;
      parts.forEach((value, i) => {
        (document.getElementById(SELECT_IDS[i]) as HTMLSelectElement).value = value;
      });
      document.querySelectorAll<HTMLButtonElement>('#cb-presets .chip').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderBuilder();
    });
  });

  let debounce: number | undefined;
  crInput.addEventListener('input', () => {
    window.clearTimeout(debounce);
    debounce = window.setTimeout(renderReverse, 250);
  });
  crExplainBtn.addEventListener('click', renderReverse);

  renderBuilder();
  renderReverse();
}