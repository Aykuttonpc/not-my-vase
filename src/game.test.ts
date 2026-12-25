import test from 'node:test';
import assert from 'node:assert/strict';
import { PLACES, seeded, short, thingOf } from './data.ts';
import { EVENTS, PRIZES, eventFor, type Event } from './events.ts';
import { BODY, HALF, goalAt, lineAt, makeLayout, windAt } from './layout.ts';
import { knockOf, newFall, playFall, steer, stepFall, type Knock } from './fall.ts';
import { flick, needle, newPush, slide, SWEET, TEETER, tick } from './push.ts';
import { coinsFor, costOf, nearest, noLevels, offers, billFor } from './economy.ts';
import { dayOf, dropOf, isPaused, medalOf, scoreOf, shareText, totalOf, visit } from './daily.ts';
import { firstTasks, progress, SLOTS, wantOf } from './tasks.ts';
import { plan } from './nudge.ts';
import { bank, buyLook, buyPlace, buyUp, canRebirth, dailyDone, endRound, helpOf, newSave, readSave, rebirth, starsOf } from './save.ts';
import { offerFor, TWISTS, type Twist } from './twists.ts';

const good: Knock = { flick: true, chain: 8, smashed: 8, landing: 2 }, poor: Knock = { flick: false, chain: 0, smashed: 0, landing: 0 };
const KINDS = [null, ...Object.keys(EVENTS)] as (Event | null)[];
const setup = (life = 1) => ({ levels: noLevels(), life, twist: null });

