import { LOOKS, PACK, type Look } from './looks.ts';
import type { Save } from './save.ts';

export const SITE = 'https://aykuttonpc.github.io/not-my-vase/';
export const skuOf = (id: Look) => `look_${id}`;
const GOODS: Record<string, Look> = Object.fromEntries(LOOKS.filter((l) => l.price && 'usd' in l.price).map((l) => [skuOf(l.id), l.id]));
export const SKUS = [...Object.keys(GOODS), PACK.sku];
export const lookFor = (sku: string): Look | null => GOODS[sku] ?? (sku === PACK.sku ? 'king' : null);

/** The store can report one payment many times, so a second time returns the same save. What is worn never changes here. */
export function grant(s: Save, sku: string): Save {
  const pack = sku === PACK.sku, id = GOODS[sku];
  if (pack ? s.bell && LOOKS.every((l) => s.looks.includes(l.id)) : !id || s.looks.includes(id)) return s;
  return { ...s, bell: s.bell || pack, looks: LOOKS.map((l) => l.id).filter((x) => pack || x === id || s.looks.includes(x)) };
}
