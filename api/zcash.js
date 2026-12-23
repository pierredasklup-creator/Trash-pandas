// Vercel serverless function: GET /api/zcash
// A tiny proxy that fetches public Zcash data and returns the shape site/core/feed.js expects.
// Browsers can't call most explorers directly (CORS, rate limits), so the site calls this instead.
//
// Source: Blockchair's public Zcash API. Set BLOCKCHAIR_KEY in Vercel for higher rate limits.
// NOTE: field names follow Blockchair's documented Zcash schema; verify once on deploy
// (README → "Going live"). If anything fails, the site falls back to the simulation and says so.

export default async function handler(req, res) {
  const key = process.env.BLOCKCHAIR_KEY ? `?key=${process.env.BLOCKCHAIR_KEY}` : '';
  const keyAmp = process.env.BLOCKCHAIR_KEY ? `&key=${process.env.BLOCKCHAIR_KEY}` : '';
  try {
    const [statsR, memR] = await Promise.all([
      fetch(`https://api.blockchair.com/zcash/stats${key}`),
      fetch(`https://api.blockchair.com/zcash/mempool/transactions?limit=50${keyAmp}`),
    ]);
    if (!statsR.ok) throw new Error('stats ' + statsR.status);
    const stats = (await statsR.json()).data ?? {};
    const mem = memR.ok ? (await memR.json()).data ?? [] : [];
    const payload = {
      block: { height: stats.best_block_height ?? stats.blocks, time: stats.best_block_time, txCount: stats.transactions_24h ? Math.round(stats.transactions_24h / 1152) : 0 },
      // Shielded pool size: set ZCASH_SHIELDED_ZEC from a trusted source if Blockchair doesn't expose it.
      pool: {
        shieldedZec: Number(process.env.ZCASH_SHIELDED_ZEC) || (stats.shielded_value ?? 0) / 1e8 || null,
        supplyZec: (stats.circulation ?? 0) / 1e8 || null,
      },
      mempool: mem,
    };
    res.setHeader('cache-control', 's-maxage=10, stale-while-revalidate=30');
    res.status(200).json(payload);
  } catch (e) {
    res.status(502).json({ error: 'upstream unavailable', detail: String(e.message || e) });
  }
}
