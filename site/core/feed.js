// Zcash feed adapter: live data where reachable, a believable simulation otherwise.
// Emits normalised events; the alley turns them into raccoons.
//
//   { type: 'tx', id, kind, zec, actions, t }
//      kind: 'shielded'    z→z  (amount hidden: zec = null, size from `actions`)
//            'shielding'   t→z  (visible amount goes INTO the pool: raccoon puts on a mask)
//            'deshielding' z→t  (visible amount comes OUT of the pool: raccoon takes the mask off)
//            'transparent' t→t  (everything public: clumsy, mask-less raccoon)
//   { type: 'block', height, t, txCount }
//   { type: 'pool', shieldedZec, supplyZec, t }
//   { type: 'status', mode: 'live'|'simulated', note }
import { makeRng } from './rng.js';

export const BLOCK_SECONDS = 75;

/** Numbers the simulation starts from. Approximate, clearly labelled as simulated in the UI. */
export const SIM_BASELINE = {
  height: 3_590_000,
  shieldedZec: 5_120_000,
  supplyZec: 16_400_000,
};

/** Classify a raw transaction (Blockchair-style or lightwalletd-style fields) into our 4 kinds. */
export function classifyTx(tx) {
  const tIn = num(tx.input_count ?? tx.vin?.length ?? 0);
  const tOut = num(tx.output_count ?? tx.vout?.length ?? 0);
  const zSpends = num(tx.shielded_input_count ?? tx.sapling_spends ?? 0) + num(tx.orchard_actions ?? tx.actions ?? 0) + num(tx.join_split_count ?? 0);
  const zOuts = num(tx.shielded_output_count ?? tx.sapling_outputs ?? 0) + num(tx.orchard_actions ?? tx.actions ?? 0) + num(tx.join_split_count ?? 0);
  const delta = num(tx.shielded_value_delta ?? tx.value_balance_neg ?? 0); // +: into pool
  const hasT = tIn > 0 || tOut > 0;
  const hasZ = zSpends > 0 || zOuts > 0;
  let kind;
  if (!hasZ) kind = 'transparent';
  else if (!hasT) kind = 'shielded';
  else if (delta > 0 || (tIn > 0 && tOut === 0)) kind = 'shielding';
  else kind = 'deshielding';
  const satoshis = num(tx.output_total ?? tx.value ?? 0);
  const zec = kind === 'shielded' ? null : (kind === 'shielding' || kind === 'deshielding') && delta ? Math.abs(delta) / 1e8 : satoshis / 1e8;
  return {
    type: 'tx',
    id: String(tx.hash ?? tx.txid ?? tx.id ?? ''),
    kind,
    zec: zec === null ? null : round8(zec),
    actions: Math.max(1, zSpends + zOuts + tIn + tOut),
    t: Date.parse(tx.time ?? '') || Date.now(),
  };
}

/** Normalise a whole payload from our /api/zcash proxy (see api/zcash.js). */
export function normalizePayload(p) {
  const out = [];
  // Only trust pool numbers that make sense (explorers sometimes return null or nonsense here).
  const sh = num(p?.pool?.shieldedZec), su = num(p?.pool?.supplyZec);
  if (sh > 0 && su > 0 && sh <= su) out.push({ type: 'pool', shieldedZec: sh, supplyZec: su, t: Date.now() });
  if (p?.block) out.push({ type: 'block', height: num(p.block.height), txCount: num(p.block.txCount), t: Date.parse(p.block.time) || Date.now() });
  for (const tx of p?.mempool ?? []) out.push(classifyTx(tx));
  return out;
}

const num = (x) => (Number.isFinite(+x) ? +x : 0);
const round8 = (x) => Math.round(x * 1e8) / 1e8;

/**
 * The simulation. Deterministic for a given seed, driven by an explicit clock so the trailer
 * can render frame-perfect. Call `advance(seconds)` and receive events that happened in that span.
 */
