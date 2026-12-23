import test from 'node:test';
import assert from 'node:assert/strict';
import { createRound, pickRaccoon, dive, shuffle, guess, anonymitySet, MISS_LINES, TIMES_ANYONE_FOUND_THE_PANDA } from '../site/core/panda-game.js';

const play = (seed, pick = 0, g = 0, txs = 3) => guess(shuffle(dive(pickRaccoon(createRound({ seed }), pick)), txs), g);

test('a full round flows pick → dive → shuffle → guess → result', () => {
  let r = createRound({ seed: 1 });
  assert.equal(r.phase, 'pick');
  r = pickRaccoon(r, 2); assert.equal(r.phase, 'dive'); assert.equal(r.chosen, 2);
  r = dive(r); assert.equal(r.phase, 'shuffle');
  r = shuffle(r, 4); assert.equal(r.phase, 'guess'); assert.equal(r.emerged.length, 5);
  r = guess(r, 1); assert.equal(r.phase, 'result');
});

test('you can never find the panda, whatever you do', () => {
  for (let seed = 0; seed < 500; seed++) {
    for (let g = 0; g < 5; g++) assert.equal(play(seed, seed % 5, g).result.found, false);
  }
  assert.equal(TIMES_ANYONE_FOUND_THE_PANDA, 0);
});

test('after the dive, nothing links you to the raccoons that come out', () => {
  const r = shuffle(dive(pickRaccoon(createRound({ seed: 'link' }), 3)), 3);
  assert.equal(r.chosen, null, 'the dive must forget which raccoon you picked');
  const yours = r.yours;
  for (const e of r.emerged) {
    assert.notEqual(e.id, yours.id, 'no raccoon comes out looking like yours');
    assert.notEqual(e.seed, yours.seed);
  }
  // The emerged raccoons don't depend on which one you picked.
  const other = shuffle(dive(pickRaccoon(createRound({ seed: 'link' }), 0)), 3);
  assert.deepEqual(other.emerged.map((x) => x.id), r.emerged.map((x) => x.id));
});

test('more shielded transactions = bigger crowd = worse odds', () => {
  const base = dive(pickRaccoon(createRound({ seed: 9 }), 0));
  const few = shuffle(base, 1), many = shuffle(base, 10);
  assert.ok(anonymitySet(many) > anonymitySet(few));
});

test('every miss has a funny line and shareable text', () => {
  const lines = new Set();
  for (let s = 0; s < 200; s++) {
    const res = play(s).result;
    assert.ok(MISS_LINES.includes(res.line));
    assert.match(res.shareText, /panda is gone/);
    assert.match(res.odds, /^1 in /);
    lines.add(res.line);
  }
  assert.ok(lines.size > 8, 'lines should rotate');
});

test('illegal moves are refused', () => {
  const r = createRound({ seed: 2 });
  assert.throws(() => guess(r, 0));
  assert.throws(() => pickRaccoon(r, 9));
  assert.throws(() => dive(r));
  assert.throws(() => pickRaccoon(pickRaccoon(r, 0), 1));
});

test('tries count up across rounds', () => {
  const first = play('a');
  const second = guess(shuffle(dive(pickRaccoon(createRound({ seed: 'b', tries: first.tries }), 0)), 2), 0);
  assert.equal(second.tries, 2);
});
