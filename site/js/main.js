// TRASH PANDAS: wires the alley, the film, the game, the maker and the gallery together.
import { createFeed } from '../core/feed.js';
import { generateRaccoon, raccoonOfTheDay, localDateString, COMBINATIONS, HATS, ACCESSORIES, MASKS, FURS } from '../core/raccoon.js';
import { pandaCardMetadata } from '../core/card.js';
import { createAlley } from './alley.js';
import { createFilm, BEATS } from './film.js';
import { createGame } from './game-ui.js';
import { createSound } from './sound.js';
import { raccoonSVG, raccoonCardSVG, dumpsterSVG, binSVG, wordmarkSVG, esc } from './art.js';

{
  const $ = (s) => document.querySelector(s);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const storage = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
  };
  const sound = createSound();

  /* ---------- wordmarks ---------- */
  $('#wordmark').innerHTML = wordmarkSVG();
  $('#footWm').innerHTML = wordmarkSVG({ glow: false });

  /* ---------- sound toggle ---------- */
  const sndBtn = $('#snd');
  sndBtn.addEventListener('click', async () => {
    const on = await sound.toggle();
    sndBtn.setAttribute('aria-pressed', String(on));
    sndBtn.setAttribute('aria-label', on ? 'Sound on. Turn sound off' : 'Sound off. Turn sound on');
    if (on) sound.play('chirp');
  });

  /* ---------- the live alley ---------- */
  const host = $('#alleyHost');
  let shieldedSeen = 0;
  let liveNow = false, realPool = false; // realPool: true once the live feed reports a real shielded-pool size
  const alley = createAlley(host, {
    seed: 'tonight-' + localDateString(),
    reduced,
    sound,
    leftPad: () => (innerWidth > 900 ? 0.3 : 0),
    onStats(s) {
      $('#sTonight').textContent = s.tonight.toLocaleString('en-US');
      $('#sMasked').textContent = s.tonight ? Math.round((s.masked / s.tonight) * 100) + '%' : '…';
      if (s.shieldedZec) $('#sLevel').textContent = (s.shieldedZec / 1e6).toFixed(2) + 'M ZEC' + (s.mode === 'live' && !realPool ? ' (est.)' : '');
      if (s.height) $('#sBlock').textContent = '#' + s.height.toLocaleString('en-US');
      const live = s.mode === 'live';
      $('#badge').classList.toggle('live', live);
      $('#badge span').textContent = live ? 'Live Zcash data' : 'Simulated data';
      $('#dataNote').textContent = live
        ? 'Live mode: each raccoon is a real Zcash transaction seen in the last few seconds. Masked amounts stay secret.'
        : 'Demo mode: the raccoons follow a believable simulation of Zcash traffic, not live transactions. Numbers are estimates.';
    },
    onTicker(t) { $('#ticker').textContent = t; },
  });
  // Live data only where our /api/zcash proxy exists (the deployed site). Previews use the simulation.
  const canLive = location.protocol.startsWith('http') && !/claude|localhost|127\.0\.0\.1|usercontent/.test(location.hostname);
  const feed = createFeed({
    mode: canLive ? 'auto' : 'sim',
    seed: 'tonight-' + localDateString(),
    onEvent(e) {
      if (e.type === 'status') liveNow = e.mode === 'live';
      if (e.type === 'pool' && liveNow) realPool = true;
      if (e.type === 'tx' && (e.kind === 'shielded' || e.kind === 'shielding')) shieldedSeen++;
      alley.handle(e);
    },
  });
  alley.handle({ type: 'pool', shieldedZec: feed.sim.pool.shieldedZec, supplyZec: feed.sim.pool.supplyZec });
  alley.handle({ type: 'block', height: feed.sim.height });
  alley.seedCrowd(4);

  let paused = false, alleyVisible = true;
  $('#pause').addEventListener('click', (e) => {
    paused = !paused;
    e.currentTarget.textContent = paused ? 'Play' : 'Pause';
    e.currentTarget.setAttribute('aria-pressed', String(paused));
  });
  new IntersectionObserver(([en]) => { alleyVisible = en.isIntersecting; }).observe(host);
  let lastW = host.clientWidth, lastH = host.clientHeight;
  const alleyRO = new ResizeObserver(() => {
    const w = host.clientWidth, h = host.clientHeight;
    if (Math.abs(w - lastW) > 40 || Math.abs(h - lastH) > 60) { lastW = w; lastH = h; alley.rebuild(); }
    else alley.resizeCanvas();
  });
  alleyRO.observe(host);

  /* ---------- the scroll film ---------- */
  const filmStage = $('#filmStage'), reel = $('#reel');
  let film = null, filmWide = null, filmVisible = false, beat = -1;
  function buildFilm() {
    const wide = filmStage.clientWidth / Math.max(1, filmStage.clientHeight) > 1.05;
    if (wide === filmWide && film) return;
    filmWide = wide;
    filmStage.innerHTML = '';
    film = createFilm(filmStage, { wide, idp: 'film' + (wide ? 'w' : 'n') + '-' });
  }
  $('#filmDots').innerHTML = BEATS.map(() => '<li></li>').join('');
  const dots = [...$('#filmDots').children];
  function filmProgress() {
    const r = reel.getBoundingClientRect();
    const span = r.height - innerHeight;
    return Math.max(0, Math.min(1, -r.top / Math.max(1, span)));
  }
  function setBeat(p) {
    let b = 0;
    BEATS.forEach((x, i) => { if (p >= x.at) b = i; });
    if (b === beat) return;
    beat = b;
    const cap = $('.film-cap');
    cap.classList.add('swap');
    setTimeout(() => {
      $('#capT').textContent = BEATS[b].title;
      $('#capX').textContent = BEATS[b].text;
      cap.classList.remove('swap');
    }, reduced ? 0 : 180);
    dots.forEach((d, i) => d.classList.toggle('on', i === b));
  }
  new IntersectionObserver(([en]) => { filmVisible = en.isIntersecting; if (filmVisible) buildFilm(); }).observe(reel);
  const filmRO = new ResizeObserver(() => { if (filmVisible) buildFilm(); });
  filmRO.observe(filmStage);

  /* ---------- Find the Panda ---------- */
  const game = createGame({ stage: $('#gameStage'), ui: $('#gameUi'), sound, shieldedCount: () => shieldedSeen, storage });
  let gameVisible = false;
  new IntersectionObserver(([en]) => { gameVisible = en.isIntersecting; }).observe($('#gameStage'));
  const gameRO = new ResizeObserver(() => game.relayout());
  gameRO.observe($('#gameStage'));

  /* ---------- trailer ---------- */
  const vid = $('#vid');
  $('#vSound').addEventListener('click', (e) => {
    vid.muted = !vid.muted;
    e.currentTarget.textContent = vid.muted ? 'Turn sound on' : 'Turn sound off';
    vid.play().catch(() => {});
  });
  new IntersectionObserver(([en]) => {
    if (en.isIntersecting && !reduced) vid.play().catch(() => {});
    else vid.pause();
  }, { threshold: 0.4 }).observe(vid);
  const clipIO = new IntersectionObserver((ens) => ens.forEach((en) => { if (en.isIntersecting && !reduced) en.target.play().catch(() => {}); else en.target.pause(); }), { threshold: 0.3 });
  document.querySelectorAll('.clip').forEach((c) => clipIO.observe(c));

  /* ---------- make your raccoon ---------- */
  $('#mCombos').textContent = COMBINATIONS.toLocaleString('en-US');
  let mood = 'sneaky';
  const seedIn = $('#mSeed');
  function traitLi(k, v) { return `<li><span>${esc(k)}</span>${esc(v)}</li>`; }
  function renderMaker() {
    const r = generateRaccoon(seedIn.value.trim() || 'anonymous');
    $('#mArt').innerHTML = raccoonCardSVG(r, { expression: mood, crown: r.rarity === 'legendary' });
    $('#mName').textContent = r.name;
    $('#mNo').textContent = '#' + r.number;
    $('#mRar').textContent = r.rarityName;
    $('#pcard').className = 'pcard r-' + r.rarity;
    $('#mQuote').textContent = '“' + r.catchphrase + '”';
    $('#mTraits').innerHTML = traitLi('Mask', r.mask.name) + traitLi('Hat', r.hat.name) + traitLi('Carrying', r.accessory.name) + traitLi('Fur', r.fur.name) + traitLi('Personality', r.personality) + traitLi('Favourite snack', r.snack);
    $('#mJson').textContent = JSON.stringify(pandaCardMetadata(r), null, 2);
  }
  seedIn.addEventListener('input', renderMaker);
  const SURPRISE = ['grandma', 'pizza rat', 'my landlord', 'vitalik\'s dog', 'zooko', 'gm', 'wen moon', 'dumpster fire', 'lil bin', 'nullifier', 'halving', 'the moon', 'sauce', 'raccoon city', 'banana', 'satoshi\'s cat'];
  $('#mRoll').addEventListener('click', () => {
    seedIn.value = SURPRISE[Math.floor(Math.random() * SURPRISE.length)] + ' ' + Math.floor(Math.random() * 999);
    renderMaker();
    sound.play('pop');
  });
  $('#mMoods').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    mood = b.dataset.x;
    for (const x of $('#mMoods').children) x.setAttribute('aria-pressed', String(x === b));
    renderMaker();
    sound.play('chirp');
  });
  $('#mCopy').addEventListener('click', async (e) => {
    try { await navigator.clipboard.writeText($('#mJson').textContent); e.target.textContent = 'Copied'; } catch { e.target.textContent = 'Select and copy'; }
    setTimeout(() => { e.target.textContent = 'Copy'; }, 1500);
  });
  renderMaker();

  /* ---------- Raccoon of the Day + gallery ---------- */
  const today = localDateString();
  const rotd = raccoonOfTheDay(today);
  $('#rArt').innerHTML = raccoonCardSVG(rotd, { expression: 'smug', crown: true });
  $('#rDate').textContent = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
  $('#rName').textContent = rotd.name;
  $('#rBio').textContent = `${rotd.personality}. Wears a ${rotd.mask.name.toLowerCase()} mask${rotd.hat.id !== 'none' ? ' and a ' + rotd.hat.name.toLowerCase() : ''}. Will trade anything for ${rotd.snack}. Motto: “${rotd.catchphrase}”`;
  let shown = 0;
  function addTiles(n) {
    const html = [];
    for (let i = 0; i < n; i++, shown++) {
      const r = generateRaccoon(`regular/${shown}`);
      html.push(`<button type="button" class="tile r-${r.rarity}" data-seed="regular/${shown}" aria-label="${esc(r.name)}, ${esc(r.rarityName)}. Open in the raccoon maker">${raccoonCardSVG(r, { expression: ['happy', 'smug', 'sneaky'][shown % 3], pad: 10 })}<b>${esc(r.name)}</b><small>${esc(r.rarityName)} · ${esc(r.mask.name)}</small></button>`);
    }
    $('#grid').insertAdjacentHTML('beforeend', html.join(''));
  }
  addTiles(12);
  $('#more').addEventListener('click', () => { addTiles(12); sound.play('pop'); if (shown >= 96) $('#more').hidden = true; });
  $('#grid').addEventListener('click', (e) => {
    const t = e.target.closest('.tile');
    if (!t) return;
    seedIn.value = t.dataset.seed;
    renderMaker();
    $('#maker').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  });

  /* ---------- how the dumpster works ---------- */
  const STEPS = [
    { h: 'Dive in', p: 'You send ZEC privately. Your raccoon dives into the dumpster: your coins become a <em>sealed note</em> inside the shielded pool.', art: 'dive' },
    { h: 'The bouncer', p: 'The dumpster checks a <em>zero-knowledge proof</em>: real raccoon, enough snacks, no double-dipping. It learns nothing else. Not even a name.', art: 'check' },
    { h: 'New mask', p: 'Out pops a raccoon with a fresh mask: a <em>brand-new note</em> for whoever receives it. No string ties it to the one that went in.', art: 'pop' },
    { h: 'Crowds hide you', p: 'From outside, every masked raccoon looks the same. The more raccoons, the better everyone hides. That\'s the <em>anonymity set</em>.', art: 'crowd' },
  ];
  const A = (r, x, y, s, o = {}, rot = 0) => `<g transform="translate(${x} ${y}) scale(${s}) rotate(${rot})">${raccoonSVG(r, o)}</g>`;
  const ra = generateRaccoon('how-1'), rb = generateRaccoon('how-2');
  const arts = {
    dive: `<svg viewBox="0 0 400 260"><g transform="translate(200 250) scale(.5)">${dumpsterSVG({ lid: 70, label: 'POOL' })}</g>${A(ra, 210, 150, 0.45, { expression: 'happy' }, 150)}<text x="70" y="60" font-family="'Luckiest Guy'" font-size="30" fill="#f4b728" transform="rotate(-10 70 60)">WHEE</text></svg>`,
    check: `<svg viewBox="0 0 400 260"><g transform="translate(170 250) scale(.5)">${dumpsterSVG({ label: 'POOL' })}</g><g transform="translate(320 110)"><circle r="54" fill="#2fe07a" stroke="#17131f" stroke-width="6"/><path d="M-24 2 L-6 20 L26 -18" fill="none" stroke="#17131f" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></g><text x="300" y="200" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="18" fill="#fff">valid ✓ who? no idea</text></svg>`,
    pop: `<svg viewBox="0 0 400 260"><g transform="translate(200 255) scale(.95)">${binSVG()}</g>${A(rb, 200, 160, 0.48, { expression: 'smug' })}<g transform="translate(200 255) scale(.95)"><path d="M-52 0 L-60 -130 L60 -130 L52 0Z" fill="#7f8aa3" stroke="#17131f" stroke-width="4.5"/></g><path d="M120 60 l10 -20 l10 20 l-20 -10 h20z M280 50 l8 -16 l8 16 l-16 -8 h16z" fill="#ffe27a"/></svg>`,
    crowd: `<svg viewBox="0 0 400 260">${[0, 1, 2, 3, 4].map((i) => A(generateRaccoon('crowd-how-' + i), 50 + i * 75, 245 - (i % 2) * 18, 0.36, { expression: 'sneaky', items: false })).join('')}${[0, 1, 2, 3, 4].map((i) => `<text x="${50 + i * 75}" y="${110 - (i % 2) * 18}" text-anchor="middle" font-family="'Luckiest Guy'" font-size="34" fill="#fff" stroke="#17131f" stroke-width="6" paint-order="stroke">?</text>`).join('')}</svg>`,
  };
  $('#steps').innerHTML = STEPS.map((s, i) => `<li>${arts[s.art]}<h3>${i + 1}. ${s.h}</h3><p>${s.p}</p></li>`).join('');
  $('#vsA').innerHTML = raccoonCardSVG(generateRaccoon('vs-masked'), { expression: 'smug', pad: 0 });
  const mascot = { ...generateRaccoon('trash-mascot'), hat: HATS.find((h) => h.id === 'tophat'), accessory: ACCESSORIES.find((a) => a.id === 'zchain'), mask: MASKS.find((m) => m.id === 'shades'), fur: FURS.find((f) => f.id === 'golden'), chonk: 1 };
  $('#trashArt').innerHTML = raccoonCardSVG(mascot, { crown: true, expression: 'happy' });
  $('#vsB').innerHTML = raccoonCardSVG(generateRaccoon('vs-bare'), { expression: 'shock', masked: false, pad: 0 });

  /* ---------- roadmap + FAQ ---------- */
  const ROAD = [
    { t: 'Dumpster Day', s: 'now', p: 'The live alley, Find the Panda, the raccoon maker, the gallery and this very website.' },
    { t: 'Panda Cards', s: 'next', p: 'Mint your raccoon as a compressed NFT on Solana. Cheap, collectible, deterministic: same seed, same raccoon.' },
    { t: '$TRASH', s: 'then', p: 'The meme token. Holder perks: skins, naming the Raccoon of the Day, getting featured in the alley.' },
    { t: 'Alley Events', s: 'later', p: 'Holders vote on the weather: rain night, Halloween, snow day, disco dumpster.' },
  ];
  $('#road').innerHTML = ROAD.map((r) => `<li class="${r.s === 'now' ? 'now' : ''}"><span>${r.s}</span><b>${r.t}</b><p>${r.p}</p></li>`).join('');
  const FAQ = [
    ['Is this real Zcash data?', "On the deployed site, the alley follows real Zcash transactions through a small public-data proxy. Previews and anywhere the proxy can't be reached run a simulation instead. The badge in the alley's corner always tells you which one you're watching."],
    ['Can I actually win Find the Panda?', "No. That's the joke and the lesson. When your raccoon dives, the game throws away the link between who went in and who came out, just like the shielded pool. There's no answer key to check your guess against, so the counter stays at 0. Forever."],
    ['Is it gambling?', 'No. Find the Panda is free. No money in, no prizes out, no token needed, no wallet needed.'],
    ['Why Solana if the raccoons are Zcash?', 'Zcash is the inspiration and the live data: its shielded pool is the dumpster. Solana is where the memes live: Panda Cards and $TRASH launch there because minting is fast and cheap.'],
    ['Are the raccoons criminals?', "Nope. They only steal snacks. Privacy is normal: you close the bathroom door, you seal envelopes, you don't tape your bank statement to the fridge. Shielded Zcash is the same idea for money."],
    ['Does the alley know how much a masked raccoon carries?', "No, and neither does anyone else. Masked raccoons are sized by how big their transaction is, not by its amount. Only clumsy, mask-less raccoons show their ZEC, because transparent transactions are public."],
    ['What is a Panda Card?', 'Your raccoon as a collectible: a compressed NFT on Solana with its name, mask, hat, accessory and personality as traits. Same seed, same raccoon, on every device.'],
    ['Is $TRASH an investment?', 'No. It is a meme token for fun perks. No promises, no roadmap to riches, not financial advice. There is no contract address yet: ignore anyone who posts one before the official launch.'],
  ];
  $('#faqList').innerHTML = FAQ.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('');

  /* ---------- one loop to rule them all ---------- */
  let last = performance.now(), clock = 0;
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    clock += dt;
    if (!document.hidden) {
      if (!paused) feed.tick(dt);
      if (alleyVisible && !paused) alley.tick(dt);
      if (gameVisible) game.tick(dt);
      if (filmVisible && film) { const p = filmProgress(); film.render(p, reduced ? 0 : clock); setBeat(p); }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  // the font arrives a bit after first paint; redraw SVG text once it does
  document.fonts?.ready.then(() => { alley.rebuild(); alley.seedCrowd(2); });
}
