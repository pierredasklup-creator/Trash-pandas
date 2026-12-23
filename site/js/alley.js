// The Alley: a living cartoon back alley. Every Zcash transaction becomes a raccoon.
// Deterministic for a seed + clock, so the same engine drives the site AND the rendered trailer.
import { makeRng } from '../core/rng.js';
import { generateRaccoon } from '../core/raccoon.js';
import { raccoonSize } from '../core/feed.js';
import { raccoonSVG, rig, poseRig, idlePose, walkPose, dumpsterSVG, binSVG, truckSVG, TRASH, INK, esc } from './art.js';

const NS = 'http://www.w3.org/2000/svg';
const H = 900;
const ease = { out: (t) => 1 - (1 - t) ** 3, inOut: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2), back: (t) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2 };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;

function el(tag, attrs = {}, html) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (html !== undefined) e.innerHTML = html;
  return e;
}

/* ---------------- background ---------------- */

export function backdrop(W, rng, idp) {
  const bx0 = W * 0.13, bx1 = W * 0.87, top = 250, hor = 600;
  let s = `<defs>
    <linearGradient id="${idp}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#090818"/><stop offset="1" stop-color="#2a1c55"/></linearGradient>
    <linearGradient id="${idp}gnd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c1836"/><stop offset="1" stop-color="#0c0b1a"/></linearGradient>
    <linearGradient id="${idp}wallL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2a1d3d"/><stop offset="1" stop-color="#3b2650"/></linearGradient>
    <linearGradient id="${idp}wallR" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#241a38"/><stop offset="1" stop-color="#392550"/></linearGradient>
    <linearGradient id="${idp}refP" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff3d8b" stop-opacity=".55"/><stop offset="1" stop-color="#ff3d8b" stop-opacity="0"/></linearGradient>
    <linearGradient id="${idp}refC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#25e4c9" stop-opacity=".5"/><stop offset="1" stop-color="#25e4c9" stop-opacity="0"/></linearGradient>
    <linearGradient id="${idp}refG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4b728" stop-opacity=".55"/><stop offset="1" stop-color="#f4b728" stop-opacity="0"/></linearGradient>
    <radialGradient id="${idp}lamp" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".38"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient>
    <radialGradient id="${idp}moon"><stop offset=".55" stop-color="#fff4d6"/><stop offset=".6" stop-color="#fff4d6" stop-opacity=".25"/><stop offset="1" stop-color="#fff4d6" stop-opacity="0"/></radialGradient>
    <pattern id="${idp}brick" width="60" height="30" patternUnits="userSpaceOnUse"><path d="M0 0 H60 M0 15 H60 M30 0 V15 M0 15 V30 M60 15 V30" stroke="#000" stroke-opacity=".22" stroke-width="2" fill="none"/></pattern>
    <filter id="${idp}glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <filter id="${idp}blur"><feGaussianBlur stdDeviation="10"/></filter>
  </defs>`;
  // sky + moon + skyline
  s += `<rect width="${W}" height="${H}" fill="url(#${idp}sky)"/>`;
  s += `<g class="par-far"><circle cx="${W * 0.66}" cy="120" r="120" fill="url(#${idp}moon)"/>`;
  let x = bx0 - 40;
  while (x < bx1 + 40) {
    const w = rng.int(50, 120), h = rng.int(90, 260);
    s += `<rect x="${x}" y="${top - h + 40}" width="${w}" height="${h + 200}" fill="#141231"/>`;
    for (let wy = top - h + 56; wy < top + 20; wy += 22) for (let wx = x + 10; wx < x + w - 12; wx += 18) if (rng.chance(0.18)) s += `<rect x="${wx}" y="${wy}" width="7" height="10" fill="${rng.pick(['#f4b728', '#ffd98a', '#ff3d8b', '#25e4c9'])}" opacity="${rng.float(0.35, 0.8).toFixed(2)}"/>`;
    x += w + rng.int(-6, 10);
  }
  s += `</g>`;
  // back wall
  s += `<rect x="${bx0}" y="${top}" width="${bx1 - bx0}" height="${hor - top}" fill="#3a2350"/><rect x="${bx0}" y="${top}" width="${bx1 - bx0}" height="${hor - top}" fill="url(#${idp}brick)"/>`;
  s += `<rect x="${bx0}" y="${top}" width="${bx1 - bx0}" height="14" fill="#241634"/>`;
  // door + its light
  const dx = W > 1300 ? W * 0.5 + 400 : bx1 - 70;
  s += `<rect x="${dx - 46}" y="${hor - 160}" width="92" height="160" rx="6" fill="#1a1230" stroke="${INK}" stroke-width="5"/><rect x="${dx - 34}" y="${hor - 146}" width="68" height="40" rx="4" fill="#f4b728" opacity=".25"/>`;
  s += `<text x="${dx}" y="${hor - 76}" text-anchor="middle" font-family="'Luckiest Guy',system-ui" font-size="14" fill="#ff8fb8">NO PEEKING</text>`;
  s += `<path d="M${dx - 70} ${hor - 176} h140 l-18 -14 h-104z" fill="#2b2f3a" stroke="${INK}" stroke-width="4"/>`;
  // pipes + AC units
  s += `<path d="M${bx0 + 40} ${top} V${hor}" stroke="#4a3466" stroke-width="12"/><path d="M${bx0 + 40} ${top} V${hor}" stroke="#000" stroke-opacity=".3" stroke-width="3"/>`;
  s += `<rect x="${bx1 - 150}" y="${top + 40}" width="90" height="60" rx="6" fill="#59597a" stroke="${INK}" stroke-width="4"/><circle cx="${bx1 - 105}" cy="${top + 70}" r="20" fill="#3b3f52" stroke="${INK}" stroke-width="3"/>`;
  // side walls
  s += `<path d="M0 0 L${bx0} ${top - 60} L${bx0} ${hor} L0 ${H}Z" fill="url(#${idp}wallL)"/><path d="M0 0 L${bx0} ${top - 60} L${bx0} ${hor} L0 ${H}Z" fill="url(#${idp}brick)" opacity=".7"/>`;
  s += `<path d="M${W} 0 L${bx1} ${top - 60} L${bx1} ${hor} L${W} ${H}Z" fill="url(#${idp}wallR)"/><path d="M${W} 0 L${bx1} ${top - 60} L${bx1} ${hor} L${W} ${H}Z" fill="url(#${idp}brick)" opacity=".7"/>`;
  // fire escape on left wall (perspective-ish)
  for (let i = 0; i < 3; i++) {
    const y = 120 + i * 140, k = 0.55;
    s += `<path d="M${bx0 * 0.15} ${y} L${bx0 * 0.95} ${y + 40 * k + 30}" stroke="#151225" stroke-width="7"/><path d="M${bx0 * 0.15} ${y - 40} L${bx0 * 0.95} ${y - 4}" stroke="#151225" stroke-width="3"/>`;
    for (let j = 0; j < 6; j++) { const t = j / 5, xx = lerp(bx0 * 0.15, bx0 * 0.95, t); s += `<path d="M${xx} ${y - 40 + 36 * t} L${xx} ${y + (40 * k + 30) * t}" stroke="#151225" stroke-width="3"/>`; }
  }
  // windows right wall
  for (let i = 0; i < 3; i++) {
    const y = 110 + i * 150, x0 = W - (W - bx1) * 0.8, x1 = W - (W - bx1) * 0.25;
    s += `<path d="M${x0} ${y} L${x1} ${y + 26} L${x1} ${y + 96} L${x0} ${y + 100}Z" fill="${i === 1 ? '#f4b728' : '#16122a'}" opacity="${i === 1 ? 0.55 : 1}" stroke="${INK}" stroke-width="5"/>`;
  }
  // ground
  s += `<path d="M0 ${H} L${bx0} ${hor} L${bx1} ${hor} L${W} ${H}Z" fill="url(#${idp}gnd)"/>`;
  s += `<path d="M${bx0} ${hor} L${bx1} ${hor}" stroke="#000" stroke-opacity=".4" stroke-width="4"/>`;
  // reflections on wet ground
  const refl = [
    [W * 0.27, 'refP', 150], [W * 0.5, 'refG', 120], [W * 0.82, 'refC', 120], [W * 0.1, 'refC', 90],
  ];
  s += `<g filter="url(#${idp}blur)" opacity=".9">` + refl.map(([cx, g, w]) => `<rect x="${cx - w / 2}" y="${hor + 6}" width="${w}" height="${H - hor}" fill="url(#${idp}${g})"/>`).join('') + `</g>`;
  // puddles
  for (let i = 0; i < 6; i++) {
    const px = rng.float(W * 0.08, W * 0.92), py = rng.float(hor + 60, H - 30), pw = rng.float(60, 160);
    s += `<ellipse cx="${px}" cy="${py}" rx="${pw}" ry="${pw * 0.14}" fill="#5b4a9a" opacity=".22"/><ellipse cx="${px - pw * 0.3}" cy="${py - 2}" rx="${pw * 0.3}" ry="${pw * 0.04}" fill="#fff" opacity=".12"/>`;
  }
  // manhole + vent
  const vx = W > 1000 ? W * 0.3 : W * 0.22;
  s += `<ellipse cx="${vx}" cy="${H - 70}" rx="70" ry="16" fill="#151225" stroke="#2b2342" stroke-width="5"/><path d="M${vx - 50} ${H - 70} h100 M${vx - 40} ${H - 76} h80 M${vx - 40} ${H - 64} h80" stroke="#2b2342" stroke-width="3"/>`;
  // street lamp on right wall, with a cone of light
  const lx = W > 1000 ? bx1 - 40 : bx1 - 20;
  s += `<path d="M${lx + 60} 300 h-70 v10" stroke="#151225" stroke-width="8" fill="none"/><path d="M${lx - 30} 306 h40 l-8 18 h-24z" fill="#2b2f3a" stroke="${INK}" stroke-width="4"/>`;
  s += `<path d="M${lx - 22} 324 L${lx - 210} ${H} L${lx + 170} ${H} L${lx + 2} 324Z" fill="url(#${idp}lamp)" class="lampcone"/>`;
  return { svg: s, vx, bx0, bx1, top, hor, door: dx };
}

