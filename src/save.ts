import { LAST, PLACES } from './data.ts';
import { visit, type Score, type Streak } from './daily.ts';
import { LIVES, coinsFor, costOf, noLevels, placeCost, roundPay, UPS, type Levels, type Setup, type Up } from './economy.ts';
import type { Knock } from './fall.ts';
import { LOOKS, type Look } from './looks.ts';
import { firstTasks, progress, wantOf, SLOTS, type Open, type Slot } from './tasks.ts';
import { TWISTS, type Twist } from './twists.ts';

export type Save = {
  v: 1; coins: number; /** Coins that were paid for and not spent yet; a new life must not take them. */ bought: number; tried: string[]; paid: string[]; starter: boolean; place: number; places: number; levels: Levels; life: number; twist: Twist | null;
  /** One number per thing: 1 smashed, 2 landed clean, 4 perfect. */
  stickers: number[];
  rounds: number; knocks: number; dry: number; best: number; bill: number; mooned: boolean;
  looks: Look[]; look: Look; bell: boolean;
  streak: Streak; daily: { day: number; score: Score }; tasks: Open[]; nudge: 'new' | 'on' | 'off';
  /** Lifetime counters for the badges. */
  totals: { smashed: number; flicks: number; bulls: number; both: number }; badges: Record<string, number>;
};
export const THINGS = PLACES.length * 3;
export const SMASHED = 1, CLEAN = 2, PERFECT = 4;
export const newSave = (): Save => ({
  v: 1, coins: 0, bought: 0, tried: [], paid: [], starter: false, place: 0, places: 1, levels: noLevels(), life: 1, twist: null, stickers: Array(THINGS).fill(0),
  rounds: 0, knocks: 0, dry: 0, best: 0, bill: 0, mooned: false, looks: ['tux'], look: 'tux', bell: false,
  streak: { days: 0, last: 0 }, daily: { day: -1, score: { flick: 0, smashed: 0, landing: 0 } }, tasks: firstTasks(), nudge: 'new',
  totals: { smashed: 0, flicks: 0, bulls: 0, both: 0 }, badges: {},
});
export const setupOf = (s: Save): Setup => ({ levels: s.levels, life: s.life, twist: s.twist });
export const starsOf = (n: number) => (n & 1) + ((n >> 1) & 1) + ((n >> 2) & 1);
/** Extra room after two rounds without a clean landing. */
export const helpOf = (s: Save) => (s.dry >= 2 ? 0.2 : 0);

export type Paid = { save: Save; coins: number; first: boolean; tasks: { slot: Slot; task: Open; pay: number }[] };
export const taskPay = (s: Save) => Math.max(20, Math.round(roundPay(s.places - 1, setupOf(s)) * 1.5));
/** Settles one knock at once, so closing the app in the middle of a round loses nothing already earned. */
export function bank(s: Save, thing: number, k: Knock, bill: number): Paid {
  const at = s.place * 3 + thing, first = !(s.stickers[at] & SMASHED);
  const coins = coinsFor(PLACES[s.place].things[thing], k, setupOf(s), first);
  const stickers = s.stickers.map((v, i) => (i === at ? v | SMASHED | (k.landing ? CLEAN : 0) | (k.flick && k.landing === 2 ? PERFECT : 0) : v));
  const p = progress(s.tasks, k, s.place, s.places - 1), pay = taskPay(s);
  const was = s.totals, bull = k.landing === 2, totals = { smashed: was.smashed + k.smashed, flicks: was.flicks + (k.flick ? 1 : 0), bulls: was.bulls + (bull ? 1 : 0), both: was.both + (k.flick && bull ? 1 : 0) };
  const next: Save = { ...s, stickers, totals, tasks: p.open, coins: s.coins + coins + pay * p.done.length, knocks: s.knocks + 1, bill: s.bill + bill, mooned: s.mooned || (s.place === LAST && thing === 2) };
  return { save: next, coins, first, tasks: p.done.map((d) => ({ ...d, pay })) };
}
/** Earned coins go first. */
const spend = (s: Save, cost: number) => ({ coins: s.coins - cost, bought: Math.min(s.bought, s.coins - cost) });
export const addBought = (s: Save, n: number): Save => ({ ...s, coins: s.coins + n, bought: s.bought + n });
export const endRound = (s: Save, clean: boolean, coins: number): Save => ({ ...s, rounds: s.rounds + 1, dry: clean ? 0 : s.dry + 1, best: Math.max(s.best, coins) });
export function buyUp(s: Save, id: Up): Save | null {
  const cost = costOf(id, s.levels[id], s.life);
  return cost === null || s.coins < cost ? null : { ...s, ...spend(s, cost), levels: { ...s.levels, [id]: s.levels[id] + 1 } };
}
export function buyPlace(s: Save): Save | null {
  if (s.places > LAST) return null;
  const cost = placeCost(s.places, s.life);
  return s.coins < cost ? null : { ...s, ...spend(s, cost), places: s.places + 1, place: s.places };
}
export const canRebirth = (s: Save) => s.mooned && s.places > LAST && s.life < LIVES;
/** A new life starts poor, but it keeps everything collected. */
export const rebirth = (s: Save, twist: Twist): Save => ({ ...s, life: s.life + 1, twist, coins: s.bought, places: 1, place: 0, levels: noLevels(), mooned: false, dry: 0, tasks: s.tasks.map((t) => ({ ...t, place: 0, at: t.place ? 0 : t.at })) });
export const dailyDone = (s: Save, day: number, score: Score, coins: number): Save => ({ ...s, coins: s.coins + coins, daily: { day, score }, streak: visit(s.streak, day) });
export const giveLook = (s: Save, id: Look): Save => ({ ...s, looks: s.looks.includes(id) ? s.looks : [...s.looks, id], look: id });
export function buyLook(s: Save, id: Look): Save | null {
  const p = LOOKS.find((l) => l.id === id)?.price;
  return !p || !('coins' in p) || s.looks.includes(id) || s.coins < p.coins ? null : giveLook({ ...s, ...spend(s, p.coins) }, id);
}

