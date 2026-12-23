# 🦝 TRASH PANDAS

> Every private Zcash transaction is a raccoon diving into a dumpster and coming out somewhere else
> with a new mask, and nobody can ever tell which raccoon is which.

A fun, meme-style website (launching on Solana, inspired by Zcash) with:

- **The Alley**: a live cartoon back alley at night. Every Zcash transaction spawns a raccoon.
  Masked raccoons (private, "shielded" transactions) dive into the big green dumpster, which is the
  Zcash shielded pool; raccoons with new masks pop out of other bins. Mask-less raccoons (public, "transparent"
  transactions) trip over cans in full view. Big transactions get big raccoons, and whales get a tiny crown.
  Every new Zcash block is a garbage truck rumbling past. Click raccoons and the dumpster: they react.
- **The scroll film**: a short cartoon you play by scrolling.
- **Find the Panda**: a shell game you can never win. The counter of "times anyone has found the panda"
  is 0, honestly and forever. Every miss explains why, with a joke. Shareable fail cards.
- **Make your raccoon**: type anything and get your raccoon. Same words, same raccoon, every time
  (299,520 looks), shown as a **Panda Card**.
- **Raccoon of the Day + gallery**, **How the dumpster works** (Zcash privacy explained with garbage),
  **$TRASH**, roadmap, FAQ and disclaimers.
- **Trailer**: a 45-second trailer plus square and vertical clips for X / TikTok / Reels.

Sound is off by default (button in the top bar). Reduced-motion settings are respected.

---

## Demo vs. real: what's what

| Thing | Status today |
|---|---|
| Website, art, animation, game, raccoon maker, gallery | ✅ Done and working |
| Alley data | ✅ **Live** on the Vercel site (https://trash-pandas-kappa.vercel.app): real block height and real mempool transactions through `api/zcash.js`, checked on 23 Dec 2026. The Claude preview stays on the simulation and says so. If the proxy ever fails, the site falls back to the simulation automatically. |
| Trash level (shielded ZEC) | 🟡 Still an estimate, labelled "(est.)" in live mode: the free data source doesn't report the shielded pool. Set `ZCASH_SHIELDED_ZEC` and `ZCASH_SUPPLY_ZEC` in Vercel (Project → Settings → Environment Variables) to show real numbers. |
| Find the Panda counter "0" | ✅ Real. The game literally can't be won (see `site/core/panda-game.js`). "Your tries" is counted on each visitor's device. |
| Panda Card minting | 🟡 Designed (`solana/PANDA-CARDS.md`, metadata builder in `site/core/card.js`). The mint button says "at launch". Needs a Solana dev to wire up. |
| $TRASH token | 🔴 Not created. The site says "no contract address yet" on purpose. |

## How to launch (non-technical version)

1. **Put the site online**: ✅ done. The GitHub repo is linked to the Vercel project `trash-pandas`,
   so every push to `main` redeploys the site by itself. There's no build step.
2. **Check the live alley**: open your site; the badge top-right should flip to "Live Zcash data".
   If it stays on "Simulated data", the data proxy needs a look (ask a dev to open `/api/zcash`).
   Optional: add a `BLOCKCHAIR_KEY` environment variable in Vercel for higher rate limits.
3. **Replace placeholders**: the domain in `site/core/card.js` (`externalUrl`) and the footer text.
4. **Post the trailer**: files in `site/media/`.
5. **Panda Cards & $TRASH**: when you're ready, hand `solana/PANDA-CARDS.md` to a Solana developer.

### Launch checklist

- [x] Deploy to Vercel
- [ ] Open the site on a phone and a laptop
- [ ] Alley badge says "Live Zcash data" on the real domain (or you're happy launching on simulation)
- [ ] Set `ZCASH_SHIELDED_ZEC` and `ZCASH_SUPPLY_ZEC` (or wire a real source) so the trash level is accurate
- [ ] Replace `trashpandas.example` in `site/core/card.js` with your domain
- [ ] Have someone who isn't you play Find the Panda and make a raccoon
- [ ] Post `clip-vertical.mp4` (TikTok/Reels) and `clip-square.mp4` (X) with the link
- [ ] Before $TRASH: decide supply, launch method and liquidity, and publish **one** official contract address
- [ ] Keep the honest bits: "meme, not financial advice", "no contract address yet", "not affiliated with Zcash orgs"
- [ ] Before Panda Cards: a Solana dev wires the mint (see `solana/PANDA-CARDS.md`), test on devnet first

## Media files (`site/media/`)

| File | What |
|---|---|
| `trailer.mp4` | 45s, 1920×1080, with soundtrack (synthesised: rain, lo-fi beat, cans, lid slams, chirps) |
| `trailer-nosound.mp4` | Same, silent |
| `clip-square.mp4` / `-nosound` | 15s, 1080×1080, loops cleanly, for X |
| `clip-vertical.mp4` / `-nosound` | 19s, 1080×1920, for TikTok / Reels / Shorts |
| `poster.jpg` | Video poster frame |

The site's trailer player starts muted, with a "Turn sound on" button.

## For developers

```
site/                 the website (static: open index.html via any static server)
  core/               pure logic, shared by site, tests and trailer
    rng.js            seeded randomness
    raccoon.js        the deterministic raccoon generator
    panda-game.js     Find the Panda rules (unwinnable by design: the dive drops the link)
    feed.js           Zcash feed adapter: live (via /api/zcash) + deterministic simulation fallback
    card.js           Panda Card metadata (Metaplex JSON) + Bubblegum mint args
  js/                 art (SVG character system), alley engine, scroll film, game UI, sound synth
api/zcash.js          Vercel function: fetches public Zcash data, returns what feed.js expects
trailer/              trailer.html (frame-exact scenes) + render.mjs (Playwright → ffmpeg)
solana/               Panda Card mint design + example metadata
tests/                node:test suites
```

- Run tests: `npm test` (26 tests: generator, game, feed, card metadata)
- Run locally: `python3 -m http.server 8765` in the repo root, open `http://localhost:8765/site/`
- Re-render videos: with that server running, `node trailer/render.mjs all` (needs Playwright + ffmpeg)

Key design choices:
- **Determinism everywhere.** Raccoons, the simulation and the alley are seeded, so the trailer is
  rendered by the same engine as the live site, frame by frame.
- **Honest privacy.** Masked raccoons never show an amount. Size comes only from public info: visible ZEC for
  transparent and shielding/deshielding transactions, and transaction size (number of actions) for fully shielded ones.
- **The game can't cheat or be cheated.** `dive()` sets `chosen = null`; emerged raccoons don't depend on
  your pick (there's a test for that). There's no answer key to leak.
- **Changing the generator changes every raccoon.** If you edit trait lists in `raccoon.js`, bump the
  `trash-pandas/v1/` prefix to `v2` and treat it as a new collection.

## Disclaimers

Fan-made meme project. Not affiliated with Electric Coin Co., the Zcash Foundation, Shielded Labs or
Solana. $TRASH is a meme with no promised value; nothing here is financial advice. Find the Panda is free,
with no money in and no prizes out. The raccoons only steal snacks.
