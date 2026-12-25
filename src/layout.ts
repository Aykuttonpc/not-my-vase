import { PLACES, seeded } from './data.ts';
import { PRIZES, prizePair, type Event, type Prize } from './events.ts';
import type { Twist } from './twists.ts';

/** Half the width the falling thing can use. */
export const HALF = 2.6;
export const BODY = 0.56, GIANT = 0.82, PIECE = 0.42;
export const RING = 1.1, BULL = 0.44;
/** `u` is the part of the fall that is over when the thing gets there. */
export type Item = { is: 'smash' | 'soft' | 'coin'; u: number; x: number; half: number; look: number; gold?: boolean };
/** A place to land. `size` is relative to the usual target; `sway` moves it from side to side. */
export type Goal = { x: number; size: number; prize: Prize | null; sway: number };
export type Gust = { from: number; to: number; push: number };
/** A barrier with one hole, at `x`. Whoever passes within `free` of it gets through clean; `sharp` ones come right after a hole on the other side. */
export type Wall = { u: number; x: number; free: number; sharp: boolean };
export type Layout = { place: number; items: Item[]; walls: Wall[]; veils: { u: number; x: number }[]; gusts: Gust[]; event: Event | null; goals: Goal[]; target: number; count: number; line: { u: number; x: number }[]; seconds: number };

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const FIRST = 0.16, END = 0.92;

export const bodyOf = (t: Twist | null) => (t === 'giant' ? GIANT : BODY);
export const secondsOf = (place: number, t: Twist | null, floats = false) => PLACES[place].seconds * (t === 'lowgrav' ? 1.35 : 1) * (floats ? 1.1 : 1);

/** Sharp turns in a place, in groups: a 2 is a zigzag, from a hole on one side straight to the other and back. */
const GROUPS = [[1, 1], [1, 1], [1, 2], [2, 1], [1, 1, 2], [2, 1, 1], [2, 1, 2], [2, 3, 1]];
/** Spreads the groups over the steps. Each needs a hole to start from and an easy step before the next one. */
function turnsFor(place: number, n: number, rand: () => number) {
  const left = [...GROUPS[place]], sharp = new Set<number>(), first = place ? 1 : 2;
  let spare = n - 1 - first - left.reduce((sum, g) => sum + g + 2, -1), at = first;
  while (left.length) {
    const g = left.splice(Math.floor(rand() * left.length), 1)[0], gap = Math.floor(rand() * (spare / (left.length + 1) + 1));
    spare -= gap; at += gap + 1;
    for (let k = 0; k < g; k++) sharp.add(at++);
    at++;
  }
  return sharp;
}

