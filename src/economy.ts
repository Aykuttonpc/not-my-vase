import { LAST, PLACES, type Thing } from './data.ts';
import { extraOf, type Twist } from './twists.ts';
import { BAG, COIN, GOLD } from './events.ts';
import type { Knock } from './fall.ts';

export type Up = 'paw' | 'shine' | 'claws' | 'tail';
export type Levels = Record<Up, number>;
export const UPS: { id: Up; name: string; what: (l: number) => string; first: number; grow: number; top: number; color: string }[] = [
  { id: 'paw', name: 'Paw', what: (l) => `Every knock pays +${l * 5}%`, first: 25, grow: 1.22, top: Infinity, color: '#FF4F3A' },
  { id: 'shine', name: 'Shine', what: (l) => `Things are worth +${l * 5}%`, first: 60, grow: 1.25, top: Infinity, color: '#FFB000' },
  { id: 'claws', name: 'Claws', what: (l) => `Each smash adds ${8 + l * 0.5}%`, first: 100, grow: 1.6, top: 15, color: '#12B886' },
  { id: 'tail', name: 'Tail', what: (l) => `Target is ${l * 3}% bigger`, first: 120, grow: 1.8, top: 10, color: '#2B4BFF' },
];
export const noLevels = (): Levels => ({ paw: 0, shine: 0, claws: 0, tail: 0 });
export const LIVES = 9;
export const priceUp = (life: number) => 1.8 ** (life - 1);
export const incomeUp = (life: number) => 2 ** (life - 1);
export const upOf = (id: Up) => UPS.find((u) => u.id === id)!;
/** null once the upgrade is at its top. */
export const costOf = (id: Up, level: number, life: number) => { const u = upOf(id); return level >= u.top ? null : Math.ceil(u.first * u.grow ** level * priceUp(life)); };
export const placeCost = (place: number, life: number) => Math.ceil(PLACES[place].price * priceUp(life));

export const chainOf = (l: Levels) => 0.08 + 0.005 * l.claws;
export const LANDS = [1, 1.5, 2] as const;
/** Every sharp turn made clean adds this much. */
export const TURN = 0.1;
export type Setup = { levels: Levels; life: number; twist: Twist | null };
export const gainOf = (s: Setup) => (1 + 0.05 * s.levels.paw) * (1 + 0.05 * s.levels.shine) * incomeUp(s.life) * extraOf(s.twist);
export function coinsFor(t: Thing, k: Knock, s: Setup, first: boolean) {
  const land = s.twist === 'tiny' && k.landing ? LANDS[k.landing] * 2 : LANDS[k.landing];
  const smashes = k.chain * chainOf(s.levels) * (k.prize === 'chain' ? 2 : 1), extra = 1 + TURN * (k.turns ?? 0) + GOLD * (k.gold ?? 0) + COIN * (k.coins ?? 0), prize = k.prize === 'x3' ? 3 : k.prize === 'x2' ? 2 : 1;
  return Math.round(t.base * (first ? 2 : 1) * gainOf(s) * ((k.flick ? 1.5 : 1) * (1 + smashes) * extra * land * prize + (k.prize === 'bag' ? BAG : 0)));
}
/** What an ordinary round pays; tasks and the daily are measured in it. */
export const roundPay = (place: number, s: Setup) => PLACES[place].things.reduce((n, t) => n + t.base, 0) * gainOf(s) * 1.2 * (1 + PLACES[place].smashes * 0.65 * chainOf(s.levels)) * 1.4;

/** The damage bill is a joke, not money: it only has to look right for the thing and the mess. */
export const billFor = (place: number, t: Thing, k: Knock) => Math.round((t.value + 7 + k.smashed * PLACES[place].breakable) * [1, 1.6, 2.4][k.landing] + k.smashed * 3 + 0.4);

export type Offer = { is: 'place'; place: number; cost: number } | { is: 'up'; up: Up; cost: number };
export function offers(places: number, s: Setup): Offer[] {
  const list: Offer[] = UPS.flatMap((u) => { const cost = costOf(u.id, s.levels[u.id], s.life); return cost === null ? [] : [{ is: 'up' as const, up: u.id, cost }]; });
  if (places <= LAST) list.push({ is: 'place', place: places, cost: placeCost(places, s.life) });
  return list;
}
/** The next place comes first once most of it is saved up; otherwise whatever is closest. */
export function nearest(coins: number, places: number, s: Setup): Offer {
  const list = offers(places, s), place = list.find((o) => o.is === 'place');
  if (place && (coins >= place.cost || (places > 1 && coins >= place.cost * 0.7))) return place;
  const can = list.filter((o) => coins >= o.cost).sort((a, b) => b.cost - a.cost);
  return can[0] ?? list.sort((a, b) => a.cost - b.cost)[0];
}
