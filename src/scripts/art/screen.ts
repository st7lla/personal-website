// A screen made of characters. Scenes call set() to place letters, then flush() paints them.
import { byId, context, hash } from '../util';

export const canvas = byId<HTMLCanvasElement>('c');
const g = context(canvas);
const BG = [11, 12, 17] as const;

export const WORD = 'stella';
const LOUD = WORD.toUpperCase();
const RAMP = ' .:-=+';

/** Sizes: W and H are the window, cw and ch one character, all in css pixels. */
export const view = { W: 0, H: 0, cw: 1, ch: 1, cols: 0, rows: 0, noise: new Float32Array(0) };

let pw = 1; // one character in device pixels
let ph = 1;
let out: ImageData;
let px: Uint32Array;
let chars: string[] = [];
let red = new Float32Array(0);
let green = new Float32Array(0);
let blue = new Float32Array(0);
let tint = new Float32Array(0);
let masks = new Map<string, Float32Array>();

export function resize(): void {
  const W = (view.W = innerWidth);
  const H = (view.H = innerHeight);
  const d = Math.min(devicePixelRatio || 1, 2, Math.sqrt(5e6 / (W * H)));
  pw = Math.max(3, Math.round((W < 700 ? 3 : 3.6) * d));
  ph = Math.round(pw * 1.5);
  view.cw = pw / d;
  view.ch = ph / d;
  const cols = (view.cols = Math.ceil(W / view.cw));
  const rows = (view.rows = Math.ceil(H / view.ch));
  const n = cols * rows;
  canvas.width = cols * pw;
  canvas.height = rows * ph;
  canvas.style.width = `${cols * view.cw}px`;
  canvas.style.height = `${rows * view.ch}px`;
  out = g.createImageData(canvas.width, canvas.height);
  px = new Uint32Array(out.data.buffer);
  chars = new Array<string>(n).fill(' ');
  red = new Float32Array(n);
  green = new Float32Array(n);
  blue = new Float32Array(n);
  tint = new Float32Array(n);
  view.noise = Float32Array.from({ length: n }, (_, i) => hash(i % cols, (i / cols) | 0));
  forgetMasks();
}

/** Redraws the letter shapes, needed once the web font has loaded. */
export function forgetMasks(): void {
  masks = new Map();
}

/** Places one character. t is how strongly its colour also fills the cell behind it. */
export function set(x: number, y: number, c: string, r: number, gr: number, b: number, t = 0.1): void {
  x |= 0;
  y |= 0;
  if (x < 0 || y < 0 || x >= view.cols || y >= view.rows) return;
  const i = y * view.cols + x;
  chars[i] = c;
  red[i] = r;
  green[i] = gr;
  blue[i] = b;
  tint[i] = t;
}

/** Is there already something brighter in this cell? */
export function brighterAt(x: number, y: number, r: number): boolean {
  const i = y * view.cols + x;
  return red[i]! > r && chars[i] !== ' ';
}

/** The nth letter of "stella" along a diagonal, so the word reads across the art. */
export const letter = (x: number, y: number, loud = false): string => (loud ? LOUD : WORD).charAt((x + y * 2) % 6);

/** Turns brightness from 0 to 1 into a character. */
export function glyph(l: number, x: number, y: number): string {
  if (l < 0.05) return ' ';
  if (l < 0.36) return RAMP.charAt(Math.min(5, ((l / 0.36) * 6) | 0));
  return letter(x, y, l >= 0.6);
}

export const clear = (): void => void chars.fill(' ');

// every character is stamped as its own block of pixels
function mask(c: string): Float32Array {
  const known = masks.get(c);
  if (known) return known;
  const o = document.createElement('canvas');
  o.width = pw;
  o.height = ph;
  const q = context(o, true);
  q.font = `500 ${pw / 0.6}px "Geist Mono",monospace`;
  q.textAlign = 'center';
  q.fillStyle = '#fff';
  q.fillText(c, pw / 2, ph * 0.8);
  const d = q.getImageData(0, 0, pw, ph).data;
  const a = new Float32Array(pw * ph);
  for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3]! / 255;
  masks.set(c, a);
  return a;
}

const pack = (r: number, gr: number, b: number): number => (255 << 24) | (b << 16) | (gr << 8) | r;

export function flush(): void {
  const { cols, rows } = view;
  const width = canvas.width;
  px.fill(pack(BG[0], BG[1], BG[2]));
  for (let y = 0, i = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++, i++) {
      const c = chars[i]!;
      if (c === ' ') continue;
      const t = tint[i]!;
      const r = Math.min(255, red[i]!);
      const gr = Math.min(255, green[i]!);
      const b = Math.min(255, blue[i]!);
      const r1 = Math.min(255, BG[0] + r * t);
      const g1 = Math.min(255, BG[1] + gr * t);
      const b1 = Math.min(255, BG[2] + b * t);
      const back = pack(r1, g1, b1);
      const a = mask(c);
      let o = y * ph * width + x * pw;
      for (let j = 0, k = 0; j < ph; j++, o += width - pw) {
        for (let q = 0; q < pw; q++, k++, o++) {
          const m = a[k]!;
          px[o] = m < 0.02 ? back : pack(r1 + (r - r1) * m, g1 + (gr - g1) * m, b1 + (b - b1) * m);
        }
      }
    }
  }
  g.putImageData(out, 0, 0);
}
