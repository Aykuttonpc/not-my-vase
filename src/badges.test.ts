import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BADGES, badgePay, nearOf, readyIn, takeBadge } from './badges.ts';
import { plan } from './nudge.ts';
import { bank, newSave, readSave, rebirth, taskPay } from './save.ts';

test('badges only get harder and richer, and the text fits', () => {
  assert.equal(BADGES.length, 8);
  for (const b of BADGES) { assert.ok(b.at[0] < b.at[1] && b.at[1] < b.at[2], b.id); for (const n of b.at) assert.ok(b.what(n).length <= 26, b.what(n)); }
  assert.ok(badgePay(0, 20) < badgePay(1, 20) && badgePay(1, 20) < badgePay(2, 20));
});
test('knocks feed the counters, and a new life keeps them', () => {
  let s = bank(newSave(), 0, { flick: true, chain: 2, smashed: 3, landing: 2 }, 10).save;
  s = bank(s, 1, { flick: true, chain: 0, smashed: 1, landing: 0 }, 10).save;
  assert.deepEqual(s.totals, { smashed: 4, flicks: 2, bulls: 1, both: 1 });
  assert.deepEqual(rebirth({ ...s, badges: { knocks: 1 } }, 'tiny').totals, s.totals); assert.deepEqual(rebirth({ ...s, badges: { knocks: 1 } }, 'tiny').badges, { knocks: 1 });
});
test('a save from before the badges keeps everything and can take what it earned', () => {
  const { totals, badges, ...old } = { ...newSave(), coins: 90, knocks: 160 };
  const s = readSave(JSON.stringify(old)), pay = taskPay(s);
  assert.equal(s.coins, 90); assert.equal(readyIn(s), 1);
  const one = takeBadge(s, 'knocks')!, two = takeBadge(one.save, 'knocks')!;
  assert.equal(two.save.coins, 90 + pay * 7); assert.equal(takeBadge(two.save, 'knocks'), null);
  assert.deepEqual(readSave(JSON.stringify(two.save)).badges, { knocks: 2 });
});
test('damaged counters are ignored', () => {
  const s = readSave(JSON.stringify({ ...newSave(), totals: { smashed: -4, flicks: 'x', bulls: 12 }, badges: { bulls: 1, both: 'a' } }));
  assert.deepEqual([s.totals.smashed, s.totals.flicks, s.totals.bulls], [0, 0, 12]); assert.deepEqual(s.badges, { bulls: 1 });
});
test('a reminder names the nearest badge', () => {
  assert.equal(nearOf(newSave()), null);
  const near = nearOf({ ...newSave(), knocks: 14 }), list = plan(new Date(2026, 11, 23, 12), 3, { days: 0, last: 0 }, near);
  assert.equal(list.length, 4); assert.ok(list.some((n) => n.title.includes('Gravity Tester') && n.body.includes('14 of 15')));
});
