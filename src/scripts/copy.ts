export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    ta.style.pointerEvents = 'none';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }
}

export function initCopyButtons(): void {
  document.addEventListener('click', async (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-copy], [data-copy-from]');
    if (!btn) return;
    const direct = btn.dataset.copy;
    const sourceId = btn.dataset.copyFrom;
    const text = direct !== undefined ? direct : sourceId ? document.getElementById(sourceId)?.textContent ?? '' : '';
    if (!text) return;
    const ok = await copyText(text);
    if (!ok) return;
    btn.classList.add('copied');
    const label = btn.querySelector<HTMLElement>('.copy-label');
    const originalLabel = label?.textContent;
    if (label && originalLabel) {
      label.textContent = 'Copied';
      window.setTimeout(() => {
        label.textContent = originalLabel;
      }, 1600);
    }
    window.setTimeout(() => btn.classList.remove('copied'), 1600);
  });
}

export function initCopyOnLoad(): void {
  initCopyButtons();
}