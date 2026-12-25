import { LOOKS, PACK, type Look } from './looks.ts';
import { PLACES } from './data.ts';
import { once } from './deal.ts';
import { roundPay } from './economy.ts';
import { addBought, setupOf, type Save } from './save.ts';

export const SITE = 'https://aykuttonpc.github.io/not-my-vase/';
export const skuOf = (id: Look) => `look_${id}`;
const GOODS: Record<string, Look> = Object.fromEntries(LOOKS.filter((l) => l.price && 'usd' in l.price).map((l) => [skuOf(l.id), l.id]));
export type CoinPack = { sku: string; name: string; rounds: number; usd: string };
/** Sold in rounds of pay, so a pack is worth the same on the first shelf and on the Moon. */
export const COINS: CoinPack[] = [
  { sku: 'vase_coin_jar', name: 'Coin Jar', rounds: 20, usd: '$1.99' },
  { sku: 'vase_coin_vault', name: 'Coin Vault', rounds: 65, usd: '$4.99' },
];
export const STARTER = { sku: 'vase_starter', name: 'Starter Pack', usd: '$2.99', look: 'chef' as Look, rounds: 20 };
export const AGAIN = COINS.map((c) => c.sku);
export const SKUS = [...Object.keys(GOODS), PACK.sku, STARTER.sku, ...AGAIN];
export const coinsIn = (s: Save, rounds: number) => { const n = roundPay(Math.min(s.places, PLACES.length) - 1, setupOf(s)) * rounds, step = 10 ** Math.max(1, Math.floor(Math.log10(n)) - 1); return Math.ceil(n / step) * step; };
/** The bundle is only worth its price to somebody without the hat. */
export const sellsStarter = (s: Save) => !s.starter && !s.looks.includes(STARTER.look);
/** Paid looks that can be worn for one free round, best first. */
const TRY: Look[] = ['cowboy', 'wizard', 'star', 'king', 'chef'];
export const untried = (s: Save) => TRY.filter((id) => !s.tried.includes(id) && !s.looks.includes(id));
export const lookFor = (sku: string): Look | null => GOODS[sku] ?? (sku === PACK.sku ? 'king' : sku === STARTER.sku ? STARTER.look : null);

/** The store can report one payment many times, so a second time returns the same save. What is worn never changes here. */
export function grant(s: Save, sku: string, id = ''): Save {
  const coins = COINS.find((c) => c.sku === sku);
  if (coins) return once(s, id, (was) => addBought(was, coinsIn(was, coins.rounds)));
  if (sku === STARTER.sku) return s.starter ? s : { ...addBought(s, coinsIn(s, STARTER.rounds)), starter: true, looks: LOOKS.map((l) => l.id).filter((x) => x === STARTER.look || s.looks.includes(x)) };
  const pack = sku === PACK.sku, look = GOODS[sku];
  if (pack ? s.bell && LOOKS.every((l) => s.looks.includes(l.id)) : !look || s.looks.includes(look)) return s;
  return { ...s, bell: s.bell || pack, looks: LOOKS.map((l) => l.id).filter((x) => pack || x === look || s.looks.includes(x)) };
}
