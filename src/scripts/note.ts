// Effects on the notes beside the constellation.
import { byId, context, ease, hash, still } from './util';

const SCRAMBLE = 'stella*+:.';
let original: [node: Node, text: string][] = [];
let textFrame = 0;

function restore(): void {
  for (const [node, text] of original) node.nodeValue = text;
  original = [];
}

/** The words settle out of loose letters. */
export function decode(el: HTMLElement): void {
  cancelAnimationFrame(textFrame);
  restore();
  if (still) return;

  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (!node.parentElement?.closest('.run')) original.push([node, node.nodeValue ?? '']);
  }
  const total = original.reduce((sum, [, text]) => sum + text.length, 0);
  const start = performance.now();
  const length = Math.min(900, 360 + total * 4);

  const step = (now: number): void => {
    const at = ((now - start) / length) * (total + 14);
    let i = 0;
    for (const [node, text] of original) {
      let shown = '';
      for (const c of text) {
        if (/\s/.test(c) || i < at - 14) shown += c;
        else if (i < at) shown += SCRAMBLE.charAt((i * 7 + ((now / 45) | 0)) % 10);
        else shown += ' ';
        i++;
      }
      node.nodeValue = shown;
    }
    if (at < total + 14) textFrame = requestAnimationFrame(step);
    else restore();
  };
  step(start);
}

const photo = new Image();
let photoFrame = 0;

/** Draws Claude in blocks, with the same crumbled edge as the cliffs. p runs from 0 to 1. */
function snap(p: number): void {
  if (!photo.width) return;
  const q = context(byId<HTMLCanvasElement>('shot'));
  const z = 8;
  q.clearRect(0, 0, 640, 729);
  for (let y = 0; y < 92; y++) {
    for (let x = 0; x < 80; x++) {
      const n = hash(x + 3, y + 11);
      const edge = Math.min(x, 79 - x, y, 91 - y) + 1.6 * Math.sin(x * 0.31 + 1) + 1.6 * Math.sin(y * 0.27);
      const later = n * 0.55 + (Math.hypot(x - 40, y - 46) / 61) * 0.45;
      if (n > (edge + 1.2) / 6.5 || later > p * 1.05) continue;
      q.drawImage(photo, x * z, y * z, z, z, x * z, y * z, z, z);
    }
  }
}

export function loadPhoto(): void {
  photo.onload = () => snap(1);
  photo.src = '/claude.jpg';
}

/** Builds Claude's photo up from the middle. */
export function develop(): void {
  cancelAnimationFrame(photoFrame);
  if (still) return snap(1);
  const start = performance.now();
  const step = (now: number): void => {
    const p = Math.min(1, (now - start) / 950);
    snap(ease(p));
    if (p < 1) photoFrame = requestAnimationFrame(step);
  };
  snap(0);
  photoFrame = requestAnimationFrame(step);
}
