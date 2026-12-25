// Canis Major, drawn in letters: stars, the lines between them, and what happens on a tap.
import { lines, stars, type Rgb } from '../../data/lately';
import { byId, clamp, hash, still } from '../util';
import { WORD, brighterAt, letter, set, view } from './screen';

/** Where each star is on the page, and how lit up it is. */
export const points = stars.map((star) => ({ star, x: 0, y: 0, glow: 0 }));

let picked = 0;
let hovered = -1;
let lit = 1e9; // when the constellation began to appear
let comet: { t: number; path: number[] } | null = null;
let ring: { t: number; i: number } | null = null;

export const current = (): number => picked;
export const hover = (i: number): void => void (hovered = i);
export const ignite = (at: number): void => void (lit = at);

/** Lines the drawn stars up with their labels. */
export function measure(): void {
  const r = byId('sky').getBoundingClientRect();
  if (!r.width) return;
  for (const p of points) {
    p.x = r.left + p.star.u * r.width;
    p.y = r.top + scrollY + p.star.v * r.height;
  }
}

/** The way from one star to another along the lines. */
function route(a: number, b: number, seen: number[] = [a]): number[] | null {
  if (a === b) return [a];
  for (const [p, q] of lines) {
    const next = p === a ? q : q === a ? p : -1;
    if (next < 0 || seen.includes(next)) continue;
    const rest = route(next, b, [...seen, next]);
    if (rest) return [a, ...rest];
  }
  return null;
}

export function pick(i: number, t: number, quiet = false): void {
  if (!quiet && i !== picked && !still) {
    const path = route(picked, i);
    if (path) comet = { t, path };
  }
  picked = i;
}

/** Still moving, even if the sky is paused? */
export const busy = (): boolean => comet !== null || ring !== null;
export const settling = (): boolean => points.some((p, i) => Math.abs(p.glow - (i === picked ? 1 : 0)) > 0.03);

/** One star the way Webb sees it: a bright core with long spikes. */
function spark(x: number, y: number, size: number, c: Rgb, v: number): void {
  const { cw, ch, cols, rows } = view;
  const R = size * 3.3;
  const beam = (a: number, b: number, width: number, length: number) =>
    Math.exp(-(a * a) / (width * width)) * Math.exp(-Math.abs(b) / length);

  for (let Y = Math.floor((y - R) / ch); Y <= (y + R) / ch; Y++) {
    for (let X = Math.floor((x - R) / cw); X <= (x + R) / cw; X++) {
      const dx = (X + 0.5) * cw - x;
      const dy = (Y + 0.5) * ch - y;
      const r = Math.hypot(dx, dy);
      const f = Math.max(0, 1 - r / R);
      if (!f) continue;
      const h1 = dx * 0.5 + dy * 0.866;
      const h2 = dx * 0.5 - dy * 0.866;
      const g1 = dx * 0.866 - dy * 0.5;
      const g2 = dx * 0.866 + dy * 0.5;
      const e =
        (Math.exp((-r * r) / (size * size * 0.1)) * 1.35 +
          beam(dx, dy, 2.6, size * 0.95) +
          beam(g1, h1, 2.6, size * 0.62) * 0.75 +
          beam(g2, h2, 2.6, size * 0.62) * 0.75 +
          beam(dy, dx, 2.8, size * 0.34) * 0.5 +
          Math.exp(-r / (size * 0.5)) * 0.42) *
        Math.sqrt(f) *
        v;
      if (e < 0.07) continue;
      const l = Math.min(1, e);
      const w = clamp(e - 0.55);
      if (X < 0 || Y < 0 || X >= cols || Y >= rows || brighterAt(X, Y, 255 * l)) continue;
      const char = l < 0.16 ? '.' : l < 0.27 ? ':' : letter(X, Y, l >= 0.6);
      const mix = (k: number) => (k + (255 - k) * w) * l * 1.1;
      set(X, Y, char, mix(c[0]), mix(c[1]), mix(c[2]), 0.14 + 0.42 * w * w);
    }
  }
}

export function drawConstellation(t: number): void {
  const { W, cw, ch } = view;
  const age = still ? 9 : t - lit;

  lines.forEach(([a, b], n) => {
    const p = points[a]!;
    const q = points[b]!;
    const m = (Math.hypot(q.x - p.x, q.y - p.y) / 8) | 0;
    const grown = Math.min(1, (age - 0.35 - n * 0.16) / 0.7);
    if (grown <= 0) return;
    const hot = a === picked || b === picked;
    for (let j = 2; j < m - 1 && j / m < grown; j++) {
      const f = j / m;
      const w = (hot ? 0.8 : 0.46) + 0.14 * Math.sin(t * 2.2 - j * 0.45 + n);
      set((p.x + (q.x - p.x) * f) / cw, (p.y + (q.y - p.y) * f) / ch, '+', 190 * w, 204 * w, 245 * w, 0.18);
    }
  });

  points.forEach((p, i) => {
    const on = clamp((age - i * 0.1) / 0.5);
    const want = i === picked ? 1 : i === hovered ? 0.45 : 0;
    p.glow += (want - p.glow) * 0.16;
    if (!on) return;
    const pop = 1 + 1.1 * Math.max(0, 1 - Math.abs(age - i * 0.1 - 0.35) / 0.35) * (still ? 0 : 1);
    const gold = p.glow;
    const [r, g, b] = p.star.colour;
    const colour: Rgb = [r + (255 - r) * gold, g + (212 - g) * gold * 0.9, b + (140 - b) * gold];
    const size = (W < 700 ? 16 : 20) * p.star.size * (1 + gold * 0.75) * (1 + 0.06 * Math.sin(t * 1.8 + i * 2));
    spark(p.x, p.y, size, colour, on * pop * (0.82 + gold * 0.35 + 0.1 * Math.sin(t * 2.6 + i * 1.7)));
  });

  if (comet) {
    const a = (t - comet.t) / 0.62;
    const { path } = comet;
    const n = path.length - 1;
    if (a >= 1) {
      ring = { t, i: path[n]! };
      comet = null;
    } else {
      for (let j = 0; j < 22; j++) {
        const z = (a - j * 0.012) * n;
        if (z < 0) break;
        const k = Math.min(n - 1, z | 0);
        const p = points[path[k]!]!;
        const q = points[path[k + 1]!]!;
        const f = 1 - j / 22;
        const x = p.x + (q.x - p.x) * (z - k);
        const y = p.y + (q.y - p.y) * (z - k);
        set(x / cw, y / ch, j ? WORD.charAt(j % 6) : '@', 255 * f, 226 * f, 170 * f, 0.35 * f);
      }
    }
  }

  if (ring) {
    const a = (t - ring.t) / 1.1;
    if (a > 1) {
      ring = null;
    } else {
      const p = points[ring.i]!;
      const r = 14 + 130 * (1 - (1 - a) ** 3);
      const f = (1 - a) ** 1.5;
      for (let j = 0, m = (r * 1.3) | 0; j < m; j++) {
        const z = (j / m) * 6.283;
        if (hash(j, ring.i) < a * 0.8) continue;
        set((p.x + Math.cos(z) * r) / cw, (p.y + Math.sin(z) * r) / ch, WORD.charAt(j % 6), 255 * f, 214 * f, 150 * f, 0.08);
      }
    }
  }
}
