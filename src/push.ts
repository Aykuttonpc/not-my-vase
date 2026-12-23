/** The first half of a knock: slide the thing to the edge, let it teeter, flick it off. */
export const TEETER = 1.55, SWEET = 0.62, HALF_WINDOW = 0.13;
export type Flick = 'early' | 'perfect' | 'late';
export type Push = { slide: number; at: number; armed: boolean; done: Flick | null; off: number; half: number };
export const newPush = (help = 0): Push => ({ slide: 0, at: -1, armed: false, done: null, off: 1, half: HALF_WINDOW * (1 + help) });

/** `by` is how far the paw moved, as a part of the whole way. */
export function slide(p: Push, by: number): boolean {
  if (p.at >= 0 || p.done) return false;
  p.slide = Math.max(0, Math.min(1, p.slide + by));
  if (p.slide < 1) return false;
  p.at = 0;
  return true;
}
/** Where the needle stands, 0 to 1. Past the end the thing goes on its own, so waiting is never a dead end. */
export const needle = (p: Push) => Math.max(0, p.at) / TEETER;
export function tick(p: Push, dt: number, handSpeed: number) {
  if (p.at < 0 || p.done) return;
  p.at += dt;
  // The swipe that brought the thing here must not count as the flick.
  if (!p.armed && (handSpeed < 0.25 || p.at > 0.3)) p.armed = true;
  if (p.at >= TEETER) settle(p);
}
export function flick(p: Push) { if (p.at >= 0 && p.armed && !p.done) settle(p); }
function settle(p: Push) {
  const miss = needle(p) - SWEET;
  p.off = Math.min(1, Math.abs(miss) / SWEET);
  p.done = Math.abs(miss) <= p.half ? 'perfect' : miss < 0 ? 'early' : 'late';
}
