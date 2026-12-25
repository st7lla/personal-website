// The quiet background: faint stars, and one that falls now and then.
import { hash, still } from '../util';
import { WORD, set, view } from './screen';

interface Shot {
  t: number;
  x: number;
  y: number;
}

let shots: Shot[] = [];

export const shoot = (t: number, x: number, y: number): void => void shots.push({ t, x, y });

export function drawDust(t: number): void {
  const { cols, rows } = view;
  const n = ((cols * rows) / 420) | 0;
  for (let i = 0; i < n; i++) {
    const v = (70 + 150 * hash(i, 3) ** 2) * (0.6 + 0.4 * Math.sin(t * (0.4 + hash(i, 4)) + i));
    set(hash(i, 1) * cols, hash(i, 2) * rows, hash(i, 5) > 0.93 ? '+' : '.', v, v, v + 22, 0);
  }
}

export function drawShots(t: number): void {
  const { W, H, cw, ch } = view;
  const latest = shots[shots.length - 1];
  if (!still && t > 4 && hash((t * 7) | 0, 3) > 0.985 && (!latest || t - latest.t > 3)) {
    shoot(t, (0.1 + 0.6 * hash(t | 0, 5)) * W, (0.08 + 0.25 * hash(t | 0, 6)) * H);
  }
  shots = shots.filter((q) => t - q.t < 1.5);
  for (const q of shots) {
    const a = t - q.t;
    for (let j = 0; j < 30; j++) {
      const z = a * 430 - j * 7;
      if (z < 0) continue;
      const f = (1 - j / 30) * Math.max(0, 1 - a / 1.4);
      set((q.x + z) / cw, (q.y + z * 0.42) / ch, j ? WORD.charAt(j % 6) : '@', 255 * f, 232 * f, 190 * f, 0.1);
    }
  }
}
