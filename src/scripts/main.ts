// Ties it together: pages, scrolling, buttons and the animation loop.
import { stars } from '../data/lately';
import { drawCliffs, loadCliffs } from './art/cliffs';
import * as constellation from './art/constellation';
import * as screen from './art/screen';
import { drawDust, drawShots, shoot } from './art/sky';
import { decode, develop, loadPhoto } from './note';
import { setUpOmnichord } from './omnichord';
import { byId, clamp, ease, still } from './util';

type Page = 'home' | 'work' | 'lately';

const { canvas, view } = screen;
const caption = byId('cap');
const tabs = [...byId('sky').querySelectorAll<HTMLButtonElement>('button')];
const behavior: ScrollBehavior = still ? 'auto' : 'smooth';

let page: Page | '' = '';
let clock = 0; // seconds of animation so far
let born = 0; // when the cliffs began building
let melt = 0; // 0 is the cliffs, 1 is the constellation
let speed = 1; // eases to 0 when paused
let paused = false;
const pointer = { x: 0, y: 0 };
const lean = { x: 0, y: 0 };

function draw(): void {
  if (!view.W) return;
  screen.clear();
  drawDust(clock);
  drawCliffs(clock, born, melt, lean.x, lean.y);
  if (melt > 0.02) constellation.drawConstellation(clock);
  drawShots(clock);
  screen.flush();
}

/** The art shrinks to the top of the page as the words arrive. */
function place(): void {
  const { W, H } = view;
  const narrow = W < 760;
  const middle = narrow ? 0.52 : 0.51;
  let scale = 1;
  let x = 0;
  let y = 0;
  let opacity = 1;
  const to = (k: number, centre: number): void => {
    scale = k;
    x = (W / 2) * (1 - k);
    y = centre - H * middle * k;
  };

  if (page === 'home') {
    caption.style.opacity = String(Math.max(0, 1 - scrollY / (H * 0.16)));
    caption.style.visibility = scrollY > H * 0.16 ? 'hidden' : '';
    const distance = H * 0.8;
    const e = ease(Math.min(1, scrollY / distance));
    const from = H * middle;
    const end = H * (narrow ? 0.15 : 0.135);
    to(1 - (narrow ? 0.5 : 0.66) * e, from + (end - from) * e - Math.max(0, scrollY - distance));
  } else if (page === 'lately') {
    y = -scrollY;
  } else {
    to(narrow ? 0.5 : 0.4, H * 0.3);
    opacity = 0;
  }
  canvas.style.transform = `translate(${x}px,${y}px) scale(${scale})`;
  canvas.style.opacity = String(opacity);
  canvas.style.pointerEvents = opacity ? '' : 'none';
}

function show(i: number, quiet = false): void {
  constellation.pick(i, clock, quiet);
  tabs.forEach((tab, n) => {
    tab.setAttribute('aria-selected', String(n === i));
    tab.tabIndex = n === i ? 0 : -1;
  });
  stars.forEach((star, n) => (byId(`n-${star.id}`).hidden = n !== i));
  const star = stars[i]!;
  decode(byId(`n-${star.id}`));
  if (star.photo) develop();
  if (still || paused) draw();
}

let glide: ReturnType<typeof setTimeout> | undefined;

function open(first = false): void {
  const wanted = location.hash.slice(1);
  const next: Page = wanted === 'work' || wanted === 'lately' ? wanted : 'home';
  if (next === page) {
    if (next === 'home' && !first) scrollTo({ top: 0, behavior });
    return;
  }
  page = next;
  document.querySelectorAll<HTMLElement>('[data-page]').forEach((s) => (s.hidden = s.dataset.page !== next));
  document.querySelectorAll('.top nav a').forEach((a) => {
    if (a.getAttribute('href') === `#${next}`) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  if (!first) {
    canvas.classList.add('glide');
    clearTimeout(glide);
    glide = setTimeout(() => canvas.classList.remove('glide'), 1150);
  }
  scrollTo(0, 0);
  place();
  if (next === 'lately') {
    constellation.measure();
    constellation.ignite(clock + (first ? 0.2 : 0.7));
    if (first || still) melt = 1;
    show(constellation.current(), true);
  } else if (still) {
    melt = 0;
    draw();
  }
}

let lastWidth = 0;
function fit(): void {
  if (innerWidth === lastWidth && Math.abs(innerHeight - view.H) <= 120) return;
  lastWidth = innerWidth;
  screen.resize();
  constellation.measure();
  draw();
  place();
}

let last = 0;
function loop(now: number): void {
  requestAnimationFrame(loop);
  const d = (now - last) / 1000;
  const lively = clock - born < 4 || page === 'lately' || melt > 0;
  if (d < (lively ? 0.033 : 0.066)) return;
  last = now;
  if (still || document.hidden || page === 'work' || (page === 'home' && scrollY > view.H * 1.3)) return;

  const goal = page === 'lately' ? 1 : 0;
  melt += clamp(goal - melt, -d / 1.15, d / 1.15);
  const busy = melt !== goal || constellation.busy() || (paused && constellation.settling());
  speed += ((paused ? 0 : 1) - speed) * Math.min(1, d * 2);
  const step = Math.min(d, 0.15);
  if (speed < 0.02) {
    if (!busy) return;
    clock += step;
  } else {
    clock += step * speed;
    lean.x += (pointer.x - lean.x) * 0.08;
    lean.y += (pointer.y - lean.y) * 0.08;
  }
  draw();
}

// buttons and links
document.querySelector<HTMLAnchorElement>('.name')?.addEventListener('click', () => {
  if (page !== 'home') return;
  scrollTo({ top: 0, behavior });
  born = clock;
});

canvas.addEventListener('click', (e) => {
  const r = canvas.getBoundingClientRect();
  const k = r.width / (view.cols * view.cw);
  shoot(clock, (e.clientX - r.left) / k - 60, (e.clientY - r.top) / k - 25);
});

const nameButton = byId('star');
nameButton.addEventListener('click', () => {
  nameButton.setAttribute('aria-expanded', String(byId('means').classList.toggle('on')));
});

const hold = byId('hold');
hold.addEventListener('click', () => {
  paused = !paused;
  hold.setAttribute('aria-label', paused ? 'Play animation' : 'Pause animation');
  hold.querySelector('path')?.setAttribute('d', paused ? 'M3 1l10 6-10 6z' : 'M2 1h3v12H2zM9 1h3v12H9z');
});

tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => show(i));
  tab.addEventListener('pointerenter', () => constellation.hover(i));
  tab.addEventListener('pointerleave', () => constellation.hover(-1));
  tab.addEventListener('keydown', (e) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = tabs[(i + step + tabs.length) % tabs.length]!;
    next.focus();
    next.click();
  });
});

addEventListener('hashchange', () => open());
addEventListener('scroll', place, { passive: true });
addEventListener('resize', fit);
addEventListener('pointermove', (e) => {
  pointer.x = e.clientX / innerWidth - 0.5;
  pointer.y = e.clientY / innerHeight - 0.5;
});

setUpOmnichord();
loadPhoto();
loadCliffs(() => {
  born = clock;
  if (still) draw();
});
fit();
open(true);
document.fonts.load('500 9px "Geist Mono"').then(() => {
  screen.forgetMasks();
  draw();
});
requestAnimationFrame(loop);