/** Lays the good line first and puts everything else around it, so there is always a way through. */
export function makeLayout(place: number, seed: number, twist: Twist | null = null, floats = false, lag = 0.05, event: Event | null = null): Layout {
  const p = PLACES[place], rand = seeded(seed), base = secondsOf(place, twist, floats), body = bodyOf(twist);
  const n = twist === 'double' ? Math.round(p.smashes * 1.75) : p.smashes, step = ((END - FIRST) * base) / (n - 1), tail = (1 - END) * base;
  const pair = event === 'goals' ? prizePair(rand) : null, to = rand() < 0.5 ? -1 : 1, target = to * (pair ? 1.3 + rand() * 0.4 : (0.5 + rand() * 1.4) * (event === 'moving' ? 0.7 : 1)), sharp = turnsFor(place, n, rand);
  const goals: Goal[] = pair ? [{ x: target, size: PRIZES[pair[0]].size, prize: pair[0], sway: 0 }, { x: -to * (1.4 + rand() * 0.3), size: PRIZES[pair[1]].size, prize: pair[1], sway: 0 }] : [{ x: target, size: 1, prize: event === 'moving' ? 'x2' : null, sway: event === 'moving' ? 0.95 : 0 }];
  // The Moon's dive runs faster than its clock, and a lazy thing needs longer to come around.
  const hard = (0.6 - 0.016 * place + lag * 1.3) * (p.rule === 'space' ? 1.22 : 1) * (twist === 'lowgrav' ? 1.35 : 1), isWall = (i: number) => sharp.has(i) || sharp.has(i + 1);
  const path = [{ t: 0, x: 0 }], gates: number[] = [];
  let side = rand() < 0.5 ? -1 : 1, x = 0, wall = 1.45 + rand() * 0.75;
  for (let i = 0; i < n; i++) {
    const from = x, most = p.weave * (i ? step : FIRST * base), far = 1.8 + rand() * 0.35, wide = 0.72 + rand() * 0.28;
    let time = i ? step : FIRST * base;
    if (isWall(i)) {
      if (sharp.has(i)) { side = -side; time = Math.max(time, hard); x = side * far; }
      else { x = side * far; time = Math.max(time, Math.abs(x - from) / p.weave); }
      wall = 1.45; gates.push(i);
    } else {
      if (x * side >= wall) { side = -side; wall = 1.45 + rand() * 0.75; }
      // Long sweeps from side to side: whoever keeps the finger still misses most of it.
      x = i ? x + side * most * wide : side * Math.min(most * 0.85, 1.15 + rand() * 0.6);
      x = clamp(x, -HALF + 0.4, HALF - 0.4);
      // Never so far out that the target can't be reached any more, or that this step is too long.
      const room = p.weave * 0.9 * ((n - 1 - i) * step + tail);
      x = clamp(clamp(x, target - room, target + room), from - most, from + most);
    }
    path.push({ t: path[i].t + time, x });
  }
  const seconds = path[n].t + Math.max(tail, ...goals.map((g) => (Math.abs(g.x - x) + g.sway) / (p.weave * 0.9))), line = path.map((s) => ({ u: s.t / seconds, x: s.x }));
  const walls: Wall[] = gates.map((i) => ({ u: line[i + 1].u, x: line[i + 1].x, free: 0.94 - 0.02 * place, sharp: sharp.has(i) }));
  line.push({ u: 1, x: target });
  const items: Item[] = line.slice(1, -1).map((s, i) => ({ is: 'smash', u: s.u, x: s.x, half: PIECE, look: i % 3 }));
  if (event === 'golden') for (let k = 0; k < 3; k++) items[Math.min(n - 1, 1 + Math.floor(((k + rand()) * (n - 1)) / 3))].gold = true;
  if (place === 0) { const s = items.filter((_, i) => !isWall(i)).sort((a, b) => Math.abs(a.u - 0.6) - Math.abs(b.u - 0.6))[0]; s.look = 3; s.half = 0.85; }

  const on = (u: number) => lineAt(line, u), soft = (u: number, at: number, half: number, look = 0) => items.push({ is: 'soft', u, x: at, half, look });
  for (let i = 0; i < p.softs; i++) {
    const u = 0.2 + ((0.89 - 0.2) * (i + rand() * 0.5)) / p.softs, here = on(u), free = body + 0.34;
    // A sharp turn is enough to deal with on its own.
    if (walls.some((w, k) => u > (w.sharp ? walls[k - 1].u : w.u) - 0.25 / seconds && u < w.u + 0.25 / seconds)) { rand(); continue; }
    if (p.rule === 'drawers') {
      const s = here > 0 ? -1 : 1, inner = here + s * (free + rand() * 0.3), half = Math.max(0.5, (HALF + 1.5 - s * inner) / 2);
      soft(u, inner + s * half, half, s);
    } else if (p.rule === 'laundry') {
      // A whole line of washing with one hole in it.
      for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const at = here + s * (free + 0.62 + k * 1.22); if (Math.abs(at) < HALF + 0.9) soft(u, at, 0.55, k + i); }
    } else {
      const half = p.rule === 'clouds' ? 0.8 : 0.66, s = Math.abs(here) > 1 ? -Math.sign(here) : rand() < 0.5 ? -1 : 1;
      soft(u, here + s * (free + half + rand() * 0.7), half, i % 3);
    }
  }
  if (event === 'rain') for (let i = 1; i < n; i++) for (const q of n > 20 ? [0.5] : [0.36, 0.68]) { const u = line[i].u + (line[i + 1].u - line[i].u) * q; items.push({ is: 'coin', u, x: on(u), half: 0.25, look: 0 }); }
  items.sort((a, b) => a.u - b.u);
  const veils = p.rule === 'clouds' ? items.filter((s, i) => s.is === 'smash' && i % 3 === 1 && !walls.some((w) => Math.abs(w.u - s.u) < 0.33 / seconds)).map((s) => ({ u: s.u - 0.19 / seconds, x: s.x + (rand() - 0.5) * 0.4 })) : [];

  const gusts: Gust[] = [];
  if (p.rule === 'drift') { let s = rand() < 0.5 ? -1 : 1, from = 0.06; for (let i = 1; i <= 4; i++) { const to = i === 4 ? 0.97 : 0.06 + i * 0.23 + (rand() - 0.5) * 0.08; gusts.push({ from, to, push: s * 1.7 }); from = to; s = -s; } }
  else if (p.rule === 'gusts' || twist === 'storm') { let s = rand() < 0.5 ? -1 : 1; for (let i = 0; i < 5; i++) { gusts.push({ from: 0.16 + i * 0.16, to: 0.26 + i * 0.16, push: s * (1.5 + rand() * 0.7) }); if (rand() < 0.7) s = -s; } }
  return { place, items, walls, veils, gusts, event, goals, target, count: n, line, seconds };
}
export const goalAt = (l: Layout, i: number, time: number) => l.goals[i].x + l.goals[i].sway * Math.sin(time * 1.6);
export function lineAt(line: { u: number; x: number }[], u: number) {
  for (let i = 1; i < line.length; i++) if (u <= line[i].u) { const a = line[i - 1], b = line[i]; return a.x + ((b.x - a.x) * (u - a.u)) / (b.u - a.u); }
  return line[line.length - 1].x;
}
export const windAt = (l: Layout, u: number) => { for (const g of l.gusts) if (u >= g.from && u < g.to) return g.push; return 0; };
