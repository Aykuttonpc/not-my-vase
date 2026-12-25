/** Long goals over all nine lives. Pay follows the task pay, so a late badge is still worth taking. */
import { claim, closest, stepOf, waiting, type Badge } from './climb.ts';
import { LIVES } from './economy.ts';
import { starsOf, taskPay, THINGS, type Save } from './save.ts';

export const BADGES: Badge<Save>[] = [
  { id: 'knocks', name: 'Gravity Tester', what: (n) => `Knock off ${n} things`, at: [15, 150, 1000], of: (s) => s.knocks },
  { id: 'smashed', name: 'Bull in a Shop', what: (n) => `Smash ${n} extra things`, at: [30, 400, 2500], of: (s) => s.totals.smashed },
  { id: 'flicks', name: 'Perfect Paw', what: (n) => `Time ${n} perfect flicks`, at: [5, 60, 300], of: (s) => s.totals.flicks },
  { id: 'bulls', name: 'Bullseye', what: (n) => `Hit ${n} bullseyes`, at: [5, 60, 300], of: (s) => s.totals.bulls },
  { id: 'both', name: 'Smooth Criminal', what: (n) => `${n} flick + bullseye drops`, at: [2, 25, 150], of: (s) => s.totals.both },
  { id: 'stickers', name: 'Evidence Album', what: (n) => `Earn ${n} sticker stars`, at: [6, THINGS, THINGS * 3], of: (s) => s.stickers.reduce((a, n) => a + starsOf(n), 0) },
  { id: 'lives', name: 'Nine Lives', what: (n) => (n === 1 ? 'Start a new life' : `Start ${n} new lives`), at: [1, 3, LIVES - 1], of: (s) => s.life - 1 },
  { id: 'days', name: 'House Cat', what: (n) => `${n} Daily Drops in a row`, at: [3, 7, 30], of: (s) => s.streak.days },
];
export const badgePay = (tier: number, task: number) => task * [2, 5, 12][tier];
export type Row = { id: string; name: string; text: string; have: number; need: number; part: number; ready: boolean; all: boolean; tier: number; pay: number };
const rowOf = (s: Save, b: Badge<Save>): Row => {
  const n = stepOf(s, b);
  return { id: b.id, name: b.name, text: b.what(n.need), have: n.have, need: n.need, part: n.part, ready: n.ready, all: n.all, tier: n.tier, pay: n.all ? 0 : badgePay(n.tier, taskPay(s)) };
};
export const rowsOf = (s: Save) => BADGES.map((b) => rowOf(s, b));
export const readyIn = (s: Save) => waiting(s, BADGES);
/** A badge that can be taken comes first, then the one with the least left to do. */
export function nearOf(s: Save): Row | null {
  const b = BADGES.find((x) => stepOf(s, x).ready) ?? closest(s, BADGES)?.badge;
  return b ? rowOf(s, b) : null;
}
export function takeBadge(s: Save, id: string): { save: Save; row: Row } | null {
  const b = BADGES.find((x) => x.id === id);
  if (!b) return null;
  const row = rowOf(s, b), got = claim(s, b);
  return got === s ? null : { save: { ...got, coins: got.coins + row.pay }, row };
}
