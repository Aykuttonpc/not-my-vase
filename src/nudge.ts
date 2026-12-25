import { PLACES, thingOf } from './data.ts';
import { dropOf, type Streak } from './daily.ts';

export type Nudge = { at: Date; title: string; body: string };
const LATER: Record<number, [string, string]> = {
  2: ['Something is still standing', 'It is close to the edge. The cat noticed.'],
  4: ['Fresh vases came in', 'Nobody is watching them.'],
  8: ['The cat is staring at a shelf', 'You know what happens next.'],
};
/** At most four quiet reminders, around the hour the last daily ended. After that the player is left alone. */
export function plan(now: Date, day: number, streak: Streak, near: { name: string; have: number; need: number; ready: boolean } | null = null): Nudge[] {
  const hour = Math.max(10, Math.min(20, now.getHours()));
  const on = (days: number) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + days, hour, 30);
  const next = dropOf(day + 1), name = thingOf(next.place, next.thing).name;
  return [
    { at: on(1), title: `Daily Drop: ${name}`, body: streak.days > 1 ? `Off the ${PLACES[next.place].name}. Day ${streak.days + 1} is waiting.` : `Off the ${PLACES[next.place].name}. One try, same for everybody.` },
    ...Object.entries(LATER).map(([d, [title, body]]) => (d === '4' && near
      ? { at: on(4), title: near.ready ? `Your ${near.name} badge is waiting` : `So close to the ${near.name} badge`, body: near.ready ? 'It pays coins. The cat is about to push it off.' : `You are at ${near.have} of ${near.need}.` }
      : { at: on(Number(d)), title, body })),
  ];
}
