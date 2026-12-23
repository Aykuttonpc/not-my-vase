import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LOOKS, PACK } from './looks.ts';
import { newSave, readSave } from './save.ts';
import { SKUS, grant, lookFor } from './store.ts';

test('every payment gives its thing once, and wears nothing by itself', () => {
  assert.equal(new Set(SKUS).size, SKUS.length);
  for (const sku of SKUS) {
    const s = grant(newSave(), sku);
    assert.match(sku, /^[a-z0-9_]+$/);
    assert.equal(s.look, 'tux');
    assert.ok(s.looks.includes(lookFor(sku)!));
    assert.equal(s.bell, sku === PACK.sku);
    assert.equal(grant(s, sku), s, 'the store may say it twice');
    assert.deepEqual(readSave(JSON.stringify(s)), s, 'it is still there after a restart');
  }
  assert.equal(grant(newSave(), PACK.sku).looks.length, LOOKS.length);
  const s = newSave();
  assert.equal(grant(s, 'something_else'), s);
});
test('the pack costs less than its parts', () => {
  const sum = LOOKS.reduce((n, l) => n + (l.price && 'usd' in l.price ? Number(l.price.usd.slice(1)) : 0), 0);
  assert.ok(sum > Number(PACK.usd.slice(1)));
});
