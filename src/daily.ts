import { PLACES, seeded, thingOf } from './data.ts';
import { makeLayout } from './layout.ts';
import type { Fall } from './fall.ts';
import type { Push } from './push.ts';

const DAY = 864e5, FIRST = Date.UTC(2026, 11, 22) / DAY;
/** The calendar day where the player is, as a number that grows by one every midnight. */
export const dayOf = (now: Date) => Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / DAY - FIRST;

const ALL = PLACES.flatMap((p, place) => p.things.map((_, thing) => ({ place, thing })));
/** Every 24 days each thing comes up once, in a new order each time. */
export function dropOf(day: number) {
  const round = Math.floor(day / ALL.length), rand = seeded(round * 977 + 31), list = [...ALL];
  for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
  const { place, thing } = list[((day % ALL.length) + ALL.length) % ALL.length];
  return { place, thing, layout: makeLayout(place, day * 131 + 17, null, thingOf(place, thing).floats, thingOf(place, thing).lag) };
}
export type Score = { flick: number; smashed: number; landing: number };
export const totalOf = (s: Score) => s.flick + s.smashed * 50 + s.landing;
export const scoreOf = (p: Push, f: Fall): Score => ({
  flick: Math.round(200 * (p.done === 'perfect' ? 1 - (0.25 * p.off) / Math.max(0.01, p.half / 0.62) : 0.7 * (1 - p.off))),
  // Eighths, so the longest fall and the shortest are worth the same.
  smashed: Math.floor((8 * f.smashed) / f.layout.count),
  landing: Math.round(400 * (f.landing === 2 ? 1 - 0.1 * (f.miss / f.bull) : f.landing === 1 ? 0.9 - 0.4 * ((f.miss - f.bull) / (f.ring - f.bull)) : Math.max(0, 0.45 * (1 - (f.miss - f.ring) / 2)))),
});
export type Medal = 'none' | 'bronze' | 'silver' | 'gold' | 'purrfect';
export const MEDALS: { id: Medal; from: number; name: string; emoji: string; rounds: number; color: string }[] = [
  { id: 'none', from: 0, name: 'Nice try', emoji: '🐾', rounds: 2, color: '#8FA3C7' },
  { id: 'bronze', from: 300, name: 'Bronze', emoji: '🥉', rounds: 2.5, color: '#E08B4A' },
  { id: 'silver', from: 550, name: 'Silver', emoji: '🥈', rounds: 3, color: '#A9BBD6' },
  { id: 'gold', from: 800, name: 'Gold', emoji: '🥇', rounds: 4, color: '#FFC21A' },
  { id: 'purrfect', from: 950, name: 'Purrfect', emoji: '😼', rounds: 5, color: '#FF4FA0' },
];
export const medalOf = (total: number) => [...MEDALS].reverse().find((m) => total >= m.from) ?? MEDALS[0];
export function shareText(day: number, s: Score) {
  const { place, thing } = dropOf(day), t = thingOf(place, thing), total = totalOf(s);
  return `Daily Drop #${day} ${t.emoji} ${t.name}\n🐾 ${s.flick}/200\n${'💥'.repeat(s.smashed)}${'▫️'.repeat(8 - s.smashed)}\n🎯 ${s.landing}/400\n${total} ${medalOf(total).emoji} Can your cat beat mine?`;
}

export type Streak = { days: number; last: number };
/** One missed day is free. After a longer break the count waits where it was: that day wakes it up, the next one adds to it. */
export function visit(s: Streak, day: number): Streak {
  if (!s.days) return { days: 1, last: day };
  const gap = day - s.last;
  if (gap <= 0) return s;
  return { days: gap <= 2 ? s.days + 1 : s.days, last: day };
}
export const isPaused = (s: Streak, day: number) => s.days > 0 && day - s.last > 2;
