import test from 'node:test';
import assert from 'node:assert/strict';
import { createSimulation, classifyTx, normalizePayload, createFeed, raccoonSize, BLOCK_SECONDS } from '../site/core/feed.js';

test('simulation is deterministic per seed', () => {
  const a = createSimulation({ seed: 'x' }).advance(600);
  const b = createSimulation({ seed: 'x' }).advance(600);
  assert.deepEqual(a, b);
});

test('simulation splits time consistently', () => {
  const one = createSimulation({ seed: 'y' }).advance(300);
  const s = createSimulation({ seed: 'y' });
  const many = []; for (let i = 0; i < 300 * 30; i++) many.push(...s.advance(1 / 30));
  assert.equal(many.length, one.length);
});

test('simulation produces a believable mix', () => {
  const ev = createSimulation({ seed: 'mix' }).advance(3600);
  const txs = ev.filter((e) => e.type === 'tx');
  const blocks = ev.filter((e) => e.type === 'block');
  const kinds = new Set(txs.map((t) => t.kind));
  assert.deepEqual([...kinds].sort(), ['deshielding', 'shielded', 'shielding', 'transparent']);
  assert.ok(txs.length > 600 && txs.length < 2000, 'tx count ' + txs.length);
  const avg = 3600 / blocks.length;
  assert.ok(avg > BLOCK_SECONDS * 0.7 && avg < BLOCK_SECONDS * 1.3, 'avg block time ' + avg);
  for (const t of txs) if (t.kind === 'shielded') assert.equal(t.zec, null, 'shielded amounts stay hidden');
});

test('classifies raw transactions', () => {
  assert.equal(classifyTx({ hash: 'a', input_count: 1, output_count: 2 }).kind, 'transparent');
  assert.equal(classifyTx({ hash: 'b', input_count: 0, output_count: 0, orchard_actions: 2 }).kind, 'shielded');
  assert.equal(classifyTx({ hash: 'c', input_count: 1, output_count: 0, orchard_actions: 2, shielded_value_delta: 5e8 }).kind, 'shielding');
  assert.equal(classifyTx({ hash: 'd', input_count: 0, output_count: 1, sapling_spends: 1, shielded_value_delta: -2e8 }).kind, 'deshielding');
  assert.equal(classifyTx({ hash: 'b', orchard_actions: 2 }).zec, null);
});

test('normalises a proxy payload', () => {
  const ev = normalizePayload({ block: { height: 100, time: '2026-01-01T00:00:00Z' }, pool: { shieldedZec: 5, supplyZec: 16 }, mempool: [{ hash: 'z', input_count: 1, output_count: 1, output_total: 1e8 }] });
  assert.deepEqual(ev.map((e) => e.type), ['pool', 'block', 'tx']);
  assert.equal(ev[2].zec, 1);
});

test('feed falls back to simulation when live fails', async () => {
  const events = [];
  const feed = createFeed({ mode: 'auto', fetchImpl: async () => { throw new Error('offline'); }, onEvent: (e) => events.push(e), pollMs: 1e9 });
  await new Promise((r) => setTimeout(r, 10));
  feed.tick(120);
  feed.stop();
  assert.equal(events[0].mode, 'simulated');
  assert.ok(events.some((e) => e.type === 'tx'));
});

test('feed uses live data and dedupes', async () => {
  const events = [];
  const payload = { mempool: [{ hash: 'q', input_count: 1, output_count: 1 }] };
  const feed = createFeed({ fetchImpl: async () => ({ ok: true, json: async () => payload }), onEvent: (e) => events.push(e), pollMs: 1e9 });
  await new Promise((r) => setTimeout(r, 10));
  feed.tick(120); // live, so no sim events
  feed.stop();
  assert.ok(events.some((e) => e.type === 'status' && e.mode === 'live'));
  assert.equal(events.filter((e) => e.type === 'tx').length, 1);
});

test('whales get crowns', () => {
  assert.equal(raccoonSize({ kind: 'transparent', zec: 5000 }).whale, true);
  assert.equal(raccoonSize({ kind: 'transparent', zec: 1 }).whale, false);
  assert.equal(raccoonSize({ kind: 'shielded', actions: 30 }).whale, true);
});

test('normalizePayload drops nonsense pool numbers instead of emptying the gauge', () => {
  const types = (pool) => normalizePayload({ pool }).map((e) => e.type);
  assert.deepEqual(types({ shieldedZec: null, supplyZec: -3387734.6 }), []);
  assert.deepEqual(types({ shieldedZec: 0, supplyZec: 16e6 }), []);
  assert.deepEqual(types({ shieldedZec: 20e6, supplyZec: 16e6 }), []);
  assert.deepEqual(types({ shieldedZec: 5e6, supplyZec: 16e6 }), ['pool']);
});
