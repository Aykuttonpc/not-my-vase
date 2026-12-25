import { PLACES } from './data.ts';
import type { Knock } from './fall.ts';

export type Slot = 'easy' | 'skill' | 'place';
export const SLOTS: Slot[] = ['easy', 'skill', 'place'];
/** `k` counts through the slot's list. A place task remembers its place, so it never moves under the player. */
export type Open = { k: number; at: number; place: number };
type Rule = { n: number; text: (n: number, place: string) => string; add: (k: Knock) => number };
export const TASKS: Record<Slot, Rule[]> = {
  easy: [
    { n: 9, text: (n) => `Knock ${n} things off`, add: () => 1 },
    { n: 70, text: (n) => `Smash ${n} breakables`, add: (k) => k.smashed },
    { n: 6, text: (n) => `Land ${n} things on target`, add: (k) => (k.landing ? 1 : 0) },
    { n: 15, text: (n) => `Knock ${n} things off`, add: () => 1 },
    { n: 110, text: (n) => `Smash ${n} breakables`, add: (k) => k.smashed },
  ],
  skill: [
    { n: 5, text: (n) => `Do ${n} perfect flicks`, add: (k) => (k.flick ? 1 : 0) },
    { n: 5, text: (n) => `Hit ${n} bullseyes`, add: (k) => (k.landing === 2 ? 1 : 0) },
    { n: 4, text: (n) => `Smash 10 in one fall, ${n} times`, add: (k) => (k.smashed >= 10 ? 1 : 0) },
    { n: 8, text: (n) => `Do ${n} perfect flicks`, add: (k) => (k.flick ? 1 : 0) },
    { n: 2, text: (n) => `Perfect flick + bullseye, ${n} times`, add: (k) => (k.flick && k.landing === 2 ? 1 : 0) },
    { n: 10, text: (n) => `Land ${n} things on target`, add: (k) => (k.landing ? 1 : 0) },
  ],
  place: [
    { n: 8, text: (n, p) => `${p}: land ${n} on target`, add: (k) => (k.landing ? 1 : 0) },
    { n: 100, text: (n, p) => `${p}: smash ${n} breakables`, add: (k) => k.smashed },
    { n: 6, text: (n, p) => `${p}: do ${n} perfect flicks`, add: (k) => (k.flick ? 1 : 0) },
    { n: 5, text: (n, p) => `${p}: hit ${n} bullseyes`, add: (k) => (k.landing === 2 ? 1 : 0) },
  ],
};
export const ruleOf = (slot: Slot, k: number) => TASKS[slot][k % TASKS[slot].length];
export const wantOf = (slot: Slot, k: number) => ruleOf(slot, k).n;
export const sayOf = (slot: Slot, o: Open) => ruleOf(slot, o.k).text(wantOf(slot, o.k), PLACES[o.place].name);
export const firstTasks = (): Open[] => SLOTS.map(() => ({ k: 0, at: 0, place: 0 }));

/** Counts one knock. `newest` is where the next place task will play. */
export function progress(open: Open[], k: Knock, place: number, newest: number): { open: Open[]; done: { slot: Slot; task: Open }[] } {
  const done: { slot: Slot; task: Open }[] = [];
  const now = open.map((o, i) => {
    const slot = SLOTS[i];
    if (slot === 'place' && o.place !== place) return o;
    const at = Math.min(wantOf(slot, o.k), o.at + ruleOf(slot, o.k).add(k));
    if (at < wantOf(slot, o.k)) return { ...o, at };
    done.push({ slot, task: { ...o, at } });
    return { k: o.k + 1, at: 0, place: newest };
  });
  return { open: now, done };
}
