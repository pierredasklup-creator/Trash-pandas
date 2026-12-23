// The raccoon generator. Deterministic: generateRaccoon("same seed") always returns the same raccoon.
import { hashString, makeRng } from './rng.js';

export const FURS = [
  { id: 'alley-grey', name: 'Alley Grey', base: '#8a8fa3', dark: '#4b4f60', light: '#d9dbe4', w: 30 },
  { id: 'smoky', name: 'Smoky', base: '#6d6874', dark: '#3a3540', light: '#c9c3cc', w: 20 },
  { id: 'caramel', name: 'Caramel', base: '#a8805f', dark: '#5e4331', light: '#ecd9c4', w: 14 },
  { id: 'storm', name: 'Storm Blue', base: '#6f86a6', dark: '#38475e', light: '#d2dceb', w: 12 },
  { id: 'cinnamon', name: 'Cinnamon', base: '#b0644a', dark: '#5f2f22', light: '#f1cdbb', w: 9 },
  { id: 'moonlight', name: 'Moonlight', base: '#c7c9d6', dark: '#6c6f82', light: '#f6f6fa', w: 7 },
  { id: 'midnight', name: 'Midnight', base: '#3f4258', dark: '#1c1d2a', light: '#9b9fb8', w: 5 },
  { id: 'golden', name: 'Golden Ⓩ', base: '#d9a83e', dark: '#7a5714', light: '#fbe7b0', w: 3 },
];

// Every mask hides the same thing: which raccoon you are.
export const MASKS = [
  { id: 'bandit', name: 'Classic Bandit', color: '#1b1b26', w: 22 },
  { id: 'domino', name: 'Domino', color: '#e2324f', w: 12 },
  { id: 'luchador', name: 'Luchador', color: '#2c6cf0', w: 9 },
  { id: 'shades', name: 'Heart Shades', color: '#ff4fa3', w: 9 },
  { id: 'ninja', name: 'Ninja Wrap', color: '#2b2f3a', w: 8 },
  { id: 'star', name: 'Starlight', color: '#f4b728', w: 7 },
  { id: 'visor', name: 'Cyber Visor', color: '#25e4c9', w: 7 },
  { id: 'opera', name: 'Opera Mask', color: '#f2f0ea', w: 6 },
  { id: 'monocle', name: 'Monocle + Mask', color: '#1b1b26', w: 6 },
  { id: 'sleep', name: 'Sleep Mask', color: '#8f6cff', w: 5 },
  { id: 'disco', name: 'Disco Glitter', color: '#c0c6d8', w: 5 },
  { id: 'zorro', name: 'Midnight Zorro', color: '#111018', w: 4 },
];

export const HATS = [
  { id: 'none', name: 'No Hat', w: 22 },
  { id: 'beanie', name: 'Beanie', w: 12 },
  { id: 'cap', name: 'Backwards Cap', w: 10 },
  { id: 'tophat', name: 'Top Hat', w: 7 },
  { id: 'bucket', name: 'Bucket Hat', w: 8 },
  { id: 'party', name: 'Party Cone', w: 7 },
  { id: 'chef', name: 'Chef Hat', w: 6 },
  { id: 'beret', name: 'Beret', w: 7 },
  { id: 'propeller', name: 'Propeller Cap', w: 6 },
  { id: 'hardhat', name: 'Hard Hat', w: 6 },
  { id: 'cowboy', name: 'Cowboy Hat', w: 5 },
  { id: 'halo', name: 'Halo', w: 3 },
  { id: 'lid', name: 'Trash Can Lid', w: 5 },
];

export const ACCESSORIES = [
  { id: 'none', name: 'Nothing (travels light)', w: 18 },
  { id: 'scarf', name: 'Cozy Scarf', w: 12 },
  { id: 'bowtie', name: 'Bow Tie', w: 10 },
  { id: 'zchain', name: 'Ⓩ Chain', w: 7 },
  { id: 'backpack', name: 'Snack Backpack', w: 9 },
  { id: 'flashlight', name: 'Flashlight', w: 7 },
  { id: 'fishbone', name: 'Fish Bone', w: 8 },
  { id: 'headphones', name: 'Headphones', w: 8 },
  { id: 'cape', name: 'Tiny Cape', w: 6 },
  { id: 'umbrella', name: 'Umbrella', w: 6 },
  { id: 'pizza', name: 'Pizza Slice', w: 7 },
  { id: 'balloon', name: 'Balloon', w: 4 },
];

export const PERSONALITIES = [
  'Sneaky', 'Dramatic', 'Sleepy', 'Polite', 'Chaotic', 'Philosophical', 'Snack-motivated', 'Overconfident',
  'Shy', 'Fancy', 'Paranoid (correctly)', 'Cheerful', 'Mysterious', 'Clumsy', 'Grumpy', 'Romantic',
  'Very Online', 'Zen', 'Theatrical', 'Suspiciously Calm',
];

export const SNACKS = [
  'cold pizza crusts', 'half a burrito', 'grapes (judging you)', 'day-old croissants', 'a whole rotisserie chicken',
  'fortune cookies', 'nachos, unclear origin', 'bagel ends', 'mystery noodles', 'the good banana', 'birthday cake (not his)',
  'french fries from 2019', 'one perfect donut', 'sushi rice', 'cereal dust',
];

