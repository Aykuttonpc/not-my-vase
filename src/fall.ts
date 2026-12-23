import { PLACES, thingOf, type Thing } from './data.ts';
import { BULL, HALF, RING, bodyOf, windAt, type Item, type Layout } from './layout.ts';
import type { Twist } from './twists.ts';

export const STEP = 1 / 120, MOST = 8, HOP = 1.05;
export type Landing = 0 | 1 | 2;
export type Happening = { is: 'smash' | 'soft' | 'burst' | 'hop' | 'land'; i: number; chain: number };
export type Fall = {
  thing: Thing; layout: Layout; twist: Twist | null; ring: number; bull: number; body: number;
  u: number; x: number; vx: number; goal: number; slow: number; shove: number;
  /** Seconds into the hop after the first landing of a bouncy thing, or -1. */
  hop: number;
  chain: number; smashed: number; best: number; next: number; gone: Uint8Array; landing: Landing; miss: number; over: boolean; news: Happening[];
};

export function newFall(layout: Layout, thing: number, o: { start?: number; twist?: Twist | null; tail?: number; help?: number } = {}): Fall {
  const twist = o.twist ?? null, ring = RING * (1 + 0.03 * (o.tail ?? 0)) * (1 + (o.help ?? 0)) * (twist === 'tiny' ? 0.62 : 1), start = o.start ?? 0;
  return { thing: thingOf(layout.place, thing), layout, twist, ring, bull: (ring * BULL) / RING, body: bodyOf(twist), u: 0, x: start, vx: 0, goal: start, slow: 0, shove: 0, hop: -1, chain: 0, smashed: 0, best: 0, next: 0, gone: new Uint8Array(layout.items.length), landing: 0, miss: 9, over: false, news: [] };
}
const clamp = (v: number) => Math.max(-HALF, Math.min(HALF, v));
/** `by` in world units, straight from the finger. */
export function steer(f: Fall, by: number) { if (!f.over) f.goal = clamp(f.goal + (f.twist === 'mirror' ? -by : by)); }
export const windOn = (f: Fall) => (f.thing.windproof || f.hop >= 0 ? 0 : windAt(f.layout, f.u));
export const mostOf = (f: Fall) => (f.twist === 'double' ? 14 : MOST);

/** The Moon starts almost weightless and ends in a dive; everywhere else time runs evenly. */
const rate = (place: number, u: number) => (PLACES[place].rule === 'space' ? (u < 0.3 ? 0.62 : 1.357) : 1);
/** How deep the thing is at `u`, from 0 to 1: it leaves the shelf slowly and speeds up. */
export const depthAt = (u: number) => (u * (0.62 + 0.38 * u)) - 0.1 * u * (1 - u) * (1 - u);

export function stepFall(f: Fall) {
  if (f.over) return;
  const dt = STEP, wind = windOn(f);
  if (wind) f.goal = clamp(f.goal + wind * dt);
  if (f.shove) { f.goal = clamp(f.goal + f.shove * dt); f.shove *= Math.exp(-dt * 9); if (Math.abs(f.shove) < 0.05) f.shove = 0; }
  const was = f.x;
  if (f.twist === 'ice') { f.vx += ((f.goal - f.x) * 70 - f.vx * 6.5) * dt; f.x = clamp(f.x + f.vx * dt); }
  else { f.x += (f.goal - f.x) * (1 - Math.exp(-dt / f.thing.lag)); f.vx = (f.x - was) / dt; }
  if (f.hop >= 0) { if ((f.hop += dt) >= HOP) land(f); return; }
  f.slow = Math.max(0, f.slow - dt);
  f.u += (dt / f.layout.seconds) * rate(f.layout.place, f.u) * (f.slow > 0 ? 0.45 : 1);
  const items = f.layout.items;
  while (f.next < items.length && items[f.next].u <= f.u) { meet(f, f.next, items[f.next]); f.next++; }
  if (f.u < 1) return;
  f.u = 1;
  if (f.thing.bouncy) { f.hop = 0; f.miss = Math.abs(f.x - f.layout.target); f.news.push({ is: 'hop', i: 0, chain: f.chain }); } else land(f);
}
function meet(f: Fall, i: number, it: Item) {
  if (f.gone[i] || Math.abs(f.x - it.x) > it.half + f.body) return;
  if (it.is === 'smash') { smash(f, i); return; }
  f.gone[i] = 1;
  if (!f.thing.tough) {
    f.chain = Math.max(0, f.chain - 1);
    const rule = PLACES[f.layout.place].rule;
    f.slow = rule === 'laundry' ? 0.55 : 0.16;
    if (rule === 'clouds' || rule === 'drawers') f.shove = (f.x < it.x ? -1 : 1) * (rule === 'clouds' ? 11 : 6);
  }
  f.news.push({ is: 'soft', i, chain: f.chain });
}
function smash(f: Fall, i: number) {
  f.gone[i] = 1; f.smashed++;
  f.chain = Math.min(mostOf(f), f.chain + 1); f.best = Math.max(f.best, f.chain);
  f.news.push({ is: 'smash', i, chain: f.chain });
  if (!f.thing.bursts || f.smashed !== 5) return;
  f.news.push({ is: 'burst', i, chain: f.chain });
  // The crate takes the next two with it, wherever they are.
  let more = 2;
  for (let k = i + 1; k < f.layout.items.length && more; k++) if (f.layout.items[k].is === 'smash' && !f.gone[k]) { smash(f, k); more--; }
}
function land(f: Fall) {
  f.over = true;
  f.miss = Math.abs(f.x - f.layout.target);
  f.landing = f.miss <= f.bull ? 2 : f.miss <= f.ring ? 1 : 0;
  f.news.push({ is: 'land', i: f.landing, chain: f.chain });
}
export type Knock = { flick: boolean; chain: number; smashed: number; landing: Landing };
export const isPerfect = (k: Knock) => k.flick && k.landing === 2;

/** A stand-in for a player: goes for the next thing on the line, a little off and a little late. */
export function playFall(f: Fall, rand: () => number, off: number, speed = 7) {
  let aim = 0, seen = -1, err = 0;
  const bell = () => (rand() + rand() + rand() - 1.5) * 1.15;
  for (let guard = 0; !f.over && guard < 5000; guard++) {
    let i = f.next;
    while (i < f.layout.items.length && f.layout.items[i].is !== 'smash') i++;
    if (i !== seen) { seen = i; err = bell() * off; }
    aim = (i < f.layout.items.length ? f.layout.items[i].x : f.layout.target) + err;
    const d = aim - f.goal, most = speed * STEP;
    steer(f, (f.twist === 'mirror' ? -1 : 1) * Math.max(-most, Math.min(most, d)));
    stepFall(f); f.news.length = 0;
  }
  return f;
}
