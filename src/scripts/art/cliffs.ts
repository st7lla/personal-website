// NASA's Webb photo of the Cosmic Cliffs, redrawn in letters as an island of light.
import { clamp, context, ease, still } from '../util';
import { glyph, set, view } from './screen';
import { points } from './constellation';

interface Photo {
  w: number;
  h: number;
  /** red, green, blue, alpha for every pixel */
  d: Uint8ClampedArray;
  /** how much each pixel stands out from its surroundings: the stars */
  s: Float32Array;
}

let photo: Photo | undefined;

export function loadCliffs(ready: () => void): void {
  const im = new Image();
  im.onload = () => {
    const c = document.createElement('canvas');
    const w = (c.width = im.width);
    const h = (c.height = im.height);
    const q = context(c, true);
    q.drawImage(im, 0, 0);
    const d = q.getImageData(0, 0, w, h).data;
    const light = new Float32Array(w * h);
    const s = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) light[i] = (d[i * 4]! * 0.3 + d[i * 4 + 1]! * 0.5 + d[i * 4 + 2]! * 0.2) / 255;
    for (let y = 4; y < h - 4; y++) {
      for (let x = 4; x < w - 4; x++) {
        const i = y * w + x;
        const around = (light[i - 4]! + light[i + 4]! + light[i - 4 * w]! + light[i + 4 * w]!) / 4;
        s[i] = Math.max(0, light[i]! - around - 0.16);
      }
    }
    photo = { w, h, d, s };
    ready();
  };
  im.src = '/cliffs.webp';
}

/**
 * @param t    the clock, in seconds
 * @param born when the art began building itself
 * @param melt 0 is whole, 1 has poured into the constellation
 * @param sx   sideways lean towards the pointer
 * @param sy   up and down lean towards the pointer
 */
export function drawCliffs(t: number, born: number, melt: number, sx: number, sy: number): void {
  if (!photo || melt > 0.995) return;
  const { w, h, d, s } = photo;
  const { W, H, cw, ch, cols, rows, noise } = view;
  const narrow = W < 700;
  const aw = Math.min(W * (narrow ? 0.97 : 0.7), H * 1.3);
  const ah = narrow ? Math.min(aw * 0.98, H * 0.52) : aw * 0.56;
  const cx = W / 2;
  const cy = H * (narrow ? 0.52 : 0.51);
  const k = Math.max(aw / w, ah / h) * (1.04 + 0.02 * Math.sin(t * 0.09));
  const n = Math.max(1, Math.round(cw / k));
  const m = Math.max(1, Math.round(ch / k));
  const grow = still ? 9 : (t - born) / 2.6;
  const ox = w * 0.5 + Math.sin(t * 0.06) * 8 + sx * 16;
  const oy = h * (narrow ? 0.46 : 0.47) + sy * 10;

  const top = Math.max(0, ((cy - ah * 0.56) / ch) | 0);
  const bottom = Math.min(rows, (cy + ah * 0.56) / ch);
  const left = Math.max(0, ((cx - aw * 0.54) / cw) | 0);
  const right = Math.min(cols, (cx + aw * 0.54) / cw);

  for (let y = top; y < bottom; y++) {
    for (let x = left; x < right; x++) {
      const u = (((x + 0.5) * cw - cx) / aw) * 2;
      const v = (((y + 0.5) * ch - cy) / ah) * 2;
      const N = noise[y * cols + x]!;

      // the crumbled edge
      const wobble = 0.07 * Math.sin(u * 7 + 1) + 0.05 * Math.sin(v * 9 + u * 4);
      const inside = 1.04 + wobble - Math.pow(Math.pow(Math.abs(u), 2.3) + Math.pow(Math.abs(v), 2.3), 1 / 2.3);
      let f = clamp(inside / 0.42);
      if (f <= 0 || N > f * 1.7) continue;

      // building up from the middle when the page opens
      const open = grow * 1.5 - Math.hypot(u * 0.8, v) - N * 0.35;
      if (open < 0) continue;
      f *= Math.min(1, open * 2.5);

      // the average colour of the patch of photo behind this character
      const X = Math.max(0, Math.min(w - n, ox + (u * aw) / 2 / k)) | 0;
      const Y = Math.max(0, Math.min(h - m, oy + (v * ah) / 2 / k)) | 0;
      let r = 0;
      let g = 0;
      let b = 0;
      let star = 0;
      for (let j = 0; j < m; j++) {
        for (let q = 0; q < n; q++) {
          const o = (Y + j) * w + X + q;
          r += d[o * 4]!;
          g += d[o * 4 + 1]!;
          b += d[o * 4 + 2]!;
          if (s[o]! > star) star = s[o]!;
        }
      }
      const a = n * m;
      r /= a;
      g /= a;
      b /= a;
      const twinkle = star > 0.05 ? 1 + Math.min(1, star * 3) * (0.4 + 0.5 * Math.sin(t * (1 + 2 * N) + N * 40)) : 1;
      const z = f * twinkle;
      const l = ((r * 0.3 + g * 0.5 + b * 0.2) / 255) * z;

      // pouring into the five stars
      let xx = x;
      let yy = y;
      if (melt > 0) {
        const e = ease(clamp(melt * 1.7 - N * 0.7));
        if (e > 0.97) continue;
        const p = points[((N * 997) | 0) % points.length]!;
        const sway = Math.sin(e * Math.PI) * (N - 0.5) * 70;
        xx = x + (p.x / cw - x) * e + sway;
        yy = y + (p.y / ch - y) * e + sway * 0.5;
      }

      const c = star > 0.2 && f > 0.4 ? (star > 0.42 ? '@' : '*') : glyph(l * 1.55, x, y);
      set(xx, yy, c, r * 1.6 * z, g * 1.6 * z, b * 1.6 * z, 0.3);
    }
  }
}