test('the same seed always lays out the same fall', () => {
  assert.deepEqual(makeLayout(4, 77), makeLayout(4, 77));
  assert.notDeepEqual(makeLayout(4, 77).items, makeLayout(4, 78).items);
});
test('every layout has a line that fits the width, the pace and the soft things', () => {
  for (let place = 0; place < PLACES.length; place++) for (const twist of [null, ...TWISTS.map((t) => t.id)] as (Twist | null)[]) for (let seed = 0; seed < 150; seed++) {
    const l = makeLayout(place, seed, twist, false, 0.05, KINDS[seed % 5]), T = l.seconds, where = `${PLACES[place].name} ${twist} ${seed}`;
    assert.equal(l.items.filter((i) => i.is === 'smash').length, l.count, where);
    for (let i = 1; i < l.line.length; i++) {
      const a = l.line[i - 1], b = l.line[i];
      assert.ok(Math.abs(b.x) <= HALF - 0.3, where);
      assert.ok(Math.abs(b.x - a.x) / ((b.u - a.u) * T) < (l.walls.some((w) => w.sharp && w.u === b.u) ? 7.8 : 5.6), `too steep: ${where}`);
    }
    for (const s of l.items) if (s.is === 'soft') assert.ok(Math.abs(s.x - lineAt(l.line, s.u)) > s.half + (twist === 'giant' ? 0.82 : BODY), `soft on the line: ${where}`);
  }
});
test('a steady hand can take everything and hit the middle, with every thing in every place', () => {
  for (let place = 0; place < PLACES.length; place++) for (let t = 0; t < 3; t++) for (let seed = 0; seed < 25; seed++) {
    const event = KINDS[seed % 5], want = event === 'goals' ? (seed >> 3) % 2 : 0, f = playFall(newFall(makeLayout(place, seed, null, thingOf(place, t).floats, thingOf(place, t).lag, event), t), () => 0.5, 0, 12, want);
    assert.ok(f.over && f.smashed === f.layout.count && f.landing === 2 && f.hit === want && f.turns === f.layout.walls.filter((w) => w.sharp).length, `${PLACES[place].name} ${thingOf(place, t).name} ${seed} ${event}: ${f.smashed}/${f.layout.count} ${f.landing} ${f.turns}`);
  }
});
test('steering decides the outcome: hands off does far worse', () => {
  let still = 0, steered = 0;
  for (let seed = 0; seed < 60; seed++) {
    const a = newFall(makeLayout(0, seed), 0); while (!a.over) stepFall(a); still += a.smashed;
    steered += playFall(newFall(makeLayout(0, seed), 0), () => 0.5, 0).smashed;
  }
  assert.ok(still < steered * 0.55, `${still} against ${steered}`);
});
test('every fall has a sharp turn, later places have more, and each one crosses the middle', () => {
  const turns = (place: number, seed: number) => makeLayout(place, seed).walls.filter((w) => w.sharp).length;
  for (let place = 0; place < PLACES.length; place++) for (let seed = 0; seed < 100; seed++) {
    const { walls, items } = makeLayout(place, seed);
    assert.ok(turns(place, seed) >= 1 && turns(place, seed) >= turns(0, seed));
    walls.forEach((w, i) => {
      if (w.sharp) assert.ok(walls[i - 1].x * w.x < 0 && Math.abs(walls[i - 1].x - w.x) >= 3.6);
      assert.ok(items.some((s) => s.is === 'smash' && s.u === w.u && s.x === w.x), 'something to smash waits in the hole');
    });
  }
  assert.equal(turns(0, 1), 2); assert.equal(turns(7, 1), 6);
});
test('falls get longer from place to place', () => {
  PLACES.forEach((p, i) => { assert.ok(p.seconds >= 5); if (i) assert.ok(p.seconds > PLACES[i - 1].seconds && p.smashes >= PLACES[i - 1].smashes); });
});
test('surprises wait for the second round, start with two targets and then come now and then', () => {
  assert.equal(eventFor(() => 0, 3), null); assert.equal(eventFor(() => 0.99, 4), 'goals');
  const rand = seeded(5), seen: Record<string, number> = {}; for (let i = 0; i < 4000; i++) { const e = eventFor(rand, 9) ?? 'none'; seen[e] = (seen[e] ?? 0) + 1; }
  assert.equal(Object.keys(seen).length, 5); assert.ok(seen.none > 2000 && seen.none < 2700);
});
test('two targets always carry two different prizes, far enough apart to choose', () => {
  for (let place = 0; place < 8; place++) for (let seed = 0; seed < 100; seed++) { const [a, b] = makeLayout(place, seed, null, false, 0.05, 'goals').goals; assert.ok(a.prize !== b.prize && a.x * b.x < 0 && Math.abs(a.x - b.x) > 1.1 * (PRIZES[a.prize!].size + PRIZES[b.prize!].size) + 0.5); }
});
test('the prize is paid only for a landing on its own target', () => {
  const v = thingOf(3, 0), k: Knock = { ...good, landing: 2 }, pay = (prize: Knock['prize']) => coinsFor(v, { ...k, prize }, setup(), false), none = pay(null);
  assert.ok(Math.abs(pay('x3') - none * 3) <= 2 && Math.abs(pay('x2') - none * 2) <= 1); assert.ok(pay('chain') > none && pay('bag') > none);
  const f = newFall(makeLayout(2, 6, null, false, 0.05, 'goals'), 0); f.u = 0.9999; f.next = 999; f.wall = 99; f.x = f.goal = goalAt(f.layout, 1, 0); while (!f.over) stepFall(f);
  assert.equal(knockOf(f, false).prize, f.layout.goals[1].prize); assert.equal(knockOf({ ...f, landing: 0 }, false).prize, null);
});
test('missing the hole costs a step of the chain, making the turn earns one', () => {
  const at = (off: number, thing = 0) => { const l = makeLayout(4, 3), i = l.walls.findIndex((w) => w.sharp), w = l.walls[i], f = newFall(l, thing); f.clean = true; f.chain = 3; f.wall = i; f.next = l.items.length; f.u = w.u - 0.0001; f.x = f.goal = w.x - Math.sign(w.x) * off; stepFall(f); return [f.chain, f.turns]; };
  assert.deepEqual(at(0), [4, 1]); assert.deepEqual(at(2), [2, 0]); assert.deepEqual(at(2, 2), [3, 0]);
  assert.ok(coinsFor(thingOf(7, 0), { ...good, turns: 3 }, setup(), false) > coinsFor(thingOf(7, 0), good, setup(), false) * 1.29);
});
test('mirror turns the finger around, wind pushes light things only', () => {
  const l = { ...makeLayout(3, 5), walls: [] }, m = newFall(l, 0, { twist: 'mirror' }); steer(m, 1); assert.equal(m.goal, -1);
  const drift = (thing: number) => { const f = newFall(l, thing); while (f.u < 0.5) stepFall(f); return Math.abs(f.x); };
  assert.ok(windAt(l, 0.25) !== 0 && drift(0) > 0.3 && drift(2) === 0);
});
test('soft things cost a step of the chain, except for the wrecking ball', () => {
  const into = (thing: number) => { const l = { ...makeLayout(4, 3), walls: [] }, s = l.items.findIndex((i) => i.is === 'soft'), f = newFall(l, thing); f.chain = 3; f.next = s; f.u = l.items[s].u - 0.001; f.x = f.goal = l.items[s].x; while (!f.gone[s]) stepFall(f); return f.chain; };
  assert.equal(into(0), 2); assert.equal(into(2), 3);
});
test('the fireworks crate goes off at the fifth smash and takes two more', () => {
  const f = newFall(makeLayout(5, 9), 2), seen: string[] = [];
  f.chain = 0; for (let i = 0; i < f.layout.items.length && f.smashed < 5; i++) if (f.layout.items[i].is === 'smash') { f.x = f.goal = f.layout.items[i].x; f.next = i; f.u = f.layout.items[i].u - 0.0001; stepFall(f); }
  for (const n of f.news) seen.push(n.is);
  assert.ok(seen.includes('burst')); assert.equal(f.smashed, 7);
});
test('no push can fail: waiting too long, flicking early and flicking right all let it fall', () => {
  const go = (at: number | null, help = 0) => { const p = newPush(help); assert.ok(!slide(p, 0.5)); assert.ok(slide(p, 0.6)); while (!p.done) { tick(p, 1 / 60, 0); if (at !== null && needle(p) >= at) flick(p); } return p; };
  assert.equal(go(SWEET).done, 'perfect'); assert.equal(go(0.35).done, 'early'); assert.equal(go(null).done, 'late');
  assert.equal(go(SWEET - 0.145).done, 'early'); assert.equal(go(SWEET - 0.145, 0.2).done, 'perfect');
  const p = newPush(); slide(p, 1); flick(p); assert.equal(p.done, null, 'the swipe that brought it here is not a flick');
  assert.ok(TEETER > 1);
});
test('coins follow the formula and the first smash pays double', () => {
  const v = thingOf(0, 0);
  assert.equal(coinsFor(v, poor, setup(), false), 4); assert.equal(coinsFor(v, poor, setup(), true), 8);
  assert.equal(coinsFor(v, good, setup(), false), Math.round(4 * 1.5 * 1.64 * 2)); assert.equal(coinsFor(v, poor, setup(3), false), 16);
  assert.ok(billFor(3, thingOf(3, 2), good) > 24000);
});
test('even the worst first round pays for the first paw', () => {
  let s = newSave(); for (let i = 0; i < 3; i++) s = bank(s, i, poor, 1).save;
  assert.ok(s.coins >= costOf('paw', 0, 1)!); assert.equal(buyUp(s, 'paw')!.levels.paw, 1);
});
test('upgrades have a top, places run out, prices grow with every life', () => {
  assert.equal(costOf('claws', 15, 1), null); assert.equal(costOf('tail', 10, 1), null);
  assert.equal(offers(8, setup()).some((o) => o.is === 'place'), false);
  assert.equal(costOf('paw', 0, 2), 45); assert.equal(nearest(130, 1, setup()).is, 'place');
  assert.equal(buyPlace({ ...newSave(), coins: 119 }), null); assert.equal(buyPlace({ ...newSave(), coins: 120 })!.place, 1);
});
test('two dry rounds give a little help until one lands', () => {
  let s = newSave(); s = endRound(s, false, 1); assert.equal(helpOf(s), 0); s = endRound(s, false, 1); assert.equal(helpOf(s), 0.2); assert.equal(helpOf(endRound(s, true, 1)), 0);
});
test('the daily is the same for everybody and visits everything', () => {
  assert.deepEqual(dropOf(42), dropOf(42));
  assert.equal(new Set(Array.from({ length: 24 }, (_, i) => { const d = dropOf(24 + i); return d.place * 3 + d.thing; })).size, 24);
  assert.equal(dayOf(new Date(2026, 11, 24, 0, 5)), dayOf(new Date(2026, 11, 23, 23, 55)) + 1);
});
test('daily points stay between 0 and 1000 and reach every medal', () => {
  const l = dropOf(3).layout, f = playFall(newFall(l, 0), () => 0.5, 0, 12), p = newPush(); p.done = 'perfect'; p.off = 0;
  assert.ok(totalOf(scoreOf(p, f)) >= 950); p.done = 'late'; p.off = 1; f.landing = 0; f.miss = 5; f.smashed = 0;
  assert.equal(totalOf(scoreOf(p, f)), 0);
  assert.deepEqual([0, 300, 550, 800, 950].map((n) => medalOf(n).id), ['none', 'bronze', 'silver', 'gold', 'purrfect']);
  const text = shareText(42, { flick: 180, smashed: 6, landing: 340 });
  assert.match(text, /Daily Drop #42/); assert.match(text, /💥💥💥💥💥💥▫️▫️/); assert.match(text, /820 🥇/); assert.doesNotMatch(text, /http/);
});
test('a streak forgives one day, pauses for longer and never goes back', () => {
  let s = visit({ days: 0, last: 0 }, 10); assert.equal(s.days, 1);
  s = visit(s, 10); assert.equal(s.days, 1); s = visit(s, 11); assert.equal(s.days, 2); s = visit(s, 13); assert.equal(s.days, 3);
  assert.ok(isPaused(s, 17)); s = visit(s, 17); assert.equal(s.days, 3); s = visit(s, 18); assert.equal(s.days, 4);
});
test('tasks count, pay once and are replaced', () => {
  let open = firstTasks(), done = 0;
  for (let i = 0; i < 40; i++) { const p = progress(open, good, 0, 0); open = p.open; done += p.done.length; open.forEach((o, k) => assert.ok(o.at < wantOf(SLOTS[k], o.k))); }
  assert.ok(done > 10);
  const other = progress(firstTasks(), good, 1, 1).open[2]; assert.equal(other.at, 0, 'a place task only counts in its place');
});
test('at most four reminders, one a day, all in the future', () => {
  const now = new Date(2026, 11, 23, 23, 40), list = plan(now, 1, { days: 3, last: 1 });
  assert.ok(list.length <= 4); assert.equal(new Set(list.map((n) => n.at.toDateString())).size, list.length); list.forEach((n) => assert.ok(n.at > now && n.at.getHours() <= 20));
});
test('a save survives the round trip, and rubbish never breaks the start', () => {
  let s = newSave(); s = bank(s, 0, good, 100).save; s = { ...s, coins: 700 }; s = buyLook(s, 'tabby')!; s = dailyDone(s, 4, { flick: 100, smashed: 3, landing: 90 }, 50); s.nudge = 'on';
  assert.deepEqual(readSave(JSON.stringify(s)), s); assert.equal(starsOf(s.stickers[0]), 3);
  for (const bad of [null, '', '{', '[]', '5', '"x"', '{"coins":-4,"places":99,"place":"a","levels":null,"looks":7,"stickers":{},"tasks":[1,2],"streak":[],"daily":{"day":1}}']) assert.deepEqual(readSave(bad), newSave());
  const old = readSave('{"coins":55.5,"places":3,"levels":{"paw":4,"tail":99},"look":"king"}');
  assert.deepEqual([old.coins, old.places, old.place, old.levels.paw, old.levels.tail, old.look], [55, 3, 2, 4, 0, 'tux']);
});
test('a new life resets the money and keeps the collection', () => {
  const s = { ...newSave(), coins: 9e6, places: 8, place: 7, mooned: true, stickers: Array(24).fill(7), looks: ['tux', 'king'] as never, look: 'king' as const, levels: { paw: 9, shine: 9, claws: 9, tail: 9 } };
  assert.ok(canRebirth(s)); const n = rebirth(s, 'ice');
  assert.deepEqual([n.life, n.twist, n.coins, n.places, n.levels.paw, n.look, n.stickers[23]], [2, 'ice', 0, 1, 0, 'king', 7]); assert.ok(!canRebirth({ ...s, life: 9 }));
  for (let life = 1; life < 9; life++) { const [a, b] = offerFor(life, 'ice'); assert.ok(a !== b && a !== 'ice' && b !== 'ice'); assert.deepEqual(offerFor(life, 'ice'), [a, b]); }
});
test('big numbers stay short', () => { assert.deepEqual([999, 9999, 12345, 999999, 3e6, 1.25e9].map(short), ['999', '9,999', '12.3K', '999K', '3M', '1.2B']); });