export function neonSigns(W, g, idp) {
  const { bx0, bx1, top } = g;
  const narrow = W < 1000;
  let s = `<g filter="url(#${idp}glow)">`;
  // SNACKS 24/7
  const sx = narrow ? bx0 + 120 : Math.max(W * 0.31, bx0 + 150);
  s += `<g class="neon n1"><rect x="${sx - 116}" y="${top + 60}" width="232" height="92" rx="16" fill="none" stroke="#ff3d8b" stroke-width="5"/>
    <text x="${sx}" y="${top + 118}" text-anchor="middle" font-family="'Luckiest Guy',system-ui" font-size="${narrow ? 44 : 50}" fill="none" stroke="#ff8fc0" stroke-width="3">SNACKS</text>
    <text x="${sx}" y="${top + 143}" text-anchor="middle" font-family="'Luckiest Guy',system-ui" font-size="20" fill="#ffd3e6">24 / 7</text></g>`;
  // Zcash Z neon above the dumpster
  const zx = W * 0.5;
  s += `<g class="neon n2"><circle cx="${zx}" cy="${top + 92}" r="48" fill="none" stroke="#f4b728" stroke-width="6"/>
    <path d="M${zx - 20} ${top + 70} h40 l-40 44 h40 M${zx} ${top + 60} v10 M${zx} ${top + 114} v10" fill="none" stroke="#ffe08a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  // raccoon head neon on right
  const rx = narrow ? bx1 - 110 : Math.min(W * 0.69, bx1 - 130);
  s += `<g class="neon n3" transform="translate(${rx} ${top + 96})"><path d="M-46 -6 C-48 -38 -22 -50 0 -50 C22 -50 48 -38 46 -6 L58 4 L44 8 C40 26 20 34 0 34 C-20 34 -40 26 -44 8 L-58 4Z M-44 -24 L-38 -62 L-14 -44 M44 -24 L38 -62 L14 -44" fill="none" stroke="#25e4c9" stroke-width="5" stroke-linejoin="round"/>
    <path d="M-44 -4 C-36 -22 -12 -20 0 -10 C12 -20 36 -22 44 -4 C36 10 14 8 0 2 C-14 8 -36 10 -44 -4Z" fill="none" stroke="#b3fff4" stroke-width="4"/>
    <text x="0" y="72" text-anchor="middle" font-family="'Luckiest Guy',system-ui" font-size="22" fill="#b3fff4">OPEN LATE</text></g>`;
  // arrow sign on left wall
  if (W > 1300) s += `<g class="neon n4" transform="translate(${bx0 * 0.52} 420) skewY(18)"><text x="0" y="0" text-anchor="middle" font-family="'Luckiest Guy',system-ui" font-size="26" fill="#ffd3e6">PRIVACY</text><path d="M-50 16 h90 l-14 -10 M40 16 l-14 10" fill="none" stroke="#ff3d8b" stroke-width="5" stroke-linecap="round"/></g>`;
  s += `</g>`;
  return s;
}

/* ---------------- the engine ---------------- */

/**
 * createAlley(host, opts) → engine
 * host: an element; the alley fills it (an <svg> + a rain <canvas>).
 * opts: { seed, reduced, sound, onStats(stats), onTicker(text), interactive }
 */
export function createAlley(host, opts = {}) {
  const seed = opts.seed ?? 'alley';
  const rng = makeRng('alley/' + seed);
  const idp = 'a' + Math.floor(rng.next() * 1e6) + '-';
  const reduced = !!opts.reduced;
  const sound = opts.sound || { play() {} };
  let W = 1600, layout;
  const svg = el('svg', { class: 'alley-svg', preserveAspectRatio: 'xMidYMid slice', role: 'img', 'aria-label': 'A cartoon back alley at night. Raccoons, one per Zcash transaction, dive into a big green dumpster and pop out of trash cans wearing new masks.' });
  const canvas = document.createElement('canvas');
  canvas.className = 'alley-rain';
  host.append(svg, canvas);
  const ctx = canvas.getContext('2d');

  let G = {}; // layers
  let actors = [], parts = [], puffs = [], texts = [];
  let time = 0, shake = 0, lidAngle = 0, lidTarget = 0, lidVel = 0;
  let dumpBounce = 0, truck = null, pool = { shieldedZec: 0, supplyZec: 1 };
  const stats = { tonight: 0, masked: 0, naked: 0, whales: 0, height: 0, mode: 'simulated', level: 0, shieldedZec: 0 };
  let nextNeon = 0, actorSeq = 0;
  const drops = [];

  function build() {
    const r = host.getBoundingClientRect();
    const aspect = r.width > 0 && r.height > 0 ? r.width / r.height : 16 / 9;
    // portrait screens: crop the sky so the raccoons get the room
    const Hv = aspect < 1 ? 640 : H, yo = H - Hv;
    const Wt = Math.round(clamp(Hv * aspect, 560, 2200));
    const off = Math.round(Wt * (opts.leftPad ? opts.leftPad() : 0));
    W = Math.max(Wt - off, aspect < 1 ? 640 : 0);
    svg.setAttribute("viewBox", `${-off + (W + off - Wt) / 2} ${yo} ${Wt} ${Hv}`);
    const brng = makeRng('bg/' + seed);
    const g = backdrop(W, brng, idp);
    const narrow = W < 1000;
    const cx = W / 2;
    const dScale = narrow ? 0.78 : W < 1300 ? 0.9 : 1;
    const dY = narrow ? 700 : 715;
    const fb = Math.max(0.36 * W, 400), bb = Math.max(0.24 * W, 330);
    const bins = narrow
      ? [[cx - W * 0.36, 845, 0.78], [cx + W * 0.36, 860, 0.8], [cx - W * 0.33, 640, 0.58], [cx + W * 0.33, 645, 0.6]]
      : [[cx - fb, 800, 0.95], [cx + fb, 810, 0.98], [cx - bb, 648, 0.7], [cx + bb, 652, 0.72]].concat(W > 1400 ? [[cx - 0.44 * W, 690, 0.8]] : []);
    layout = { ...g, cx, dY, dScale, bins, narrow, groundTop: g.hor + 20 };
    svg.innerHTML = g.svg + neonSigns(W, g, idp) + (off ? `<rect x="${-off - 2}" y="0" width="${off + 4}" height="${H}" fill="#120d24"/><path d="M0 0 L0 ${H}" stroke="#2a1d3d" stroke-width="6"/>` : '');
    G.steam = el('g', { class: 'steam' });
    G.back = el('g'); // actors behind the dumpster (far)
    G.binsBack = el('g');
    G.dumpSlot = el('g');
    G.dump = el('g');
    G.binsFront = el('g');
    G.actors = el('g');
    G.fx = el('g');
    G.truck = el('g');
    G.text = el('g');
    svg.append(G.steam, G.binsBack, G.back, G.dumpSlot, G.dump, G.actors, G.binsFront, G.fx, G.truck, G.text);
    // clip for things diving into the dumpster
    const defs = svg.querySelector('defs');
    const dTop = dY - 246 * dScale;
    defs.insertAdjacentHTML('beforeend', `<clipPath id="${idp}dclip"><rect x="${cx - 400}" y="-400" width="800" height="${dTop + 400}"/></clipPath>`);
    G.dumpSlot.setAttribute('clip-path', `url(#${idp}dclip)`);
    G.dump.setAttribute('transform', `translate(${cx} ${dY}) scale(${dScale})`);
    G.dump.innerHTML = dumpsterSVG({ level: stats.level || 0.31 });
    G.lid = G.dump.querySelector('.lid');
    G.gauge = G.dump.querySelector('.gauge-fill');
    // bins
    G.binEls = bins.map(([x, y, s], i) => {
      const front = y > dY;
      const slot = el('g', { 'clip-path': `url(#${idp}bclip${i})` });
      const b = el('g', { transform: `translate(${x} ${y}) scale(${s})` }, binSVG(['#7f8aa3', '#6d7a96', '#8b93ab', '#737f9c', '#7c86a0'][i % 5]));
      defs.insertAdjacentHTML('beforeend', `<clipPath id="${idp}bclip${i}"><rect x="${x - 200}" y="-400" width="400" height="${y - 130 * s + 400}"/></clipPath>`);
      (front ? G.binsFront : G.binsBack).append(slot, b);
      return { x, y, s, slot, g: b, lid: b.querySelector('.bin-lid'), lidT: 0, rattle: 0 };
    });
    if (opts.interactive !== false) {
      G.dump.style.cursor = 'pointer';
      G.dump.addEventListener('click', () => rummage(true));
    }
    // existing actors get re-parented
    for (const a of actors) a.layer = null;
    sizeCanvas();
  }

  function sizeCanvas() {
    const r = host.getBoundingClientRect();
    const dpr = Math.min(2, globalThis.devicePixelRatio || 1);
    canvas.width = Math.max(1, Math.round(r.width * dpr));
    canvas.height = Math.max(1, Math.round(r.height * dpr));
    drops.length = 0;
    const n = reduced ? 0 : Math.round(clamp(r.width * r.height / 9000, 40, 220));
    for (let i = 0; i < n; i++) drops.push({ x: Math.random() * canvas.width, y: Math.random() * canvas.height, v: 0.8 + Math.random() * 0.6, l: 10 + Math.random() * 16 });
  }

  /* ---------- actors ---------- */

  function makeActor(r, { masked = true, scale = 1, crown = false, expression, tag }) {
    const g = el('g', { class: 'rc-actor' });
    g.innerHTML = raccoonSVG(r, { masked, crown, expression });
    if (tag) {
      const tg = el('g', { class: 'tag' });
      const w = Math.max(70, tag.length * 9.5 + 22);
      tg.innerHTML = `<rect x="${-w / 2}" y="-292" width="${w}" height="32" rx="16" fill="${masked ? '#17131f' : '#fff'}" stroke="${masked ? '#f4b728' : INK}" stroke-width="3"/><text x="0" y="-270" text-anchor="middle" font-family="Nunito,system-ui" font-weight="800" font-size="17" fill="${masked ? '#f4b728' : INK}">${esc(tag)}</text>`;
      g.append(tg);
      g.tagEl = tg;
    }
    const a = { id: ++actorSeq, r, g, R: rig(g), masked, scale, x: 0, y: 0, flip: false, t: 0, phase: 'idle', pt: 0, seed: rng.next() * 10, opacity: 1, rot: 0, plan: [], tag };
    g.addEventListener('click', (e) => { e.stopPropagation(); poke(a); });
    actors.push(a);
    return a;
  }

  function place(a, layer) {
    if (a.layer !== layer) { layer.append(a.g); a.layer = layer; }
  }

  function poke(a) {
    if (a.phase === 'walk' || a.phase === 'idle' || a.phase === 'look') {
      a.jump = 0.0001;
      sound.play('chirp');
      floatText(a.x, a.y - 240 * a.scale, ['eep!', 'hey!', 'no photos', 'rude', '🦝?'][Math.floor(rng.next() * 5)], '#fff', 26);
    }
  }

  const edgeX = (dir) => (dir < 0 ? -140 : W + 140);
  const groundY = () => rng.float(layout.narrow ? 760 : 750, layout.narrow ? 880 : 870);

  // Shielded / shielding: walk in, hop into the dumpster.
  function spawnDiver(tx) {
    const masked = tx.kind === 'shielded';
    const { scale, whale } = raccoonSize(tx);
    const r = generateRaccoon(`tx/${tx.id}`);
    const tag = tx.kind === 'shielded' ? 'amount: secret' : `${fmtZec(tx.zec)} ZEC → 🤫`;
    const a = makeActor(r, { masked, scale: scale * (layout.narrow ? 0.62 : 0.72), crown: whale, tag, expression: masked ? 'sneaky' : 'happy' });
    const fromLeft = rng.chance(0.5);
    a.x = edgeX(fromLeft ? -1 : 1); a.y = groundY(); a.flip = !fromLeft;
    const side = fromLeft ? -1 : 1;
    const tx0 = layout.cx + side * (layout.narrow ? 150 : 220);
    a.plan = [
      { p: 'walk', to: tx0, sneak: masked },
      { p: 'hop' },
    ];
    a.whale = whale;
    next(a);
  }

  // Deshielding: pop out of the dumpster without a mask, walk off with a visible amount.
  function spawnDeshield(tx) {
    const { scale, whale } = raccoonSize(tx);
    const r = generateRaccoon(`tx/${tx.id}`);
    const a = makeActor(r, { masked: false, scale: scale * (layout.narrow ? 0.62 : 0.72), crown: whale, tag: `${fmtZec(tx.zec)} ZEC`, expression: 'happy' });
    a.plan = [{ p: 'popDump' }, { p: 'land' }, { p: 'look' }, { p: 'walk', to: edgeX(rng.chance(0.5) ? -1 : 1) }, { p: 'gone' }];
    next(a);
    lidTarget = 70;
    setTimeout(() => {}, 0);
  }

  // Transparent: clumsy, no mask, everything visible, trips over a can.
  function spawnClumsy(tx) {
    const { scale, whale } = raccoonSize(tx);
    const r = generateRaccoon(`tx/${tx.id}`);
    const a = makeActor(r, { masked: false, scale: scale * (layout.narrow ? 0.66 : 0.76), crown: whale, tag: `${fmtZec(tx.zec)} ZEC · public`, expression: 'shock' });
    const fromLeft = rng.chance(0.5);
    a.x = edgeX(fromLeft ? -1 : 1); a.y = rng.float(layout.narrow ? 830 : 830, 890); a.flip = !fromLeft;
    const trip = lerp(W * 0.3, W * 0.7, rng.next());
    a.plan = [{ p: 'walk', to: trip, clumsy: true }, { p: 'trip' }, { p: 'walk', to: edgeX(fromLeft ? 1 : -1), clumsy: true }, { p: 'gone' }];
    next(a);
  }

  // Someone pops out of a bin with a brand-new mask. Unlinkable to whoever went in.
  function spawnEmerge(binIndex) {
    const b = layout.bins[binIndex ?? Math.floor(rng.next() * layout.bins.length)];
    const bi = layout.bins.indexOf(b);
    const r = generateRaccoon(`emerge/${seed}/${actorSeq}/${Math.floor(rng.next() * 1e9)}`);
    const a = makeActor(r, { masked: true, scale: b[2] * (layout.narrow ? 0.62 : 0.68), expression: rng.pick(['smug', 'happy', 'sneaky']) });
    a.bin = bi;
    a.plan = [{ p: 'popBin' }, { p: 'land' }, { p: 'look' }, { p: 'walk', to: edgeX(b[0] < layout.cx ? -1 : 1), sneak: true }, { p: 'gone' }];
    next(a);
  }

  function next(a) {
    const step = a.plan.shift();
    if (!step) { a.phase = 'gone'; return; }
    a.phase = step.p; a.step = step; a.pt = 0;
    if (step.p === 'walk') { a.flip = step.to < a.x; place(a, a.y < layout.dY ? G.back : G.actors); }
    if (step.p === 'hop') { a.hop = { x0: a.x, y0: a.y, x1: layout.cx + (a.x < layout.cx ? -40 : 40), y1: layout.dY - 230 * layout.dScale }; lidTarget = 75; sound.play('creak'); }
    if (step.p === 'popBin') {
      const b = G.binEls[a.bin];
      a.x = b.x; a.y = b.y - 30 * b.s; a.base = b.y;
      place(a, b.slot);
      b.lidT = 1; b.rattle = 0.6;
      sound.play('pop');
    }
    if (step.p === 'popDump') {
      a.x = layout.cx + rng.float(-120, 120); a.y = layout.dY - 40;
      place(a, G.dumpSlot);
      lidTarget = 75; dumpBounce = 0.5;
      sound.play('pop');
    }
    if (step.p === 'land') {
      place(a, a.y < layout.dY ? G.back : G.actors);
    }
    if (step.p === 'trip') { sound.play('can'); spawnTrash(a.x + (a.flip ? -40 : 40), a.y - 20, 2, 2); }
  }

  function updateActor(a, dt) {
    a.t += dt; a.pt += dt;
    let pose = idlePose(a.t, a.seed);
    let x = a.x, y = a.y, rot = 0, sx = 1, sy = 1;
    const sc = a.scale;
    const s = a.step || {};
    switch (a.phase) {
      case 'walk': {
        const speed = (s.sneak ? 120 : s.clumsy ? 150 : 170) * (layout.narrow ? 0.8 : 1);
        const dir = Math.sign(s.to - a.x);
        a.x += dir * speed * dt;
        pose = walkPose(a.t, { sneak: s.sneak, seed: a.seed });
        if (s.clumsy) { pose.lean = Math.sin(a.t * 9) * 7; pose.armL = Math.sin(a.t * 7) * 60; pose.armR = -Math.sin(a.t * 7 + 1) * 60; }
        y = a.y + (pose.bob || 0);
        if ((dir > 0 && a.x >= s.to) || (dir < 0 && a.x <= s.to) || dir === 0) { a.x = s.to; next(a); }
        x = a.x;
        break;
      }
      case 'hop': {
        const d = 1.05, k = a.pt / d, h = a.hop;
        if (k < 0.22) { // anticipation
          const q = k / 0.22; sx = 1 + 0.18 * ease.out(q); sy = 1 - 0.22 * ease.out(q); x = h.x0; y = h.y0;
          pose.armL = 40; pose.armR = -40;
        } else {
          const q = clamp((k - 0.22) / 0.78, 0, 1);
          x = lerp(h.x0, h.x1, q);
          y = lerp(h.y0, h.y1 + 120, q) - Math.sin(q * Math.PI) * 260;
          sx = 0.86; sy = 1.2; rot = (a.x < layout.cx ? 1 : -1) * q * 150;
          pose.armL = 170; pose.armR = -170; pose.tail = -30;
          if (q > 0.55) place(a, G.dumpSlot);
          if (!a.splashed && q > 0.62) { a.splashed = true; rummage(false); }
        }
        if (k >= 1) { a.phase = 'gone'; }
        break;
      }
      case 'popBin': {
        const d = 0.55, k = clamp(a.pt / d, 0, 1);
        const b = G.binEls[a.bin];
        y = lerp(a.base + 60 * b.s, a.base - 175 * b.s, ease.out(k));
        sx = 0.85; sy = 1.22; pose.armL = 160; pose.armR = -160;
        if (k >= 1) { a.y = y; a.vy = -260; a.x0 = a.x; a.tx = a.x + (b.x < layout.cx ? 1 : -1) * 110 * b.s; a.ty = b.y + 40 * b.s; next(a); a.phase = 'fall'; a.pt = 0; place(a, a.ty < layout.dY ? G.back : G.actors); }
        break;
      }
      case 'popDump': {
        const d = 0.6, k = clamp(a.pt / d, 0, 1);
        y = lerp(layout.dY - 40, layout.dY - 330 * layout.dScale, ease.out(k));
        sx = 0.85; sy = 1.22; pose.armL = 160; pose.armR = -160;
        if (k >= 1) { a.y = y; a.x0 = a.x; a.tx = a.x + (a.x < layout.cx ? -1 : 1) * 280 * layout.dScale; a.ty = groundY(); next(a); a.phase = 'fall'; a.pt = 0; place(a, G.actors); }
        break;
      }
      case 'fall': {
        const d = 0.5, k = clamp(a.pt / d, 0, 1);
        x = lerp(a.x0, a.tx, k);
        y = lerp(a.y, a.ty, k * k) - Math.sin(k * Math.PI) * 60;
        sx = 0.9; sy = 1.12; pose.armL = 120; pose.armR = -120;
        if (k >= 1) { a.x = a.tx; a.y = a.ty; a.phase = 'land'; a.pt = 0; sound.play('thud'); }
        break;
      }
      case 'land': {
        const d = 0.32, k = clamp(a.pt / d, 0, 1);
        const sq = Math.sin(k * Math.PI) * (1 - k * 0.4);
        sx = 1 + sq * 0.25; sy = 1 - sq * 0.28;
        if (k >= 1) next(a);
        break;
      }
      case 'look': {
        const d = 1.1, k = a.pt / d;
        pose.head = Math.sin(k * Math.PI * 2) * 16;
        a.flip = k < 0.5;
        if (k >= 1) next(a);
        break;
      }
      case 'trip': {
        const d = 1.6, k = a.pt / d;
        const dir = a.flip ? -1 : 1;
        if (k < 0.2) { rot = dir * ease.out(k / 0.2) * 85; y = a.y; pose.armL = 150; pose.armR = -150; }
        else if (k < 0.75) { rot = dir * 85; pose.armL = 170; pose.armR = -170; pose.tail = Math.sin(a.t * 20) * 25; if (!a.starred) { a.starred = true; floatText(a.x + dir * 60, a.y - 120 * a.scale, '✦ ✦ ✦', '#f4b728', 28); } }
        else { const q = (k - 0.75) / 0.25; rot = dir * 85 * (1 - ease.back(q)); sx = 1 + Math.sin(q * Math.PI) * 0.12; sy = 1 - Math.sin(q * Math.PI) * 0.12; }
        x = a.x; y = a.y;
        if (k >= 1) { a.starred = false; next(a); }
        break;
      }
      case 'gone': a.dead = true; return;
      default: break;
    }
    if (a.jump) {
      a.jump += dt;
      const k = a.jump / 0.5;
      if (k >= 1) a.jump = 0; else { y -= Math.sin(k * Math.PI) * 70 * sc; sy *= 1 + Math.sin(k * Math.PI) * 0.1; }
    }
    if (reduced) { pose = { ...pose, sx: 1, sy: 1 }; }
    poseRig(a.R, { ...pose, x, y, scale: sc, flip: a.flip, rot, sx: (pose.sx ?? 1) * sx, sy: (pose.sy ?? 1) * sy });
    if (a.g.tagEl) { a.g.tagEl.setAttribute('transform', `scale(${a.flip ? -1 : 1} 1) translate(0 ${a.hasHat ? -20 : 0})`); a.g.tagEl.style.opacity = a.phase === 'hop' || a.phase === 'trip' ? 0 : 1; }
  }

  /* ---------- dumpster, bins, fx ---------- */

  function rummage(byUser) {
    shake = Math.max(shake, reduced ? 0 : 0.5);
    dumpBounce = 0.8;
    lidTarget = 0;
    lidVel = -6;
    sound.play('rummage');
    setTimeoutTicks(0.45, () => { sound.play('slam'); floatText(layout.cx, layout.dY - 330 * layout.dScale, rng.pick(['SLAM!', 'CLANG!', 'RUMMAGE!', 'BONK!', 'KRSSH!']), '#f4b728', 54, true); });
    spawnTrash(layout.cx, layout.dY - 250 * layout.dScale, reduced ? 0 : 7, 1);
    if (byUser) floatText(layout.cx, layout.dY - 420 * layout.dScale, 'no peeking!', '#ff8fc0', 30);
  }

  function spawnTrash(x, y, n, power) {
    for (let i = 0; i < n; i++) {
      const g = el('g', {}, TRASH[Math.floor(rng.next() * TRASH.length)]);
      G.fx.append(g);
      parts.push({ g, x, y, vx: rng.float(-300, 300) * power, vy: -rng.float(380, 680) * power, rot: rng.float(0, 360), vr: rng.float(-500, 500), life: 0, floor: y + rng.float(220, 360) * layout.dScale, s: rng.float(0.8, 1.3) });
    }
  }

  function floatText(x, y, text, color, size, big) {
    const g = el('g');
    g.innerHTML = `<text x="0" y="0" text-anchor="middle" font-family="'Luckiest Guy',system-ui" font-size="${size}" fill="${color}" stroke="${INK}" stroke-width="${big ? 9 : 6}" paint-order="stroke">${esc(text)}</text>`;
    G.text.append(g);
    texts.push({ g, x, y, life: 0, big });
  }

  const timers = [];
  function setTimeoutTicks(sec, fn) { timers.push({ at: time + sec, fn }); }

  function startTruck(height) {
    if (truck) truck.g.remove();
    const g = el('g', {}, truckSVG(height));
    G.truck.append(g);
    const s = layout.narrow ? 0.62 : 0.85;
    truck = { g, x: -700 * s, s, y: H - 34 * s, life: 0, wheels: [...g.querySelectorAll('.wheel')], beacon: g.querySelector('.truck-beacon'), base: [...g.querySelectorAll('.wheel')].map((w) => w.getAttribute('transform')) };
    sound.play('truck');
    // everyone in the alley freezes for a sec (comedy)
    for (const a of actors) if (a.phase === 'walk' && !a.jump) a.jump = 0.0001;
  }

  /* ---------- per frame ---------- */

  function tick(dt) {
    dt = Math.min(dt, 0.1);
    time += dt;
    for (let i = timers.length - 1; i >= 0; i--) if (time >= timers[i].at) { const f = timers[i].fn; timers.splice(i, 1); f(); }
    for (const a of actors) updateActor(a, dt);
    for (let i = actors.length - 1; i >= 0; i--) if (actors[i].dead) { actors[i].g.remove(); actors.splice(i, 1); }
    // depth sort actors layer occasionally
    if (Math.floor(time * 4) !== Math.floor((time - dt) * 4)) {
      const list = actors.filter((a) => a.layer === G.actors).sort((p, q) => p.y - q.y);
      for (const a of list) G.actors.append(a.g);
    }
    // lid spring
    const k = 120, damp = 12;
    lidVel += (k * (lidTarget - lidAngle) - damp * lidVel) * dt;
    lidAngle = clamp(lidAngle + lidVel * dt, -4, 95);
    if (lidTarget > 0 && !actors.some((a) => a.phase === 'hop' || a.phase === 'popDump' || (a.phase === 'walk' && Math.abs(a.x - layout.cx) < 340))) lidTarget = 0;
    G.lid.setAttribute('transform', `rotate(${(-lidAngle).toFixed(1)} -280 -238)`);
    // dumpster bounce + shake
    dumpBounce = Math.max(0, dumpBounce - dt);
    const bounce = reduced ? 0 : Math.sin(time * 40) * dumpBounce * 6;
    G.dump.setAttribute('transform', `translate(${(layout.cx + bounce).toFixed(1)} ${layout.dY}) scale(${layout.dScale * (1 + dumpBounce * 0.03)} ${layout.dScale * (1 - dumpBounce * 0.03)}) rotate(${(bounce * 0.2).toFixed(2)})`);
    // bins
    for (const b of G.binEls) {
      b.lidT = Math.max(0, b.lidT - dt * 1.4);
      b.rattle = Math.max(0, b.rattle - dt);
      const lift = Math.sin(clamp(b.lidT, 0, 1) * Math.PI) * 60;
      b.lid.setAttribute('transform', `translate(${b.lidT > 0 ? 30 * (1 - b.lidT) : 0} ${-lift}) rotate(${b.lidT > 0 ? -25 * Math.sin(b.lidT * Math.PI) : 0} 0 -134)`);
      const rt = reduced ? 0 : Math.sin(time * 50) * b.rattle * 4;
      b.g.setAttribute('transform', `translate(${(b.x + rt).toFixed(1)} ${b.y}) scale(${b.s})`);
    }
    // particles
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.life += dt;
      p.vy += 1500 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.y > p.floor) { p.y = p.floor; p.vy *= -0.3; p.vx *= 0.6; p.vr *= 0.5; }
      p.g.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.rot.toFixed(0)}) scale(${p.s})`);
      p.g.setAttribute('opacity', clamp(3 - p.life, 0, 1).toFixed(2));
      if (p.life > 3) { p.g.remove(); parts.splice(i, 1); }
    }
    for (let i = texts.length - 1; i >= 0; i--) {
      const t = texts[i];
      t.life += dt;
      const k = t.life;
      const pop = t.big ? ease.back(clamp(k / 0.25, 0, 1)) : 1;
      t.g.setAttribute('transform', `translate(${t.x} ${(t.y - k * 40).toFixed(1)}) scale(${pop.toFixed(3)}) rotate(${t.big ? -6 : 0})`);
      t.g.setAttribute('opacity', clamp(1.4 - k, 0, 1).toFixed(2));
      if (k > 1.4) { t.g.remove(); texts.splice(i, 1); }
    }
    // steam
    if (!reduced && rng.chance(dt * 5)) {
      const c = el('circle', { r: 20, fill: '#c9c3e8' });
      G.steam.append(c);
      puffs.push({ c, x: layout.vx + rng.float(-30, 30), y: H - 80, life: 0, vx: rng.float(-10, 25), max: rng.float(2.5, 4) });
    }
    for (let i = puffs.length - 1; i >= 0; i--) {
      const p = puffs[i];
      p.life += dt; p.y -= 70 * dt; p.x += p.vx * dt;
      const k = p.life / p.max;
      p.c.setAttribute('cx', p.x.toFixed(1)); p.c.setAttribute('cy', p.y.toFixed(1)); p.c.setAttribute('r', (20 + k * 70).toFixed(1));
      p.c.setAttribute('opacity', (Math.sin(k * Math.PI) * 0.18).toFixed(3));
      if (k >= 1) { p.c.remove(); puffs.splice(i, 1); }
    }
    // neon flicker
    if (time > nextNeon) {
      const n = svg.querySelectorAll('.neon');
      const pick = n[Math.floor(rng.next() * n.length)];
      if (pick && !reduced) { pick.style.opacity = '.25'; setTimeoutTicks(0.07, () => { pick.style.opacity = '1'; }); setTimeoutTicks(0.16, () => { pick.style.opacity = '.4'; }); setTimeoutTicks(0.22, () => { pick.style.opacity = '1'; }); }
      nextNeon = time + rng.float(1.5, 5);
    }
    // truck
    if (truck) {
      truck.life += dt;
      const speed = 420 * (layout.narrow ? 0.8 : 1);
      truck.x += speed * dt;
      const bob = Math.sin(truck.life * 18) * 2;
      truck.g.setAttribute('transform', `translate(${truck.x.toFixed(1)} ${(truck.y + bob).toFixed(1)}) scale(${truck.s})`);
      truck.wheels.forEach((w, i) => w.setAttribute('transform', `${truck.base[i]} rotate(${(truck.life * 400) % 360})`));
      truck.beacon.setAttribute('fill', Math.floor(truck.life * 6) % 2 ? '#e2324f' : '#ff9a3d');
      shake = Math.max(shake, reduced ? 0 : 0.12);
      if (truck.x > W + 100) { truck.g.remove(); truck = null; }
    }
    // shake
    shake = Math.max(0, shake - dt);
    const sh = shake * 14;
    svg.style.transform = sh > 0.05 ? `translate(${(Math.sin(time * 61) * sh).toFixed(1)}px, ${(Math.cos(time * 47) * sh * 0.6).toFixed(1)}px)` : '';
    drawRain(dt);
  }

  function drawRain(dt) {
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    if (!drops.length) return;
    const sc = w / 1400;
    ctx.strokeStyle = 'rgba(190,200,255,.42)';
    ctx.lineWidth = Math.max(1, 1.3 * sc);
    ctx.beginPath();
    for (const d of drops) {
      d.y += d.v * 1400 * dt * sc; d.x -= d.v * 260 * dt * sc;
      if (d.y > h) {
        if (Math.random() < 0.5) splashes.push({ x: d.x, y: h * (0.7 + Math.random() * 0.3), life: 0 });
        d.y = -20; d.x = Math.random() * w * 1.2;
      }
      ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + d.l * 0.18 * sc, d.y - d.l * sc);
    }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(190,200,255,.35)';
    ctx.beginPath();
    for (let i = splashes.length - 1; i >= 0; i--) {
      const s = splashes[i];
      s.life += dt;
      const r = s.life * 40 * sc;
      ctx.moveTo(s.x + r, s.y); ctx.ellipse(s.x, s.y, r, r * 0.3, 0, 0, Math.PI * 2);
      if (s.life > 0.35) splashes.splice(i, 1);
    }
    ctx.stroke();
  }
  const splashes = [];

  /* ---------- feed events ---------- */

  const MAX_ACTORS = 16;
  function handle(e) {
    if (e.type === 'status') { stats.mode = e.mode; stats.note = e.note; emit(); return; }
    if (e.type === 'pool') {
      pool = e; stats.shieldedZec = e.shieldedZec; stats.level = e.shieldedZec / e.supplyZec;
      const gh = 150, fill = clamp(stats.level, 0.04, 1) * gh;
      G.gauge?.setAttribute('y', -fill); G.gauge?.setAttribute('height', fill);
      emit(); return;
    }
    if (e.type === 'block') { stats.height = e.height; startTruck(e.height); ticker(`🚛 Garbage truck! New block #${e.height.toLocaleString('en-US')}`); emit(); return; }
    if (e.type !== 'tx') return;
    stats.tonight++;
    const { whale } = raccoonSize(e);
    if (whale) stats.whales++;
    if (e.kind === 'shielded' || e.kind === 'shielding') stats.masked++; else stats.naked++;
    emit();
    const busy = actors.length >= MAX_ACTORS;
    if (e.kind === 'shielded') {
      ticker(whale ? '👑 A whale-sized masked raccoon dove in. Amount: none of your business.' : '🦝 A masked raccoon dove in. Amount: secret.');
      if (!busy) spawnDiver(e);
      const outs = 1 + (rng.chance(0.4) ? 1 : 0);
      for (let i = 0; i < outs; i++) setTimeoutTicks(rng.float(2.2, 6), () => { if (actors.length < MAX_ACTORS + 2) spawnEmerge(); });
    } else if (e.kind === 'shielding') {
      ticker(`🎭 ${fmtZec(e.zec)} ZEC put on a mask (shielded). Welcome to the dumpster.`);
      if (!busy) spawnDiver(e);
      setTimeoutTicks(rng.float(2.5, 7), () => { if (actors.length < MAX_ACTORS + 2) spawnEmerge(); });
    } else if (e.kind === 'deshielding') {
      ticker(`🚪 ${fmtZec(e.zec)} ZEC left the dumpster, mask off.`);
      if (!busy) spawnDeshield(e);
    } else {
      ticker(`🫣 ${fmtZec(e.zec)} ZEC walked by in full view. No mask. Everyone saw.`);
      if (!busy) spawnClumsy(e);
    }
  }

  function emit() { opts.onStats?.({ ...stats }); }
  function ticker(t) { opts.onTicker?.(t); }

  build();
  // a few raccoons already loitering, so the first frame isn't empty
  function seedCrowd(n = 3) {
    for (let i = 0; i < n; i++) setTimeoutTicks(0.3 + i * 0.9, () => spawnEmerge(i % layout.bins.length));
  }

  return {
    tick, handle, seedCrowd,
    rebuild() { const keep = actors.splice(0); keep.forEach((a) => a.g.remove()); parts.forEach((p) => p.g.remove()); parts = []; texts.forEach((t) => t.g.remove()); texts = []; puffs = []; if (truck) { truck.g.remove(); truck = null; } build(); },
    resizeCanvas: sizeCanvas,
    get stats() { return { ...stats }; },
    get width() { return W; },
    // direct controls, for the scroll film and the trailer
    spawn(kind, tx = {}) { handle({ type: 'tx', id: 'x' + Math.floor(rng.next() * 1e9), kind, zec: tx.zec ?? 3.2, actions: tx.actions ?? 4, t: time }); },
    emerge: spawnEmerge,
    truck: (h) => handle({ type: 'block', height: h ?? 3590001 }),
    rummage: () => rummage(true),
    destroy() { svg.remove(); canvas.remove(); },
  };
}

export function fmtZec(z) {
  if (z == null) return '???';
  if (z >= 1000) return Math.round(z).toLocaleString('en-US');
  if (z >= 10) return z.toFixed(1);
  if (z >= 0.01 || z === 0) return z.toFixed(2);
  return String(+z.toPrecision(2)); // tiny amounts: 0.002, not 0.00
}
