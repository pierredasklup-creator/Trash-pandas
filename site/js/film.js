// The scroll film: a tiny cartoon you scrub with your scroll wheel.
// render(p, t): p = story progress 0..1 (scroll), t = clock seconds (idle wiggles). Pure, so the
// trailer renderer can call it frame by frame.
import { makeRng } from '../core/rng.js';
import { generateRaccoon } from '../core/raccoon.js';
import { backdrop, neonSigns } from './alley.js';
import { raccoonSVG, rig, poseRig, idlePose, walkPose, dumpsterSVG, binSVG, TRASH, INK } from './art.js';

const NS = 'http://www.w3.org/2000/svg';
const H = 900;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (p, a, b) => clamp((p - a) / (b - a));
const eo = (t) => 1 - (1 - t) ** 3;
const eb = (t) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;

export const BEATS = [
  { at: 0.00, title: 'Meet a raccoon.', text: 'Rainy night. One raccoon. One very private snack run.' },
  { at: 0.15, title: 'Meet the dumpster.', text: "Zcash calls it the shielded pool. Raccoons call it home." },
  { at: 0.32, title: 'In it goes.', text: 'Every private Zcash transaction is a raccoon diving in.' },
  { at: 0.50, title: 'Out come… raccoons?', text: 'New masks. New hats. Which one is ours? Exactly.' },
  { at: 0.68, title: 'Nobody has ever found the panda.', text: "Not us. Not you. Not a supercomputer. That's maths, not magic." },
  { at: 0.84, title: 'Now picture the whole alley.', text: 'Every masked raccoon makes every other raccoon harder to find.' },
];

function g(attrs = {}, html = '') {
  const e = document.createElementNS(NS, 'g');
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  e.innerHTML = html;
  return e;
}

