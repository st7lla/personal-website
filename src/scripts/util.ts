/** Finds an element by id, and fails loudly if it is missing. */
export function byId<T extends HTMLElement = HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`#${id} is missing from the page`);
  return el as T;
}

export function context(canvas: HTMLCanvasElement, readBack = false): CanvasRenderingContext2D {
  const g = canvas.getContext('2d', { willReadFrequently: readBack });
  if (!g) throw new Error('canvas is not available');
  return g;
}

/** True when the visitor has asked their device for less motion. */
export const still = matchMedia('(prefers-reduced-motion:reduce)').matches;

/** A steady "random" number from 0 to 1 for any pair of numbers. */
export const hash = (x: number, y: number): number => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export const clamp = (v: number, lo = 0, hi = 1): number => Math.max(lo, Math.min(hi, v));
export const ease = (v: number): number => v * v * (3 - 2 * v);
