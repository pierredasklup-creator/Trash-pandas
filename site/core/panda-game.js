// "Find the Panda": a shell game you cannot win, on purpose.
//
// The trick is the same one the Zcash shielded pool uses: when your raccoon dives in, the game
// forgets the link between "who went in" and "who came out". There is no hidden answer key.
// The code literally has nothing to compare your guess against, so a guess can never be "right".
import { makeRng } from './rng.js';
import { generateRaccoon } from './raccoon.js';

export const MISS_LINES = [
  "Wrong. Also right. Also nobody knows. That's the whole point.",
  "The dumpster doesn't keep receipts. Zero-knowledge means zero gossip.",
  "Every raccoon came out with a brand-new mask. Your raccoon's old mask was shredded on the way in.",
  "The dumpster only checked one thing: 'is this a real raccoon, not a clone?' It never asked who.",
  "More raccoons in the dumpster = better hiding for everyone. You just met the anonymity set.",
  "Even we don't know which one is yours. We checked. There's nothing to check.",
  "Your guess was a perfectly good guess. The maths just doesn't care.",
  "In a shielded pool, 'which one went where' simply isn't written down anywhere.",
  "That raccoon has never seen you before in its life. Allegedly.",
  "The proof said 'valid'. It did not say 'and here's my home address'.",
  "Unlinkable: fancy word for 'good luck with that'.",
  "Your raccoon is out there. Living its best, most private life.",
  "Odds of finding it: 1 in everyone. And everyone keeps joining.",
  "The new mask came with new fur dye. And a new hat. And a new attitude.",
];

export const PHASES = ['pick', 'dive', 'shuffle', 'guess', 'result'];

/**
 * Create a round. `seed` makes the line-up reproducible; `bins` is how many raccoons line up.
 */
export function createRound({ seed = Date.now(), bins = 5, tries = 0 } = {}) {
  const rng = makeRng('round/' + seed);
  const lineup = Array.from({ length: bins }, (_, i) => generateRaccoon(`lineup/${seed}/${i}`));
  return {
    seed, bins, tries,
    phase: 'pick',
    lineup,            // the raccoons you can choose from
    chosen: null,      // index into lineup (only known BEFORE the dive)
    yours: null,       // your raccoon's public card (name etc.), for the fail card
    poolSize: rng.int(40, 120), // raccoons already rummaging in the dumpster
    strangers: 0,      // raccoons that joined during the shuffle (shielded txs)
    emerged: [],       // raccoons that pop out: fresh masks, no link to anyone
    guess: null,
    result: null,
  };
}

export function pickRaccoon(round, index) {
  if (round.phase !== 'pick') throw new Error('You can only pick before the dive.');
  if (!Number.isInteger(index) || index < 0 || index >= round.bins) throw new Error('No raccoon there.');
  return { ...round, phase: 'dive', chosen: index, yours: round.lineup[index] };
}

/**
 * The dive. Your raccoon becomes a secret note inside the pool. The game *drops* `chosen`:
 * after this point no field in the round links you to anything. (Tests check this.)
 */
export function dive(round) {
  if (round.phase !== 'dive') throw new Error('Pick a raccoon first.');
  return { ...round, phase: 'shuffle', chosen: null, poolSize: round.poolSize + 1 };
}

/**
 * The shuffle, driven by shielded transactions (real or simulated). Each one adds strangers.
 * Then `bins` raccoons pop out of the bins, each with a freshly generated look.
 */
export function shuffle(round, shieldedTxCount = 3) {
  if (round.phase !== 'shuffle') throw new Error('Nothing to shuffle yet.');
  const n = Math.max(0, Math.floor(shieldedTxCount));
  const rng = makeRng(`shuffle/${round.seed}/${n}`);
  const strangers = round.strangers + n * rng.int(1, 3);
  const emerged = Array.from({ length: round.bins }, (_, i) =>
    generateRaccoon(`emerge/${round.seed}/${i}/${rng.next().toString(36).slice(2)}`));
  return { ...round, phase: 'guess', strangers, poolSize: round.poolSize + strangers, emerged };
}

/** How many raccoons yours could be. 1 / this = your "odds", which only get worse. */
export function anonymitySet(round) {
  return round.poolSize;
}

/**
 * Make a guess. There is no answer to compare it to, so `found` is always false.
 * Returns the funny reason line and the stats for the fail card.
 */
export function guess(round, index) {
  if (round.phase !== 'guess') throw new Error('Wait for the raccoons to pop out.');
  if (!Number.isInteger(index) || index < 0 || index >= round.bins) throw new Error('No raccoon there.');
  const tries = round.tries + 1;
  const line = MISS_LINES[(Math.abs(hashIndex(round.seed, tries))) % MISS_LINES.length];
  const set = anonymitySet(round);
  const result = {
    found: false,
    line,
    tries,
    anonymitySet: set,
    odds: `1 in ${set.toLocaleString('en-US')}`,
    shareText: `I tried to find my raccoon in the Zcash dumpster. 1 in ${set} odds. The panda is gone. 🦝 #TrashPandas`,
  };
  return { ...round, phase: 'result', guess: index, tries, result };
}

function hashIndex(seed, n) {
  const s = String(seed) + ':' + n;
  let h = 7;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return h;
}

/** The global scoreboard. It's a constant, and it's honest. */
export const TIMES_ANYONE_FOUND_THE_PANDA = 0;
