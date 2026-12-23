// Panda Card: the collectible version of your raccoon, designed as a Solana compressed NFT
// (Metaplex Bubblegum). This builds the off-chain JSON (Metaplex Token Metadata standard).
import { generateRaccoon, COMBINATIONS } from './raccoon.js';

export const COLLECTION = {
  name: 'Trash Pandas: Panda Cards',
  symbol: 'PANDA',
  sellerFeeBasisPoints: 0, // no royalties on a meme. Founder can change before launch.
  externalUrl: 'https://trashpandas.example', // TODO: replace with the real domain at launch
};

/**
 * Metaplex-standard metadata for one Panda Card.
 * @param {object|string} raccoonOrSeed  a raccoon from generateRaccoon, or a seed
 * @param {object} opts  { imageUrl, animationUrl, owner }
 */
export function pandaCardMetadata(raccoonOrSeed, opts = {}) {
  const r = typeof raccoonOrSeed === 'object' ? raccoonOrSeed : generateRaccoon(raccoonOrSeed);
  const image = opts.imageUrl ?? `${COLLECTION.externalUrl}/cards/${r.id}.png`;
  return {
    name: `${r.name} #${r.number}`.slice(0, 32), // on-chain name limit is 32 bytes
    symbol: COLLECTION.symbol,
    description: `${r.personality} trash panda. Favourite snack: ${r.snack}. "${r.catchphrase}" One of ${COMBINATIONS.toLocaleString('en-US')} possible raccoons. Just for fun: no value promised.`,
    image,
    animation_url: opts.animationUrl,
    external_url: `${COLLECTION.externalUrl}/#raccoon-${encodeURIComponent(r.seed)}`,
    seller_fee_basis_points: COLLECTION.sellerFeeBasisPoints,
    attributes: [
      { trait_type: 'Fur', value: r.fur.name },
      { trait_type: 'Mask', value: r.mask.name },
      { trait_type: 'Hat', value: r.hat.name },
      { trait_type: 'Accessory', value: r.accessory.name },
      { trait_type: 'Personality', value: r.personality },
      { trait_type: 'Favourite Snack', value: r.snack },
      { trait_type: 'Rarity', value: r.rarityName },
      { trait_type: 'Chonk', value: Math.round(r.chonk * 100), display_type: 'boost_percentage' },
      { trait_type: 'Seed', value: r.seed },
    ],
    properties: {
      category: 'image',
      files: [{ uri: image, type: 'image/png' }],
    },
  };
}

/** The on-chain part of a Bubblegum mint (what goes into mintToCollectionV1's metadata arg). */
export function bubblegumMintArgs(raccoonOrSeed, { uri, collectionMint, creator }) {
  const md = pandaCardMetadata(raccoonOrSeed);
  return {
    name: md.name,
    symbol: md.symbol,
    uri,
    sellerFeeBasisPoints: md.seller_fee_basis_points,
    collection: { key: collectionMint, verified: false },
    creators: creator ? [{ address: creator, verified: false, share: 100 }] : [],
  };
}
