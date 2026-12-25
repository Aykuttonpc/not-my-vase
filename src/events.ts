export type Event = 'goals' | 'moving' | 'golden' | 'rain';
export type Prize = 'x2' | 'x3' | 'chain' | 'bag';
export const EVENTS: Record<Event, { name: string; what: string; color: string }> = {
  goals: { name: 'Two targets', what: 'Pick your prize!', color: '#8B3DFF' },
  moving: { name: 'Runaway target', what: 'Catch it for x2!', color: '#FF3E9A' },
  golden: { name: 'Gold rush', what: 'Golden things pay +20% each', color: '#C77F00' },
  rain: { name: 'Coin trail', what: 'Grab every coin on the way', color: '#0A8C74' },
};
/** The better the prize, the smaller its target. */
export const PRIZES: Record<Prize, { name: string; color: string; size: number }> = {
  x2: { name: 'COINS x2', color: '#12B886', size: 0.82 },
  x3: { name: 'COINS x3', color: '#FF3E9A', size: 0.58 },
  chain: { name: 'SMASHES x2', color: '#2B6BFF', size: 0.72 },
  bag: { name: 'COIN BAG', color: '#FFA200', size: 0.95 },
};
export const GOLD = 0.2, COIN = 0.02, BAG = 8;

/** Nothing extra in the first round; the first surprise is always the two targets, then it is up to luck. */
export function eventFor(rand: () => number, knocks: number): Event | null {
  if (knocks < 4) return null;
  if (knocks === 4) return 'goals';
  if (rand() > 0.42) return null;
  const r = rand();
  return r < 0.46 ? 'goals' : r < 0.65 ? 'moving' : r < 0.83 ? 'golden' : 'rain';
}
export function prizePair(rand: () => number): [Prize, Prize] {
  const all = Object.keys(PRIZES) as Prize[], a = all.splice(Math.floor(rand() * all.length), 1)[0], b = all[Math.floor(rand() * all.length)];
  return PRIZES[a].size >= PRIZES[b].size ? [a, b] : [b, a];
}
