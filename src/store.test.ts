import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LOOKS, PACK } from './looks.ts';
import { newSave, readSave } from './save.ts';
import { buyUp, rebirth } from './save.ts';
import { AGAIN, COINS, SKUS, STARTER, coinsIn, grant, lookFor, sellsStarter } from './store.ts';

test('every payment gives its thing once, and wears nothing by itself', () => {
  assert.equal(new Set(SKUS).size, SKUS.length);
  for (const sku of SKUS) {
    const s = grant(newSave(), sku);
    assert.match(sku, /^[a-z0-9_]+$/);
    assert.equal(s.look, 'tux');
    if (AGAIN.includes(sku)) { assert.ok(s.coins > 0); assert.equal(s.coins, s.bought); } else assert.ok(s.looks.includes(lookFor(sku)!));
    assert.equal(s.bell, sku === PACK.sku);
    assert.equal(grant(s, sku), s, 'the store may say it twice');
    assert.deepEqual(readSave(JSON.stringify(s)), s, 'it is still there after a restart');
  }
  const twice = grant(grant(newSave(), COINS[0].sku, 'a'), COINS[0].sku, 'b');
  assert.equal(twice.coins, coinsIn(newSave(), COINS[0].rounds) * 2);
  const pack = grant(newSave(), STARTER.sku);
  assert.ok(sellsStarter(newSave()) && !sellsStarter(pack) && pack.coins > 0);
  assert.equal(grant(newSave(), PACK.sku).looks.length, LOOKS.length);
  const s = newSave();
  assert.equal(grant(s, 'something_else'), s);
});
test('a new life never takes coins that were paid for', () => {
  const paid = grant({ ...newSave(), coins: 500 }, COINS[1].sku, 'a');
  assert.equal(rebirth(paid, 'night').coins, paid.bought);
  const spent = buyUp(paid, 'paw')!;
  assert.equal(spent.bought, paid.bought, 'earned coins go first');
  assert.equal(readSave(JSON.stringify({ ...paid, coins: 3 })).bought, 3);
});
test('the pack costs less than its parts', () => {
  const sum = LOOKS.reduce((n, l) => n + (l.price && 'usd' in l.price ? Number(l.price.usd.slice(1)) : 0), 0);
  assert.ok(sum > Number(PACK.usd.slice(1)));
});
