// Find the Panda: the stage, animations and buttons around core/panda-game.js.
import { createRound, pickRaccoon, dive, shuffle, guess, TIMES_ANYONE_FOUND_THE_PANDA } from '../core/panda-game.js';
import { raccoonSVG, raccoonCardSVG, rig, poseRig, idlePose, walkPose, dumpsterSVG, binSVG, INK, esc } from './art.js';

const NS = 'http://www.w3.org/2000/svg';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const eo = (t) => 1 - (1 - t) ** 3;
const eb = (t) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;

function g(attrs = {}, html = '') {
  const e = document.createElementNS(NS, 'g');
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  e.innerHTML = html;
  return e;
}

export function createGame({ stage, ui, sound, shieldedCount = () => 0, storage }) {
  let narrow = false, W = 1200, H = 700, bins = 5, slots = [];
  let round, actors = [], anims = [], t = 0, busy = false, strangersShown = 0;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'game-svg');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'Find the Panda game: raccoons, a dumpster and trash cans');
  stage.append(svg);
  let tries = Number(storage.get('tp-tries') || 0);
  const $ = (s) => ui.querySelector(s);

  function layout() {
    narrow = stage.clientWidth < 640;
    W = narrow ? 760 : 1200; H = narrow ? 780 : 680; bins = narrow ? 4 : 5;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const y = narrow ? 690 : 600, s = narrow ? 0.7 : 0.72;
    slots = Array.from({ length: bins }, (_, i) => ({ x: lerp(narrow ? 105 : 150, W - (narrow ? 105 : 150), i / (bins - 1)), y, s }));
  }

  let L = {};
  function buildScene() {
    layout();
    const dX = W / 2, dY = narrow ? 410 : 385, dS = narrow ? 0.9 : 0.8;
    svg.innerHTML = `<defs><linearGradient id="gm-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1d45"/><stop offset="1" stop-color="#3b2650"/></linearGradient>
      <pattern id="gm-brick" width="60" height="30" patternUnits="userSpaceOnUse"><path d="M0 0 H60 M0 15 H60 M30 0 V15 M0 15 V30 M60 15 V30" stroke="#000" stroke-opacity=".2" stroke-width="2" fill="none"/></pattern>
      <clipPath id="gm-dclip"><rect x="0" y="-400" width="${W}" height="${dY - 246 * dS + 400}"/></clipPath>
      ${slots.map((b, i) => `<clipPath id="gm-b${i}"><rect x="${b.x - 120}" y="-400" width="240" height="${b.y - 130 * b.s + 400}"/></clipPath>`).join('')}</defs>
      <rect width="${W}" height="${H}" fill="url(#gm-sky)"/><rect width="${W}" height="${H}" fill="url(#gm-brick)"/>
      <rect y="${dY - 10}" width="${W}" height="${H - dY + 10}" fill="#1c1836"/><path d="M0 ${dY - 10} H${W}" stroke="#000" stroke-opacity=".4" stroke-width="4"/>
      <circle cx="${W - 120}" cy="90" r="34" fill="none" stroke="#f4b728" stroke-width="5" opacity=".9"/><path d="M${W - 134} 76 h28 l-28 30 h28" fill="none" stroke="#ffe08a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
    L.dslot = g({ 'clip-path': 'url(#gm-dclip)' });
    L.dump = g({ transform: `translate(${dX} ${dY}) scale(${dS})` }, dumpsterSVG({ label: 'NO PEEKING', level: 0.6 }));
    L.lid = L.dump.querySelector('.lid');
    L.bslots = slots.map((b, i) => g({ 'clip-path': `url(#gm-b${i})` }));
    L.bins = slots.map((b) => g({ transform: `translate(${b.x} ${b.y}) scale(${b.s})` }, binSVG()));
    L.actors = g(); L.fx = g(); L.hits = g();
    svg.append(L.dslot, L.dump);
    slots.forEach((b, i) => svg.append(L.bslots[i], L.bins[i]));
    svg.append(L.actors, L.fx, L.hits);
    L.dX = dX; L.dY = dY; L.dS = dS;
    L.lidA = 0;
  }

  function actor(r, opts = {}) {
    const e = g({ class: 'rc-actor' }, raccoonSVG(r, opts));
    L.actors.append(e);
    const a = { r, e, R: rig(e), x: 0, y: 0, s: narrow ? 0.86 : 0.84, flip: false, pose: null, op: 1, rot: 0, sx: 1, sy: 1, seed: Math.random() * 9 };
    actors.push(a);
    return a;
  }
  function clearActors() { actors.forEach((a) => a.e.remove()); actors = []; L.hits.innerHTML = ''; L.fx.innerHTML = ''; }
  function anim(dur, fn, done) { anims.push({ dur, k: 0, fn, done }); }
  const wait = (s) => new Promise((res) => anim(s, () => {}, res));
  const run = (dur, fn) => new Promise((res) => anim(dur, fn, res));

  function hitAreas(onPick, label) {
    L.hits.innerHTML = '';
    slots.forEach((b, i) => {
      const h = document.createElementNS(NS, 'rect');
      const w = (W / bins) * 0.92;
      h.setAttribute('x', b.x - w / 2); h.setAttribute('y', b.y - 300); h.setAttribute('width', w); h.setAttribute('height', 380);
      h.setAttribute('fill', 'transparent'); h.setAttribute('class', 'hit'); h.setAttribute('tabindex', '0'); h.setAttribute('role', 'button');
      h.setAttribute('aria-label', label(i));
      h.addEventListener('click', () => onPick(i));
      h.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(i); } });
      h.addEventListener('pointerenter', () => { const a = actors[i]; if (a && !busy) a.hover = true; });
      h.addEventListener('pointerleave', () => { const a = actors[i]; if (a) a.hover = false; });
      L.hits.append(h);
    });
  }

  function say(step, title, text) {
    $('.g-step').textContent = step;
    $('.g-title').textContent = title;
    $('.g-text').textContent = text;
  }
  function counters() {
    document.querySelectorAll('.g-found').forEach((e) => { e.textContent = String(TIMES_ANYONE_FOUND_THE_PANDA); });
    document.querySelectorAll('.g-tries').forEach((e) => { e.textContent = tries.toLocaleString('en-US'); });
  }

  function bubble(x, y, text, color = '#fff') {
    const e = g({}, `<text x="0" y="0" text-anchor="middle" font-family="'Luckiest Guy',system-ui" font-size="${narrow ? 40 : 34}" fill="${color}" stroke="${INK}" stroke-width="7" paint-order="stroke">${esc(text)}</text>`);
    L.fx.append(e);
    run(1.3, (k) => { e.setAttribute('transform', `translate(${x} ${y - k * 40}) scale(${eb(clamp(k * 4)).toFixed(3)})`); e.setAttribute('opacity', clamp(1.6 - k * 1.4).toFixed(2)); }).then(() => e.remove());
  }

  /* ---------- the round ---------- */

  function newRound() {
    busy = false;
    round = createRound({ seed: Date.now() + Math.floor(Math.random() * 1e6), bins, tries });
    clearActors();
    $('.g-result').hidden = true;
    $('.g-dive').hidden = true;
    say('Step 1 of 3', 'Pick your raccoon.', 'Tap one. Memorise that face. (It will not help.)');
    round.lineup.forEach((r, i) => {
      const a = actor(r, { expression: 'happy' });
      a.x = slots[i].x; a.y = slots[i].y + 60; a.flip = i >= bins / 2;
      a.pose = 'idle';
      a.op = 0;
      run(0.4 + i * 0.08, (k) => { a.op = clamp(k * 3); a.dy = (1 - eo(k)) * 40; });
    });
    hitAreas(onPick, (i) => `Pick raccoon ${i + 1}: ${round.lineup[i].name}`);
    counters();
  }

  function onPick(i) {
    if (busy) return;
    if (round.phase === 'pick' || round.phase === 'dive') {
      // (re)pick before diving
      if (round.phase === 'dive') round = { ...round, phase: 'pick', chosen: null, yours: null };
      round = pickRaccoon(round, i);
      actors.forEach((a, j) => { a.chosen = j === i; });
      const a = actors[i];
      a.jumpT = 0.0001;
      sound.play('chirp');
      bubble(a.x, a.y - 150, 'me!');
      say('Step 1 of 3', `You picked ${round.yours.name}.`, `${round.yours.personality}, ${round.yours.mask.name.toLowerCase()} mask, loves ${round.yours.snack}. Ready?`);
      $('.g-dive').hidden = false;
      $('.g-dive').focus({ preventScroll: true });
      return;
    }
    if (round.phase === 'guess') onGuess(i);
  }

  async function onDive() {
    if (busy || round.phase !== 'dive') return;
    busy = true;
    $('.g-dive').hidden = true;
    const yours = actors.find((a) => a.chosen);
    const others = actors.filter((a) => !a.chosen);
    say('Step 2 of 3', 'Into the dumpster…', `${round.yours.name} dives in. The dumpster checks it's a real raccoon, not a clone. It never asks which one.`);
    // others wave and leave
    others.forEach((a) => { a.pose = 'walk'; a.flip = a.x < W / 2; const x0 = a.x; run(1.4, (k) => { a.x = lerp(x0, a.x < W / 2 ? -150 : W + 150, k); a.op = 1 - clamp((k - 0.7) * 3); }); });
    // yours walks to the dumpster
    const x0 = yours.x, y0 = yours.y, tx = L.dX + (x0 < L.dX ? -150 : 150) * (narrow ? 0.8 : 1), ty = L.dY + 70;
    yours.pose = 'sneak'; yours.flip = tx < x0;
    await run(1.1, (k) => { yours.x = lerp(x0, tx, k); yours.y = lerp(y0, ty, k); });
    yours.pose = 'idle';
    sound.play('creak');
    await run(0.25, (k) => { L.lidA = eo(k) * 75; yours.sx = 1 + 0.2 * k; yours.sy = 1 - 0.24 * k; });
    sound.play('whoosh');
    yours.pose = 'dive';
    await run(0.7, (k) => {
      yours.sx = 0.86; yours.sy = 1.2;
      yours.x = lerp(tx, L.dX, k); yours.y = lerp(ty, L.dY - 30, k) - Math.sin(k * Math.PI) * 220;
      yours.rot = (tx < L.dX ? 1 : -1) * k * 150;
      if (k > 0.5 && yours.e.parentNode !== L.dslot) L.dslot.append(yours.e);
    });
    yours.op = 0;
    round = dive(round); // ← the link is forgotten here, for real (see core/panda-game.js)
    sound.play('slam');
    await run(0.35, (k) => { L.lidA = 75 * (1 - eb(k)); L.shake = (1 - k) * 8; });
    L.shake = 0;
    bubble(L.dX, L.dY - 200, 'SLAM!', '#f4b728');
    // the shuffle: strangers (shielded txs) drop in
    const before = shieldedCount();
    say('Step 2 of 3', 'The shuffle.', 'Other private transactions jump in too. Every one makes yours harder to find.');
    let joined = 0;
    const want = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < want; i++) {
      const sr = round.lineup[(i + 1) % round.lineup.length];
      const s = actor({ ...sr, id: sr.id + i }, { expression: 'sneaky' });
      L.dslot.append(s.e);
      s.pose = 'dive'; s.s *= 0.85;
      const sx0 = L.dX + (i % 2 ? 1 : -1) * (120 + i * 30);
      sound.play('pop');
      await run(0.42, (k) => { s.x = lerp(sx0, L.dX + (i % 2 ? 40 : -40), k); s.y = lerp(-80, L.dY - 20, k * k); s.rot = 180 * k; L.lidA = Math.sin(k * Math.PI) * 50; });
      s.op = 0; joined++;
      L.shake = 5; sound.play('rummage');
      $('.g-text').textContent = `+${joined} stranger${joined > 1 ? 's' : ''} jumped in (shielded transactions). The dumpster is shaking.`;
    }
    const live = Math.max(0, shieldedCount() - before);
    round = shuffle(round, joined + live);
    await run(0.8, (k) => { L.shake = Math.sin(k * 30) * 6 * (1 - k); });
    L.shake = 0;
    // pop out of the bins
    clearActors();
    say('Step 3 of 3', 'Which one is yours?', `${round.anonymitySet ?? round.poolSize} raccoons are now in the mix. Tap the one you think is ${round.yours.name}.`);
    $('.g-text').textContent = `${round.poolSize} raccoons are in the mix now. Tap the one you think is ${round.yours.name}.`;
    for (let i = 0; i < bins; i++) {
      const r = round.emerged[i];
      const a = actor(r, { expression: ['smug', 'happy', 'sneaky', 'smug', 'happy'][i] });
      a.flip = i >= bins / 2;
      L.bslots[i].append(a.e);
      a.x = slots[i].x; a.pose = 'idle';
      const b = slots[i];
      sound.play('pop');
      L.binLid = L.binLid || [];
      run(0.5, (k) => { const lid = L.bins[i].querySelector('.bin-lid'); lid.setAttribute('transform', `translate(0 ${-Math.sin(k * Math.PI) * 60}) rotate(${-Math.sin(k * Math.PI) * 25} 0 -134)`); });
      await run(0.32, (k) => { a.y = lerp(b.y + 120, b.y - 120, eo(k)); a.sx = 0.86; a.sy = 1.2; });
      L.actors.append(a.e);
      run(0.35, (k) => { a.y = lerp(b.y - 120, b.y + 60, k * k); if (k > 0.8) { const q = (k - 0.8) / 0.2; a.sx = 1 + Math.sin(q * Math.PI) * 0.2; a.sy = 1 - Math.sin(q * Math.PI) * 0.2; } else { a.sx = 0.9; a.sy = 1.1; } }).then(() => { a.sx = 1; a.sy = 1; });
    }
    await wait(0.4);
    hitAreas(onPick, (i) => `Guess raccoon ${i + 1}: ${round.emerged[i].name}`);
    busy = false;
  }

  async function onGuess(i) {
    if (busy) return;
    busy = true;
    round = guess(round, i);
    tries = round.tries;
    storage.set('tp-tries', String(tries));
    const a = actors[i];
    a.jumpT = 0.0001;
    bubble(a.x, a.y - 170, 'who, me?');
    sound.play('chirp');
    await wait(0.7);
    actors.forEach((b) => { b.pose = 'shrug'; });
    sound.play('sad');
    counters();
    const res = round.result;
    say('Result', 'Not found. Obviously.', res.line);
    const box = $('.g-result');
    box.hidden = false;
    box.querySelector('.fc-art').innerHTML = raccoonCardSVG(round.yours, { expression: 'smug', pad: 0 });
    box.querySelector('.fc-name').textContent = round.yours.name;
    box.querySelector('.fc-odds').textContent = res.odds;
    box.querySelector('.fc-try').textContent = '#' + res.tries.toLocaleString('en-US');
    box.querySelector('.fc-line').textContent = res.line;
    box.dataset.share = res.shareText;
    busy = false;
  }

  ui.querySelector('.g-dive').addEventListener('click', onDive);
  ui.querySelector('.g-again').addEventListener('click', () => { newRound(); stage.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
  ui.querySelector('.g-copy').addEventListener('click', async (e) => {
    const text = ui.querySelector('.g-result').dataset.share + ' ' + location.href.split('#')[0];
    try { await navigator.clipboard.writeText(text); e.target.textContent = 'Copied!'; } catch { e.target.textContent = 'Copy failed: select the card text'; }
    setTimeout(() => { e.target.textContent = 'Copy share text'; }, 1800);
  });

  function tick(dt) {
    t += dt;
    for (let i = anims.length - 1; i >= 0; i--) {
      const A = anims[i];
      A.k = Math.min(1, A.k + dt / A.dur);
      A.fn(A.k);
      if (A.k >= 1) { anims.splice(i, 1); A.done?.(); }
    }
    if (L.lid) L.lid.setAttribute('transform', `rotate(${-L.lidA} -280 -238)`);
    if (L.dump) L.dump.setAttribute('transform', `translate(${L.dX + (L.shake ? Math.sin(t * 60) * L.shake : 0)} ${L.dY}) scale(${L.dS})`);
    for (const a of actors) {
      let p;
      if (a.pose === 'walk' || a.pose === 'sneak') p = walkPose(t, { sneak: a.pose === 'sneak', seed: a.seed });
      else p = idlePose(t, a.seed);
      if (a.pose === 'dive') { p.armL = 170; p.armR = -170; }
      if (a.pose === 'shrug') { p.armL = 150 + Math.sin(t * 3) * 10; p.armR = -150 - Math.sin(t * 3) * 10; p.head = Math.sin(t * 2 + a.seed) * 10; }
      let y = a.y + (a.dy || 0) + (p.bob || 0);
      let sx = a.sx, sy = a.sy;
      if (a.hover && !busy) { y -= 8; p.head = 8; }
      if (a.chosen && round?.phase === 'dive') { p.armR = -150 + Math.sin(t * 8) * 20; }
      if (a.jumpT) { a.jumpT += dt; const k = a.jumpT / 0.45; if (k >= 1) a.jumpT = 0; else { y -= Math.sin(k * Math.PI) * 60; sy *= 1 + Math.sin(k * Math.PI) * 0.1; } }
      poseRig(a.R, { ...p, x: a.x, y, scale: a.s, flip: a.flip, rot: a.rot, sx: (p.sx || 1) * sx, sy: (p.sy || 1) * sy, opacity: a.op });
      a.e.classList.toggle('picked', !!a.chosen && round?.phase === 'dive');
    }
  }

  buildScene();
  newRound();
  let lastNarrow = narrow;
  return {
    tick,
    relayout() { const n = stage.clientWidth < 640; if (n !== lastNarrow && !busy) { lastNarrow = n; buildScene(); newRound(); } },
  };
}
