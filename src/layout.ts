import { PLACES, seeded } from './data.ts';
import type { Twist } from './twists.ts';

/** Half the width the falling thing can use. */
export const HALF = 2.6;
export const BODY = 0.56, GIANT = 0.82, PIECE = 0.42;
export const RING = 1.1, BULL = 0.44;
/** `u` is the part of the fall that is over when the thing gets there. */
export type Item = { is: 'smash' | 'soft'; u: number; x: number; half: number; look: number };
export type Gust = { from: number; to: number; push: number };
export type Layout = { place: number; items: Item[]; veils: { u: number; x: number }[]; gusts: Gust[]; target: number; line: { u: number; x: number }[]; seconds: number };

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const FIRST = 0.27, END = 0.88;

export const bodyOf = (t: Twist | null) => (t === 'giant' ? GIANT : BODY);
export const secondsOf = (place: number, t: Twist | null, floats = false) => PLACES[place].seconds * (t === 'lowgrav' ? 1.35 : 1) * (floats ? 1.1 : 1);

/** Lays the good line first and puts everything else around it, so there is always a way through. */
export function makeLayout(place: number, seed: number, twist: Twist | null = null, floats = false): Layout {
  const p = PLACES[place], rand = seeded(seed), seconds = secondsOf(place, twist, floats), body = bodyOf(twist);
  const n = twist === 'double' ? 14 : 8, reach = p.weave * seconds;
  const target = (rand() < 0.5 ? -1 : 1) * (0.5 + rand() * 1.4);
  const line: { u: number; x: number }[] = [{ u: 0, x: 0 }];
  let side = rand() < 0.5 ? -1 : 1, x = 0, wall = 1.45 + rand() * 0.75;
  for (let i = 0; i < n; i++) {
    const u = FIRST + ((END - FIRST) * i) / (n - 1), gap = u - line[line.length - 1].u, room = reach * 0.9 * (1 - u), most = reach * gap;
    if (x * side >= wall) { side = -side; wall = 1.45 + rand() * 0.75; }
    const from = x;
    // Long sweeps from side to side: whoever keeps the finger still misses most of it.
    x = i ? x + side * most * (0.72 + rand() * 0.28) : side * Math.min(most * 0.85, 1.15 + rand() * 0.6);
    x = clamp(x, -HALF + 0.4, HALF - 0.4);
    // Never so far out that the target can't be reached any more, or that this step is too long.
    x = clamp(clamp(x, target - room, target + room), from - most, from + most);
    line.push({ u, x });
  }
  line.push({ u: 1, x: target });
  const items: Item[] = line.slice(1, -1).map((s, i) => ({ is: 'smash', u: s.u, x: s.x, half: PIECE, look: i % 3 }));
  if (place === 0) { const s = items[Math.floor(n / 2)]; s.look = 3; s.half = 0.85; }

  const on = (u: number) => lineAt(line, u), soft = (u: number, at: number, half: number, look = 0) => items.push({ is: 'soft', u, x: at, half, look });
  for (let i = 0; i < p.softs; i++) {
    const u = 0.31 + ((0.86 - 0.31) * (i + rand() * 0.5)) / p.softs, here = on(u), free = body + 0.34;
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
  items.sort((a, b) => a.u - b.u);
  const veils = p.rule === 'clouds' ? items.filter((s, i) => s.is === 'smash' && i % 3 === 1).map((s) => ({ u: s.u - 0.035, x: s.x + (rand() - 0.5) * 0.4 })) : [];

  const gusts: Gust[] = [];
  if (p.rule === 'drift') { const s = rand() < 0.5 ? -1 : 1, turn = 0.42 + rand() * 0.2; gusts.push({ from: 0.08, to: turn, push: s * 1.7 }, { from: turn, to: 0.97, push: -s * 1.7 }); }
  else if (p.rule === 'gusts' || twist === 'storm') { let s = rand() < 0.5 ? -1 : 1; for (let i = 0; i < 3; i++) { gusts.push({ from: 0.2 + i * 0.26, to: 0.35 + i * 0.26, push: s * (1.5 + rand() * 0.7) }); if (rand() < 0.7) s = -s; } }
  return { place, items, veils, gusts, target, line, seconds };
}
export function lineAt(line: { u: number; x: number }[], u: number) {
  for (let i = 1; i < line.length; i++) if (u <= line[i].u) { const a = line[i - 1], b = line[i]; return a.x + ((b.x - a.x) * (u - a.u)) / (b.u - a.u); }
  return line[line.length - 1].x;
}
export const windAt = (l: Layout, u: number) => { for (const g of l.gusts) if (u >= g.from && u < g.to) return g.push; return 0; };
