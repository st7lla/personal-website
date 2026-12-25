// Tap "omnichord": a line runs through the word, the letters ripple, then the page opens.
import { byId, still } from './util';

const RUN_MS = 800;

export function setUpOmnichord(): void {
  const word = byId<HTMLAnchorElement>('omni');
  const letters = [...(word.textContent ?? '')];
  word.setAttribute('aria-label', letters.join(''));
  word.innerHTML = letters.map((c, i) => `<i aria-hidden="true" style="--n:${i}">${c}</i>`).join('');

  let since = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const run = (): void => {
    if (word.classList.contains('on')) return;
    word.classList.add('on');
    since = Date.now();
  };
  const rest = (): void => {
    clearTimeout(timer);
    word.classList.remove('on');
  };

  word.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && run());
  word.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && rest());
  word.addEventListener('focus', () => word.matches(':focus-visible') && run());
  word.addEventListener('blur', rest);
  word.addEventListener('click', (e) => {
    if (still || e.ctrlKey || e.metaKey || e.shiftKey) return;
    run();
    const left = RUN_MS - (Date.now() - since);
    if (left <= 0) return; // the effect has played, so let the link open
    e.preventDefault();
    clearTimeout(timer);
    timer = setTimeout(() => word.click(), left + 20);
  });
}