/** Anything odd in the stored text falls back to a fresh value instead of breaking the start. */
export function readSave(text: string | null): Save {
  const s = newSave();
  try {
    const v = JSON.parse(text ?? 'null');
    if (!v || typeof v !== 'object') return s;
    const whole = (n: unknown, least = 0, most = Number.MAX_SAFE_INTEGER): n is number => Number.isInteger(n) && (n as number) >= least && (n as number) <= most;
    const num = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n) && n >= 0;
    if (num(v.coins)) s.coins = Math.floor(v.coins);
    if (num(v.bought)) s.bought = Math.min(s.coins, Math.floor(v.bought));
    for (const k of ['tried', 'paid'] as const) if (Array.isArray(v[k])) s[k] = v[k].filter((x: unknown) => typeof x === 'string');
    s.starter = v.starter === true;
    if (whole(v.life, 1, LIVES)) s.life = v.life;
    if (whole(v.places, 1, PLACES.length)) s.places = v.places;
    s.place = whole(v.place, 0, s.places - 1) ? v.place : s.places - 1;
    for (const u of UPS) if (whole(v.levels?.[u.id], 0, Math.min(u.top, 500))) s.levels[u.id] = v.levels[u.id];
    if (TWISTS.some((t) => t.id === v.twist)) s.twist = v.twist;
    if (Array.isArray(v.stickers)) s.stickers = s.stickers.map((_, i) => (whole(v.stickers[i], 0, 7) ? v.stickers[i] : 0));
    for (const k of ['rounds', 'knocks', 'dry'] as const) if (whole(v[k])) s[k] = v[k];
    for (const k of ['best', 'bill'] as const) if (num(v[k])) s[k] = v[k];
    s.mooned = v.mooned === true; s.bell = v.bell === true;
    if (Array.isArray(v.looks)) s.looks = LOOKS.map((l) => l.id).filter((id) => id === 'tux' || v.looks.includes(id));
    if (s.looks.includes(v.look)) s.look = v.look;
    if (whole(v.streak?.days) && Number.isInteger(v.streak?.last)) s.streak = { days: v.streak.days, last: v.streak.last };
    const d = v.daily?.score;
    if (whole(v.daily?.day) && whole(d?.flick, 0, 200) && whole(d?.smashed, 0, 8) && whole(d?.landing, 0, 400)) s.daily = { day: v.daily.day, score: { flick: d.flick, smashed: d.smashed, landing: d.landing } };
    if (Array.isArray(v.tasks)) s.tasks = s.tasks.map((t, i) => { const o = v.tasks[i]; return whole(o?.k) && whole(o.at) && o.at < wantOf(SLOTS[i], o.k) && whole(o.place, 0, s.places - 1) ? { k: o.k, at: o.at, place: o.place } : t; });
    for (const k of ['smashed', 'flicks', 'bulls', 'both'] as const) if (whole(v.totals?.[k])) s.totals[k] = v.totals[k];
    for (const [k, n] of Object.entries(v.badges ?? {})) if (whole(n)) s.badges[k] = Math.min(n, 3);
    if (v.nudge === 'on' || v.nudge === 'off') s.nudge = v.nudge;
  } catch { return newSave(); }
  return s;
}