export function createSimulation({ seed = 'trash', start = SIM_BASELINE, txPerMinute = 22 } = {}) {
  const rng = makeRng('sim/' + seed);
  let now = 0;
  let nextTx = rng.exp(60 / txPerMinute);
  let nextBlock = 8 + rng.float(0, 20);
  let height = start.height;
  let shielded = start.shieldedZec;
  let supply = start.supplyZec;
  let n = 0;

  function makeTx(t) {
    // Shielded-heavy mix, like a dumpster on a good night.
    const kind = rng.weighted([
      { w: 46, k: 'shielded' }, { w: 18, k: 'shielding' }, { w: 10, k: 'deshielding' }, { w: 26, k: 'transparent' },
    ]).k;
    // Log-normal amounts: lots of small ones, the occasional whale.
    let zec = Math.exp(rng.normal() * 1.9 + 1.2);
    if (rng.chance(0.025)) zec = rng.float(1000, 12000); // whale!
    zec = Math.round(zec * 1000) / 1000;
    const actions = kind === 'shielded' ? (zec > 1000 ? rng.int(18, 40) : Math.max(2, Math.round(Math.log2(zec + 2) * 1.6 + rng.int(0, 2)))) : rng.int(1, 6);
    if (kind === 'shielding') shielded += zec;
    if (kind === 'deshielding') shielded = Math.max(0, shielded - zec);
    n++;
    return { type: 'tx', id: 'sim-' + seed + '-' + n, kind, zec: kind === 'shielded' ? null : zec, actions, t, sizeHint: zec };
  }

  return {
    mode: 'simulated',
    get time() { return now; },
    get height() { return height; },
    get pool() { return { shieldedZec: shielded, supplyZec: supply }; },
    advance(dt) {
      const end = now + dt;
      const events = [];
      while (true) {
        const tNext = Math.min(nextTx, nextBlock);
        if (tNext > end) break;
        if (nextTx <= nextBlock) {
          events.push(makeTx(nextTx));
          nextTx += rng.exp(60 / txPerMinute);
        } else {
          height++;
          supply += 1.5625; // block subsidy after the 2024 halving
          events.push({ type: 'block', height, t: nextBlock, txCount: rng.int(4, 60) });
          events.push({ type: 'pool', shieldedZec: shielded, supplyZec: supply, t: nextBlock });
          nextBlock += BLOCK_SECONDS * (0.6 + rng.float(0, 0.8));
        }
      }
      now = end;
      return events;
    },
  };
}

/**
 * The feed the site uses. mode 'auto' tries the live endpoint and silently falls back to the
 * simulation (and says so). `onEvent` receives normalised events.
 */
export function createFeed({ mode = 'auto', endpoint = '/api/zcash', seed = 'alley', onEvent = () => {}, fetchImpl = globalThis.fetch, pollMs = 15000 } = {}) {
  const sim = createSimulation({ seed });
  const seen = new Set();
  let live = false, timer = null, stopped = false;

  async function poll() {
    try {
      const res = await fetchImpl(endpoint, { headers: { accept: 'application/json' } });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const events = normalizePayload(await res.json());
      if (!live) { live = true; onEvent({ type: 'status', mode: 'live', note: 'Live Zcash data' }); }
      for (const e of events) {
        if (e.type === 'tx') { if (seen.has(e.id)) continue; seen.add(e.id); }
        onEvent(e);
      }
    } catch (err) {
      if (live || mode === 'live') onEvent({ type: 'status', mode: 'simulated', note: 'Live feed unreachable, showing simulated data' });
      live = false;
    }
    if (!stopped) timer = setTimeout(poll, pollMs);
  }

  if (mode === 'sim' || !fetchImpl) onEvent({ type: 'status', mode: 'simulated', note: 'Simulated Zcash data' });
  else { onEvent({ type: 'status', mode: 'simulated', note: 'Connecting… showing simulated data meanwhile' }); poll(); }

  return {
    get live() { return live; },
    /** Call every frame with dt in seconds. Feeds simulated events whenever live data isn't flowing. */
    tick(dt) { if (!live) for (const e of sim.advance(dt)) onEvent(e); },
    sim,
    stop() { stopped = true; clearTimeout(timer); },
  };
}

/** How big a raccoon should be for a tx. Uses only what's public: visible ZEC, or tx size for shielded. */
export function raccoonSize(tx) {
  if (tx.kind === 'shielded') {
    const a = tx.actions || 2;
    return { scale: Math.min(1.9, 0.75 + Math.log2(a) * 0.17), whale: a >= 18 };
  }
  const z = tx.zec || 0;
  return { scale: Math.min(1.9, 0.72 + Math.log10(z + 1) * 0.3), whale: z >= 1000 };
}
