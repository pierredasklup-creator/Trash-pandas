import test from 'node:test';
import assert from 'node:assert/strict';
import { pandaCardMetadata, bubblegumMintArgs } from '../site/core/card.js';

test('panda card metadata follows the Metaplex shape', () => {
  const md = pandaCardMetadata('wallet-1', { imageUrl: 'https://x/y.png' });
  for (const k of ['name', 'symbol', 'description', 'image', 'attributes', 'properties']) assert.ok(k in md, k);
  assert.ok(Buffer.byteLength(md.name) <= 32);
  assert.equal(md.symbol, 'PANDA');
  assert.ok(md.attributes.find((a) => a.trait_type === 'Mask'));
  assert.deepEqual(pandaCardMetadata('wallet-1', { imageUrl: 'https://x/y.png' }), md);
});

test('bubblegum args carry the uri and collection', () => {
  const a = bubblegumMintArgs('w', { uri: 'https://m/1.json', collectionMint: 'Coll111', creator: 'Me111' });
  assert.equal(a.uri, 'https://m/1.json');
  assert.equal(a.collection.key, 'Coll111');
  assert.equal(a.creators[0].share, 100);
});
