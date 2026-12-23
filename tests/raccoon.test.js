import test from 'node:test';
import assert from 'node:assert/strict';
import { generateRaccoon, raccoonOfTheDay, localDateString, COMBINATIONS, FURS, MASKS, HATS, ACCESSORIES, remask } from '../site/core/raccoon.js';
import { hashString, makeRng } from '../site/core/rng.js';

test('same seed, same raccoon (deterministic)', () => {
  assert.deepEqual(generateRaccoon('wallet-abc'), generateRaccoon('wallet-abc'));
  assert.deepEqual(generateRaccoon(42), generateRaccoon('42'));
});

test('known seed is stable across versions (golden test)', () => {
  const r = generateRaccoon('golden');
  // If this fails, you changed the generator and every existing raccoon would change. Bump the version prefix instead.
  assert.equal(r.id, hashString('trash-pandas/v1/golden'));
  assert.equal(typeof r.name, 'string');
  assert.ok(r.number >= 1000 && r.number < 10000);
});

test('different seeds give different raccoons', () => {
  const names = new Set();
  const looks = new Set();
  for (let i = 0; i < 2000; i++) {
    const r = generateRaccoon('s' + i);
    names.add(r.name);
    looks.add([r.fur.id, r.mask.id, r.hat.id, r.accessory.id, r.personality].join('|'));
  }
  assert.ok(names.size > 1500, 'names should be varied: ' + names.size);
  assert.ok(looks.size > 1800, 'looks should be varied: ' + looks.size);
});

test('every trait is reachable and valid', () => {
  const seen = { fur: new Set(), mask: new Set(), hat: new Set(), acc: new Set(), rarity: new Set() };
  for (let i = 0; i < 20000; i++) {
    const r = generateRaccoon('t' + i);
    seen.fur.add(r.fur.id); seen.mask.add(r.mask.id); seen.hat.add(r.hat.id); seen.acc.add(r.accessory.id); seen.rarity.add(r.rarity);
    assert.ok(r.chonk >= 0 && r.chonk <= 1);
    assert.ok(r.tailRings >= 4 && r.tailRings <= 6);
  }
  assert.equal(seen.fur.size, FURS.length);
  assert.equal(seen.mask.size, MASKS.length);
  assert.equal(seen.hat.size, HATS.length);
  assert.equal(seen.acc.size, ACCESSORIES.length);
  assert.ok(seen.rarity.has('common') && seen.rarity.has('legendary'), [...seen.rarity].join());
});

test('lots of combinations', () => {
  assert.ok(COMBINATIONS > 200000, String(COMBINATIONS));
});

test('rarities are actually rare', () => {
  const counts = {};
  for (let i = 0; i < 20000; i++) { const r = generateRaccoon('r' + i).rarity; counts[r] = (counts[r] || 0) + 1; }
  assert.ok(counts.common > counts.legendary * 10, JSON.stringify(counts));
});

test('raccoon of the day changes daily and is stable within a day', () => {
  assert.deepEqual(raccoonOfTheDay('2026-12-23'), raccoonOfTheDay('2026-12-23'));
  assert.notEqual(raccoonOfTheDay('2026-12-23').id, raccoonOfTheDay('2026-12-24').id);
  assert.equal(localDateString(new Date(2026, 0, 5)), '2026-01-05');
});

test('remask gives a different raccoon', () => {
  const r = generateRaccoon('me');
  assert.notEqual(remask(r, 1).id, r.id);
});

test('rng helpers stay in range', () => {
  const rng = makeRng('x');
  for (let i = 0; i < 1000; i++) {
    const n = rng.int(3, 7); assert.ok(n >= 3 && n <= 7);
    assert.ok(rng.exp(5) >= 0);
  }
});