const FIRST = [
  'Bandit', 'Rocco', 'Mabel', 'Ziggy', 'Pickles', 'Noodle', 'Gus', 'Juniper', 'Waffles', 'Dumpy', 'Biscuit', 'Lola',
  'Mortimer', 'Pepper', 'Sir Reginald', 'Tater', 'Clementine', 'Bruno', 'Olive', 'Mochi', 'Hank', 'Peaches', 'Socks',
  'Fig', 'Barnaby', 'Truffle', 'Dot', 'Cosmo', 'Nugget', 'Velma', 'Ricky', 'Gnocchi', 'Pip', 'Marge', 'Taco', 'Zelda',
  'Otis', 'Beans', 'Lulu', 'Chester',
];
const LAST = [
  'McTrash', 'Binsworth', 'Lidley', 'von Dumpster', 'Snackwell', 'Rummage', 'Canfield', 'Crumbs', 'Alleyway', 'Moonpaw',
  'Trashbottom', 'Peelington', 'Ratcliffe-Not-A-Rat', 'Nightshift', 'Wheelie', 'Scraps', 'Sneakerton', 'Lidsworth',
  'Gutterball', 'Nullifier', 'Commitment', 'Shieldsworth', 'Rainwater', 'Steamvent', 'Bagsby',
];
const TITLES = ['', '', '', '', 'Lil ', 'Big ', 'Captain ', 'Doctor ', 'Agent ', 'Professor ', 'DJ ', 'Madame ', 'The Honorable '];

const CATCHPHRASES = [
  "You didn't see me. Literally, you can't.",
  'I only steal snacks. And hearts.',
  'Receipts? Never heard of her.',
  'Same raccoon, new mask, who dis.',
  'My privacy is none of your business.',
  'I came for the pizza. I stayed for the zero knowledge.',
  'Linked? Me? Impossible.',
  'Every lid is a door if you believe.',
  'Trash is temporary. Privacy is forever.',
  'I can neither confirm nor deny the croissant.',
  'Dumpster in, mystery out.',
  "If you can find me, you're wrong.",
  'Some call it garbage. I call it a pool.',
  'The mask stays on.',
  'Ask me nothing, I will tell you nothing, politely.',
  'Born to rummage. Forced to network.',
];

export const RARITIES = [
  { id: 'common', name: 'Common', min: 0 },
  { id: 'uncommon', name: 'Uncommon', min: 41 },
  { id: 'rare', name: 'Rare', min: 45 },
  { id: 'epic', name: 'Epic', min: 50 },
  { id: 'legendary', name: 'Legendary', min: 54 },
];

const pick = (rng, list) => rng.weighted(list);

// Rarity score: the rarer each trait (by weight), the higher the score.
function rarityOf(parts) {
  let score = 0;
  for (const [list, item] of parts) {
    const total = list.reduce((s, x) => s + x.w, 0);
    score += Math.round(-Math.log2(item.w / total) * 3.2);
  }
  let r = RARITIES[0];
  for (const x of RARITIES) if (score >= x.min) r = x;
  return { score, rarity: r };
}

/** Total number of distinct look combinations (fur × mask × hat × accessory × personality). */
export const COMBINATIONS = FURS.length * MASKS.length * HATS.length * ACCESSORIES.length * PERSONALITIES.length;

/**
 * Generate a raccoon from any seed (a wallet address, a name, "rotd:2026-12-23", a number...).
 * Pure and deterministic.
 */
export function generateRaccoon(seed) {
  const key = String(seed);
  const id = hashString('trash-pandas/v1/' + key);
  const rng = makeRng(id);
  const fur = pick(rng, FURS);
  const mask = pick(rng, MASKS);
  const hat = pick(rng, HATS);
  const accessory = pick(rng, ACCESSORIES);
  const personality = rng.pick(PERSONALITIES);
  const snack = rng.pick(SNACKS);
  const name = (rng.pick(TITLES) + rng.pick(FIRST) + ' ' + rng.pick(LAST)).trim();
  const catchphrase = rng.pick(CATCHPHRASES);
  const chonk = Math.round(rng.float(0, 1) * 100) / 100; // 0 = noodle, 1 = round boi
  const tailRings = rng.int(4, 6);
  const eyeShine = rng.pick(['#ffffff', '#fff4c2', '#c8fff6']);
  const { score, rarity } = rarityOf([[FURS, fur], [MASKS, mask], [HATS, hat], [ACCESSORIES, accessory]]);
  const number = (id % 9000) + 1000;
  return {
    seed: key, id, number,
    name, personality, snack, catchphrase,
    fur, mask, hat, accessory,
    chonk, tailRings, eyeShine,
    rarity: rarity.id, rarityName: rarity.name, rarityScore: score,
  };
}

/** Today's Raccoon of the Day, by the viewer's local date (YYYY-MM-DD). */
export function raccoonOfTheDay(dateStr) {
  return generateRaccoon('rotd:' + dateStr);
}

/** Local date as YYYY-MM-DD (never toISOString, which is UTC). */
export function localDateString(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** Same raccoon with a different mask (and hat): what pops out of a bin. Fully re-randomised. */
export function remask(raccoon, salt) {
  return generateRaccoon(raccoon.seed + '/remask/' + salt);
}
