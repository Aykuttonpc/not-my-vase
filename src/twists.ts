import { seeded } from './data.ts';

export type Twist = 'lowgrav' | 'night' | 'giant' | 'mirror' | 'double' | 'ice' | 'storm' | 'tiny';
export const TWISTS: { id: Twist; name: string; what: string; color: string }[] = [
  { id: 'lowgrav', name: 'Low Gravity', what: 'Everything falls slower', color: '#8B3DFF' },
  { id: 'night', name: 'Lights Out', what: 'Dark places, glowing breakables', color: '#2B3BD9' },
  { id: 'giant', name: 'Giant Stuff', what: 'Huge things, easy smashes', color: '#FF7A1A' },
  { id: 'mirror', name: 'Mirror Paws', what: 'Left is right. Pays 40% more', color: '#FF3E9A' },
  { id: 'double', name: 'Double Trouble', what: 'Twice as much to smash', color: '#FF4F3A' },
  { id: 'ice', name: 'On Ice', what: 'Slippery steering. Pays 25% more', color: '#00A9D6' },
  { id: 'storm', name: 'Storm', what: 'Wind everywhere. Pays 25% more', color: '#2E7D9A' },
  { id: 'tiny', name: 'Tiny Target', what: 'Small target, landings pay double', color: '#12A150' },
];
export const twistOf = (id: Twist) => TWISTS.find((t) => t.id === id)!;
/** The two on offer depend on the life, so closing and opening the choice never changes it. */
export function offerFor(life: number, now: Twist | null): [Twist, Twist] {
  const rand = seeded(life * 7919), rest = TWISTS.map((t) => t.id).filter((t) => t !== now);
  const a = rest.splice(Math.floor(rand() * rest.length), 1)[0], b = rest[Math.floor(rand() * rest.length)];
  return [a, b];
}
export const extraOf = (t: Twist | null) => (t === 'mirror' ? 1.4 : t === 'ice' || t === 'storm' ? 1.25 : 1);