export function createFilm(host, { wide = true, idp = 'f-' } = {}) {
  const W = wide ? 1600 : 900;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  svg.setAttribute('class', 'film-svg');
  svg.setAttribute('aria-hidden', 'true');
  host.append(svg);
  const bg = backdrop(W, makeRng('bg/film'), idp);
  const cx = W / 2, dY = wide ? 715 : 690, dS = wide ? 1 : 0.8;
  svg.innerHTML = bg.svg + `<g class="neons">${neonSigns(W, bg, idp)}</g>`;
  const defs = svg.querySelector('defs');
  defs.insertAdjacentHTML('beforeend', `<radialGradient id="${idp}spot" cx=".5" cy=".55" r=".5"><stop offset="0" stop-color="#fff3c4" stop-opacity=".0"/><stop offset=".55" stop-color="#000" stop-opacity=".0"/><stop offset="1" stop-color="#05040c" stop-opacity=".88"/></radialGradient>
    <clipPath id="${idp}dclip"><rect x="${cx - 400}" y="-400" width="800" height="${dY - 246 * dS + 400}"/></clipPath>`);
  const neons = svg.querySelector('.neons');
  const binsPos = wide
    ? [[cx - 480, 800, 0.95], [cx - 330, 650, 0.7], [cx + 340, 652, 0.72], [cx + 490, 810, 0.98], [cx - 690, 690, 0.8]]
    : [[cx - 330, 840, 0.78], [cx - 300, 640, 0.58], [cx + 300, 645, 0.6], [cx + 330, 860, 0.8], [cx, 880, 0.0001]];
  const L = {};
  L.binsBack = g(); L.slot = g({ 'clip-path': `url(#${idp}dclip)` }); L.dump = g({ transform: `translate(${cx} ${dY}) scale(${dS})` }, dumpsterSVG({ level: 0.31 }));
  L.crowd = g(); L.front = g(); L.binsFront = g(); L.fx = g(); L.dark = g(); L.ui = g();
  svg.append(L.binsBack, L.slot, L.dump, L.front, L.binsFront, L.crowd, L.fx, L.dark, L.ui);
  const lid = L.dump.querySelector('.lid');
  const bins = binsPos.map(([x, y, s], i) => {
    defs.insertAdjacentHTML('beforeend', `<clipPath id="${idp}bclip${i}"><rect x="${x - 200}" y="-400" width="400" height="${y - 130 * s + 400}"/></clipPath>`);
    const slot = g({ 'clip-path': `url(#${idp}bclip${i})` });
    const b = g({ transform: `translate(${x} ${y}) scale(${s})` }, binSVG());
    (y > dY ? L.binsFront : L.binsBack).append(slot, b);
    return { x, y, s, g: b, slot, lid: b.querySelector('.bin-lid') };
  });
  // darkness + spotlight
  L.dark.innerHTML = `<rect class="night" width="${W}" height="${H}" fill="#05040c"/><rect class="spot" x="${cx - 900}" y="${dY - 900}" width="1800" height="1400" fill="url(#${idp}spot)"/>`;
  const night = L.dark.querySelector('.night'), spot = L.dark.querySelector('.spot');

  const mk = (seed, layer, o = {}) => {
    const e = g({ class: 'rc-actor' }, raccoonSVG(generateRaccoon(seed), o));
    layer.append(e);
    return { e, R: rig(e) };
  };
  const hero = mk('the-hero', L.front, { expression: 'sneaky' });
  const heroR = generateRaccoon('the-hero');
  const emerged = binsPos.slice(0, wide ? 5 : 4).map((b, i) => ({ ...mk('film-out-' + i, L.front, { expression: ['smug', 'happy', 'sneaky', 'smug', 'happy'][i] }), b: bins[i] }));
  const crowd = Array.from({ length: wide ? 12 : 7 }, (_, i) => {
    const r = makeRng('crowd' + i);
    const c = mk('crowd-' + i, L.crowd, { expression: r.pick(['happy', 'smug', 'happy', 'sneaky']), masked: i % 5 !== 3 });
    const onLid = i < (wide ? 4 : 3);
    if (onLid) { c.x = cx + lerp(-200, 200, i / ((wide ? 4 : 3) - 1)) * dS; c.y = dY - 268 * dS; c.s = 0.55 * (wide ? 1 : 0.85); }
    else { const n = (wide ? 12 : 7) - (wide ? 4 : 3), j = i - (wide ? 4 : 3); c.x = lerp(wide ? 130 : 80, W - (wide ? 130 : 80), (j + 0.5 + r.float(-0.25, 0.25)) / n); c.y = r.float(wide ? 790 : 790, wide ? 870 : 870); c.s = r.float(0.62, 0.72) * (wide ? 1 : 0.85); }
    c.flip = r.chance(0.5);
    return c;
  });
  // trash bits
  const trash = Array.from({ length: 9 }, (_, i) => { const e = g({}, TRASH[i % TRASH.length]); L.fx.append(e); const r = makeRng('tr' + i); return { e, vx: r.float(-420, 420), vy: -r.float(520, 820), vr: r.float(-600, 600) }; });
  // texts
  L.ui.innerHTML = `
    <g class="slam" opacity="0"><text x="0" y="0" text-anchor="middle" font-family="'Luckiest Guy',system-ui" font-size="90" fill="#f4b728" stroke="${INK}" stroke-width="12" paint-order="stroke">SLAM!</text></g>
    <g class="qs"></g>
    <g class="zero" opacity="0">
      <rect x="-300" y="-170" width="600" height="250" rx="28" fill="#17131f" stroke="#f4b728" stroke-width="6"/>
      <text x="0" y="-112" text-anchor="middle" font-family="Nunito,system-ui" font-weight="800" font-size="28" fill="#fff">Times anyone has found the panda</text>
      <text x="0" y="50" text-anchor="middle" font-family="'Luckiest Guy',system-ui" font-size="170" fill="#f4b728">0</text>
    </g>`;
  const slam = L.ui.querySelector('.slam'), zero = L.ui.querySelector('.zero'), qs = L.ui.querySelector('.qs');
  qs.innerHTML = emerged.map(() => `<text text-anchor="middle" font-family="'Luckiest Guy',system-ui" font-size="64" fill="#fff" stroke="${INK}" stroke-width="9" paint-order="stroke">?</text>`).join('');
  const qEls = [...qs.children];

  const S = wide ? 0.72 : 0.6;

  function render(p, t = 0) {
    // ---------- lighting ----------
    const lightUp = seg(p, 0.84, 0.92);
    night.setAttribute('opacity', (lerp(0.62, 0.35, seg(p, 0.12, 0.2)) * (1 - lightUp)).toFixed(3));
    spot.setAttribute('opacity', (seg(p, 0.14, 0.2) * (1 - seg(p, 0.48, 0.56))).toFixed(3));
    const neonOn = p > 0.86 ? (Math.sin(t * 7) > -0.95 ? 1 : 0.4) : p > 0.15 ? 0.45 : 0.15;
    neons.setAttribute('opacity', neonOn.toFixed(2));

    // ---------- hero raccoon ----------
    const walkIn = seg(p, 0.02, 0.15);
    const hop = seg(p, 0.34, 0.44);
    let pose = idlePose(t, 1), x, y = dY + 120 * (wide ? 1 : 1.1), rot = 0, sx = 1, sy = 1, op = 1, flip = false;
    const startX = -120, standX = cx - (wide ? 300 : 190);
    if (p < 0.15) { x = lerp(startX, standX, eo(walkIn)); if (walkIn < 1) pose = walkPose(t, { sneak: true, seed: 1 }); }
    else if (p < 0.34) { x = standX; pose.head = Math.sin(t * 1.4) * 10 + 10; }
    else {
      x = standX;
      if (hop < 0.25) { const q = hop / 0.25; sx = 1 + 0.2 * q; sy = 1 - 0.25 * q; pose.armL = 40; pose.armR = -40; }
      else {
        const q = (hop - 0.25) / 0.75;
        x = lerp(standX, cx - 30, q);
        y = lerp(dY + 120, dY - 100, q) - Math.sin(q * Math.PI) * 300;
        sx = 0.86; sy = 1.2; rot = q * 150; pose.armL = 170; pose.armR = -170;
      }
      if (hop > 0.6) { if (hero.e.parentNode !== L.slot) L.slot.append(hero.e); } else if (hero.e.parentNode !== L.front) L.front.append(hero.e);
      if (hop >= 1) op = 0;
    }
    if (p > 0.84) op = 0;
    poseRig(hero.R, { ...pose, x, y: y + (pose.bob || 0), scale: S, flip, rot, sx: (pose.sx || 1) * sx, sy: (pose.sy || 1) * sy, opacity: op });

    // ---------- dumpster lid + bounce ----------
    const lidOpen = seg(p, 0.3, 0.36) * (1 - seg(p, 0.43, 0.45)) * 0.7;
    const slamK = seg(p, 0.44, 0.5);
    const shake = slamK > 0 && slamK < 1 ? Math.sin(slamK * 60) * (1 - slamK) * 8 : 0;
    lid.setAttribute('transform', `rotate(${(-lidOpen * 80 + (slamK > 0 && slamK < 1 ? Math.sin(slamK * 30) * (1 - slamK) * 6 : 0)).toFixed(1)} -280 -238)`);
    L.dump.setAttribute('transform', `translate(${(cx + shake).toFixed(1)} ${dY}) scale(${dS})`);
    // slam text + trash
    slam.setAttribute('opacity', slamK > 0 && slamK < 1 ? '1' : '0');
    slam.setAttribute('transform', `translate(${cx} ${dY - 330 * dS}) scale(${(eb(clamp(slamK * 4)) * (1 + slamK * 0.2)).toFixed(3)}) rotate(-8)`);
    const tt = seg(p, 0.44, 0.56) * 1.3;
    trash.forEach((b) => {
      const vis = tt > 0 && tt < 1.3;
      b.e.setAttribute('opacity', vis ? clamp(1.3 - tt).toFixed(2) : 0);
      const xx = cx + b.vx * tt, yy = dY - 250 * dS + b.vy * tt + 1500 * tt * tt * 0.5;
      b.e.setAttribute('transform', `translate(${xx.toFixed(1)} ${Math.min(yy, dY + 140).toFixed(1)}) rotate(${(b.vr * tt).toFixed(0)}) scale(1.3)`);
    });

    // ---------- emerge from bins ----------
    emerged.forEach((m, i) => {
      const k = seg(p, 0.52 + i * 0.025, 0.58 + i * 0.025);
      const b = m.b;
      const lidLift = Math.sin(clamp(k * 1.4) * Math.PI) * 70;
      b.lid.setAttribute('transform', `translate(0 ${-lidLift}) rotate(${-Math.sin(clamp(k * 1.4) * Math.PI) * 20} 0 -134)`);
      let mp = idlePose(t, i + 2), my, mx = b.x, msx = 1, msy = 1;
      const land = b.y + 40 * b.s;
      if (k <= 0) { my = b.y + 200; }
      else if (k < 0.5 && false) {}
      else if (k < 0.5) { const q = k / 0.5; my = lerp(b.y + 60 * b.s, b.y - 200 * b.s, eo(q)); msx = 0.86; msy = 1.2; mp.armL = 160; mp.armR = -160; }
      else { const q = (k - 0.5) / 0.5; mx = lerp(b.x, b.x + (b.x < cx ? 1 : -1) * 100 * b.s, q); my = lerp(b.y - 200 * b.s, land, q * q) - Math.sin(q * Math.PI) * 40; if (q > 0.85) { const sq = (q - 0.85) / 0.15; msx = 1 + Math.sin(sq * Math.PI) * 0.2; msy = 1 - Math.sin(sq * Math.PI) * 0.2; } }
      if (k >= 1) mx = b.x + (b.x < cx ? 1 : -1) * 100 * b.s;
      // shrug in the "nobody found it" beat
      const shrug = seg(p, 0.7, 0.74) * (1 - seg(p, 0.84, 0.86));
      if (shrug > 0) { mp.armL = lerp(mp.armL, 150, shrug); mp.armR = lerp(mp.armR, -150, shrug); mp.head = Math.sin(t * 3 + i) * 8; }
      const hide = p > 0.86 ? 0 : 1;
      if (k > 0 && k < 0.5) { if (m.e.parentNode !== b.slot) b.slot.append(m.e); } else if (m.e.parentNode !== L.front) L.front.append(m.e);
      poseRig(m.R, { ...mp, x: mx, y: my, scale: S * b.s * 1.2, flip: b.x > cx, sx: (mp.sx || 1) * msx, sy: (mp.sy || 1) * msy, opacity: k > 0 ? hide : 0 });
      // question marks
      const qk = seg(p, 0.6, 0.64) * (1 - seg(p, 0.68, 0.7));
      qEls[i].setAttribute('opacity', qk.toFixed(2));
      qEls[i].setAttribute('transform', `translate(${mx} ${my - 260 * S * b.s * 1.2 + Math.sin(t * 4 + i) * 8}) scale(${(0.7 + 0.3 * eb(clamp(qk))).toFixed(2)})`);
      // bins left in the dumpster clip need fake clip: handled by L.slot only for the dumpster; bins rise from behind themselves.
    });
    // the "0" card
    const zk = seg(p, 0.7, 0.75) * (1 - seg(p, 0.84, 0.87));
    zero.setAttribute('opacity', zk.toFixed(2));
    zero.setAttribute('transform', `translate(${cx} ${wide ? 330 : 320}) scale(${(eb(clamp(zk)) * (wide ? 1 : 0.95)).toFixed(3)})`);

    // ---------- the crowd ----------
    crowd.forEach((c, i) => {
      const k = seg(p, 0.86 + i * 0.008, 0.9 + i * 0.008);
      const ip = idlePose(t * 1.6, i + 9);
      const hopY = Math.abs(Math.sin(t * 5 + i)) * 26 * k;
      ip.armL = 120 + Math.sin(t * 5 + i) * 40; ip.armR = -120 - Math.sin(t * 5 + i) * 40;
      poseRig(c.R, { ...ip, x: c.x, y: c.y - hopY + (1 - eo(k)) * 60, scale: c.s, flip: c.flip, opacity: k, sx: 1 + (hopY < 3 && k > 0 ? 0.08 : 0), sy: 1 - (hopY < 3 && k > 0 ? 0.08 : 0) });
    });
  }

  return { render, svg, W };
}
