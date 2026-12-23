# Panda Cards: mint design (Solana compressed NFTs)

A Panda Card is a raccoon from the generator (`site/core/raccoon.js`) minted as a **compressed NFT**
with Metaplex **Bubblegum**. Compressed NFTs cost a tiny fraction of a cent each to mint, so the
whole community can collect raccoons without it being a money thing.

## What makes a card

| Piece | Where it comes from |
|---|---|
| The raccoon | `generateRaccoon(seed)`: deterministic. Same seed → same raccoon on every device, forever. |
| Seed | The minter's wallet address (one "native" raccoon per wallet), or a text seed they typed. |
| Image | `raccoonCardSVG(r)` rendered to a 1024×1280 PNG (server-side, headless Chromium) and uploaded to Arweave/Irys. |
| Off-chain JSON | `pandaCardMetadata(r, { imageUrl })` in `site/core/card.js`. Example: `example-metadata.json`. |
| On-chain leaf | `bubblegumMintArgs(r, { uri, collectionMint })`: name ≤ 32 bytes, symbol `PANDA`, 0% royalties. |

## Accounts to create once (founder, at launch)

1. **Collection NFT** (a normal Metaplex Core/Token-Metadata NFT) named "Trash Pandas: Panda Cards".
2. **Merkle tree** for Bubblegum. Suggested: `maxDepth 20, maxBufferSize 64, canopyDepth 14`
   → room for ~1,048,576 cards. Cost: a few SOL of rent, paid once. Smaller trees are cheaper; you can
   make more trees later.
3. A **mint authority** keypair kept on the server (or use a tree delegate). Never in the website.

## Mint flow

```
user picks a seed  →  site shows the card (already built)
user taps "Mint"   →  POST /api/mint { seed, wallet }      (server)
server             →  renders PNG, uploads image + JSON (Irys/Arweave)
server             →  mintToCollectionV1(leafOwner = user wallet, metadata = bubblegumMintArgs(...))
server             →  returns the asset id; site shows "Minted! 🦝"
```

Rules worth keeping:
- **One native raccoon per wallet** (seed = wallet address). Text-seed raccoons can be minted too, but
  each seed only once (keep a `seed → assetId` table so nobody mints the same raccoon twice).
- **Free or near-free** mint. If you charge anything, keep it tiny and say exactly what it covers.
- $TRASH holders unlock extra skins: the server checks the holder's balance before allowing those traits.
- Never ask users for seed phrases or private keys. Wallets sign transactions; that's all.

## Reference code (not run in this repo: needs a funded keypair and RPC)

```js
import { createUmi } from '@metaplex-foundation/umi-bundle-defaults';
import { mplBubblegum, mintToCollectionV1 } from '@metaplex-foundation/mpl-bubblegum';
import { keypairIdentity, publicKey } from '@metaplex-foundation/umi';
import { bubblegumMintArgs } from '../site/core/card.js';

const umi = createUmi(process.env.SOLANA_RPC).use(mplBubblegum());
umi.use(keypairIdentity(umi.eddsa.createKeypairFromSecretKey(SECRET_KEY_BYTES)));

export async function mintPandaCard({ seed, owner, uri }) {
  const args = bubblegumMintArgs(seed, { uri, collectionMint: process.env.COLLECTION_MINT });
  return mintToCollectionV1(umi, {
    leafOwner: publicKey(owner),
    merkleTree: publicKey(process.env.MERKLE_TREE),
    collectionMint: publicKey(process.env.COLLECTION_MINT),
    metadata: { ...args, collection: { key: publicKey(process.env.COLLECTION_MINT), verified: false }, creators: [] },
  }).sendAndConfirm(umi);
}
```

Check the Metaplex Bubblegum docs for the current API before launch; the shape above is the design,
and it's the part a Solana developer should verify and wire up.
