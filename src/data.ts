/** Everything the game knows about places and things. Numbers only; the pictures live in things.ts and places.ts. */
export type Thing = {
  name: string; emoji: string; base: number; value: number;
  /** Seconds the thing needs to follow the finger. */
  lag: number;
  windproof?: boolean; bouncy?: boolean; tough?: boolean; floats?: boolean; bursts?: boolean; paints?: boolean; explodes?: boolean;
  note?: string;
};
export type Place = {
  name: string; price: number; height: string; seconds: number; deep: number; smashes: number; rule: string; hint: string; things: [Thing, Thing, Thing];
  /** How far the good line may swing per second, and how many soft things stand around it. */
  weave: number; softs: number; breakable: number;
  color: string; dark: string;
};

export const PLACES: Place[] = [
  { name: 'Table', price: 0, height: '3 ft', seconds: 5, deep: 84, smashes: 12, rule: 'none', hint: 'Easy one. Start here.', weave: 3.7, softs: 4, breakable: 35, color: '#12C9A0', dark: '#0A8C74',
    things: [
      { name: 'Vase', emoji: '🏺', base: 4, value: 240, lag: 0.05 },
      { name: 'Apple', emoji: '🍎', base: 6, value: 2, lag: 0.05 },
      { name: 'Plate Stack', emoji: '🍽️', base: 10, value: 180, lag: 0.07 },
    ] },
  { name: 'Fridge', price: 120, height: '6 ft', seconds: 6, deep: 102, smashes: 12, rule: 'drawers', hint: 'Dodge the open drawers', weave: 3.6, softs: 5, breakable: 28, color: '#FFB800', dark: '#C77F00',
    things: [
      { name: 'Egg Carton', emoji: '🥚', base: 10, value: 9, lag: 0.05 },
      { name: 'Milk Jug', emoji: '🥛', base: 15, value: 5, lag: 0.06 },
      { name: 'Cookie Jar', emoji: '🍪', base: 25, value: 65, lag: 0.06 },
    ] },
  { name: 'Balcony', price: 1000, height: '40 ft', seconds: 7, deep: 132, smashes: 13, rule: 'laundry', hint: 'Laundry slows you down', weave: 3.5, softs: 5, breakable: 45, color: '#FF5E4D', dark: '#C2321F',
    things: [
      { name: 'Flowerpot', emoji: '🪴', base: 25, value: 38, lag: 0.05 },
      { name: 'Beach Ball', emoji: '🏖️', base: 40, value: 12, lag: 0.05, bouncy: true, note: 'Bounces! The second landing counts' },
      { name: 'Watermelon', emoji: '🍉', base: 60, value: 8, lag: 0.07 },
    ] },
  { name: 'Rooftop', price: 6000, height: '200 ft', seconds: 8, deep: 164, smashes: 14, rule: 'gusts', hint: 'Watch the flag. Wind pushes you', weave: 3.4, softs: 7, breakable: 420, color: '#FF7A1A', dark: '#B8480A',
    things: [
      { name: 'Garden Gnome', emoji: '🧙', base: 65, value: 45, lag: 0.05 },
      { name: 'Satellite Dish', emoji: '📡', base: 95, value: 600, lag: 0.2, note: 'It glides. Steer early' },
      { name: 'Piano', emoji: '🎹', base: 160, value: 24000, lag: 0.1, windproof: true, note: 'Too heavy for the wind' },
    ] },
  { name: 'Crane', price: 32000, height: '600 ft', seconds: 9, deep: 196, smashes: 15, rule: 'swing', hint: 'The beam swings. Pick your side', weave: 3.4, softs: 7, breakable: 900, color: '#2B4BFF', dark: '#1529A8',
    things: [
      { name: 'Paint Bucket', emoji: '🎨', base: 160, value: 60, lag: 0.06, paints: true, note: 'Paints whatever it hits' },
      { name: 'Toilet', emoji: '🚽', base: 240, value: 350, lag: 0.07 },
      { name: 'Wrecking Ball', emoji: '🏗️', base: 400, value: 9000, lag: 0.12, windproof: true, tough: true, note: 'Soft things can\'t stop it' },
    ] },
  { name: 'Balloon', price: 150000, height: '5,000 ft', seconds: 10, deep: 224, smashes: 16, rule: 'clouds', hint: 'Clouds hide things and bounce you', weave: 3.3, softs: 8, breakable: 1500, color: '#FF4FA0', dark: '#B81F6A',
    things: [
      { name: 'Picnic Basket', emoji: '🧺', base: 400, value: 120, lag: 0.06 },
      { name: 'Disco Ball', emoji: '🪩', base: 600, value: 900, lag: 0.05, bouncy: true, note: 'Bounces! The second landing counts' },
      { name: 'Fireworks Crate', emoji: '🎆', base: 1000, value: 2500, lag: 0.07, bursts: true, note: 'Goes off at the 5th smash' },
    ] },
  { name: 'Plane', price: 700000, height: '30,000 ft', seconds: 11, deep: 246, smashes: 17, rule: 'drift', hint: 'Strong side wind all the way', weave: 3.2, softs: 8, breakable: 4200, color: '#0E7BFF', dark: '#0A4CB0',
    things: [
      { name: 'Suitcase', emoji: '🧳', base: 1000, value: 800, lag: 0.06 },
      { name: 'Rubber Duck', emoji: '🦆', base: 1500, value: 4, lag: 0.05, bouncy: true, note: 'Bounces! The second landing counts' },
      { name: 'Vending Machine', emoji: '🥤', base: 2500, value: 6500, lag: 0.11, windproof: true, note: 'Too heavy for the wind' },
    ] },
  { name: 'Moon', price: 3000000, height: '239,000 mi', seconds: 13, deep: 300, smashes: 18, rule: 'space', hint: 'Slow start, very fast finish', weave: 3.1, softs: 9, breakable: 2400000, color: '#8B3DFF', dark: '#4E12B0',
    things: [
      { name: 'Moon Rock', emoji: '🪨', base: 2500, value: 5100000, lag: 0.12, floats: true, note: 'It floats. Steer early' },
      { name: 'Lunar Rover', emoji: '🚙', base: 3750, value: 38000000, lag: 0.09 },
      { name: 'UFO', emoji: '🛸', base: 6250, value: 990000000, lag: 0.12, floats: true, explodes: true, note: 'Floats, then goes boom' },
    ] },
];
export const LAST = PLACES.length - 1;
export const thingOf = (place: number, i: number): Thing => PLACES[place].things[i];

/** Repeatable luck: the same seed always gives the same game. */
export function seeded(seed: number) {
  let a = (seed * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const UNITS = ['', 'K', 'M', 'B', 'T', 'Q'];
export function short(n: number): string {
  if (n < 10000) return Math.floor(n).toLocaleString('en-US');
  let i = 0;
  while (n >= 1000 && i < UNITS.length - 1) { n /= 1000; i++; }
  return (n < 99.95 ? (Math.floor(n * 10) / 10).toString() : Math.floor(n).toString()) + UNITS[i];
}
