// TRASH PANDAS character + prop art. Everything is crisp vector SVG, generated from data.
// Style: Saturday-morning cartoon shapes, thick ink outlines, flat fills, one soft shade.
// Raccoon origin is at the feet (0,0); a standard raccoon is ~200 units tall.

export const INK = '#17131f';
const HATCOL = ['#e2324f', '#2c6cf0', '#f4b728', '#25e4c9', '#8f6cff', '#ff7a2f', '#2fbf71', '#ff4fa3'];
const ol = `stroke="${INK}" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"`;
const ol3 = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;

const hatColor = (r, k = 0) => HATCOL[((r.id >>> 5) + k * 3) % HATCOL.length];

/* ---------- heads-up: everything in head-local coords below is relative to the head centre ---------- */

function ears(r) {
  const f = r.fur;
  const ear = (s) => `<g class="rc-ear${s < 0 ? 'L' : 'R'}"><path d="M${-60 * s} -30 L${-52 * s} -84 L${-16 * s} -56 Z" fill="${f.dark}" ${ol}/>` +
    `<path d="M${-52 * s} -40 L${-48 * s} -70 L${-28 * s} -54 Z" fill="#f29bb0"/></g>`;
  return ear(1) + ear(-1);
}

function headShape(r) {
  const f = r.fur;
  return `<path d="M-60 -6 C-64 -50 -30 -66 0 -66 C30 -66 64 -50 60 -6 L76 8 L58 12 C52 34 26 44 0 44 C-26 44 -52 34 -58 12 L-76 8 Z" fill="${f.base}" ${ol}/>` +
    `<path d="M-40 -56 C-20 -64 20 -64 40 -56 C24 -50 -24 -50 -40 -56Z" fill="${f.light}" opacity=".35"/>` +
    // white brows + muzzle
    `<ellipse cx="-26" cy="-30" rx="15" ry="6" fill="${f.light}"/><ellipse cx="26" cy="-30" rx="15" ry="6" fill="${f.light}"/>` +
    `<path d="M-34 14 C-34 -4 -14 -6 0 -2 C14 -6 34 -4 34 14 C34 34 14 40 0 40 C-14 40 -34 34 -34 14Z" fill="${f.light}"/>` +
    `<circle cx="-40" cy="20" r="7" fill="#ff8fa8" opacity=".55"/><circle cx="40" cy="20" r="7" fill="#ff8fa8" opacity=".55"/>`;
}

// No mask: big pale eye patches and a nervous sweat drop. Everyone can see you.
const bareFace = (r) =>
  `<ellipse cx="-23" cy="-9" rx="19" ry="16" fill="${r.fur.light}"/><ellipse cx="23" cy="-9" rx="19" ry="16" fill="${r.fur.light}"/>` +
  `<path d="M52 -40 C46 -30 46 -24 52 -22 C58 -24 58 -30 52 -40Z" fill="#8fd4ff" stroke="${INK}" stroke-width="2"/>`;

// The natural raccoon mask. Transparent (unshielded) raccoons don't get one. That's the joke.
const naturalMask = (r) =>
  `<path d="M-60 -6 C-52 -30 -18 -26 0 -12 C18 -26 52 -30 60 -6 C52 14 22 12 0 4 C-22 12 -52 14 -60 -6Z" fill="${r.fur.dark}" ${ol3}/>`;

function eyes(r, expr) {
  const sh = r.eyeShine;
  const open = (x, big) => `<circle cx="${x}" cy="-8" r="${big ? 15 : 12.5}" fill="#fff" ${ol3}/>` +
    `<circle cx="${x + (expr === 'sneaky' ? 4 : 1)}" cy="-6" r="${big ? 4.5 : 6.5}" fill="${INK}"/>` +
    `<circle cx="${x + 3}" cy="-10" r="2.4" fill="${sh}"/>`;
  let s;
  if (expr === 'happy') {
    s = [-22, 22].map((x) => `<path d="M${x - 10} -6 Q${x} -18 ${x + 10} -6" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`).join('');
  } else if (expr === 'dizzy') {
    s = [-22, 22].map((x) => `<circle cx="${x}" cy="-8" r="11" fill="#fff" ${ol3}/><path d="M${x - 6} -14 L${x + 6} -2 M${x + 6} -14 L${x - 6} -2" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`).join('');
  } else {
    s = open(-22, expr === 'shock') + open(22, expr === 'shock');
    if (expr === 'sneaky' || expr === 'smug') {
      const lid = (x, tilt) => `<path d="M${x - 13} -9 Q${x} ${-24 + tilt} ${x + 13} -9 L${x + 13} -22 L${x - 13} -22Z" fill="${r.fur.dark}" ${ol3}/>`;
      s += lid(-22, expr === 'smug' ? 2 : 0) + lid(22, expr === 'smug' ? -6 : 0);
    }
    if (expr === 'sad') s += [-22, 22].map((x, i) => `<path d="M${x - 12} ${i ? -20 : -16} L${x + 12} ${i ? -16 : -20}" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`).join('');
  }
  return `<g class="rc-eyes">${s}</g>`;
}

function nose(expr) {
  const mouth = {
    happy: `<path d="M-12 22 Q-6 30 0 22 Q6 30 12 22" fill="none" ${ol3}/>`,
    shock: `<ellipse cx="0" cy="28" rx="7" ry="9" fill="#5a1626" ${ol3}/>`,
    sneaky: `<path d="M-8 24 Q4 30 14 20" fill="none" ${ol3}/>`,
    smug: `<path d="M-10 24 Q4 28 14 18" fill="none" ${ol3}/>`,
    sad: `<path d="M-10 28 Q0 20 10 28" fill="none" ${ol3}/>`,
    dizzy: `<path d="M-10 26 q5 -5 10 0 q5 5 10 0" fill="none" ${ol3}/>`,
  }[expr] || `<path d="M-12 22 Q-6 30 0 22 Q6 30 12 22" fill="none" ${ol3}/>`;
  return `<path d="M-9 8 Q0 4 9 8 Q6 16 0 17 Q-6 16 -9 8Z" fill="${INK}"/><ellipse cx="-3" cy="9" rx="3" ry="1.6" fill="#fff" opacity=".7"/>` + mouth +
    `<path d="M-30 18 L-52 14 M-30 23 L-52 24 M30 18 L52 14 M30 23 L52 24" stroke="${INK}" stroke-width="1.6" opacity=".55"/>`;
}

// The trait mask, worn over the eyes.
function traitMask(r) {
  const c = r.mask.color;
  switch (r.mask.id) {
    case 'bandit': return `<path d="M-64 -8 C-54 -34 -18 -30 0 -16 C18 -30 54 -34 64 -8 C54 16 22 14 0 6 C-22 14 -54 16 -64 -8Z" fill="${c}"/>`;
    case 'domino': return `<path d="M-62 -10 C-50 -30 -16 -26 0 -14 C16 -26 50 -30 62 -10 C54 10 20 10 0 4 C-20 10 -54 10 -62 -10Z" fill="${c}" ${ol3}/><path d="M60 -8 Q80 -10 86 4 M60 -4 Q76 6 76 18" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`;
    case 'luchador': return `<path d="M-56 -40 C-40 -70 40 -70 56 -40 C64 -10 56 10 40 14 L-40 14 C-56 10 -64 -10 -56 -40Z" fill="${c}" ${ol3}/>` +
      `<path d="M-38 -8 C-34 -24 -10 -24 -6 -8 C-10 4 -34 4 -38 -8Z M38 -8 C34 -24 10 -24 6 -8 C10 4 34 4 38 -8Z" fill="#fff" ${ol3}/>` +
      `<path d="M0 -58 L8 -40 L0 -26 L-8 -40Z" fill="#f4b728" ${ol3}/>`;
    case 'shades': {
      const heart = (x) => `<path d="M${x} 4 C${x - 22} -8 ${x - 18} -28 ${x - 6} -24 C${x - 2} -22 ${x} -18 ${x} -16 C${x} -18 ${x + 2} -22 ${x + 6} -24 C${x + 18} -28 ${x + 22} -8 ${x} 4Z" fill="${c}" ${ol3}/>`;
      return heart(-22) + heart(22) + `<path d="M-10 -16 L10 -16" ${ol3}/><path d="M-30 -20 l6 4" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`;
    }
    case 'ninja': return `<path d="M-64 -24 L64 -24 L64 6 L-64 6Z" fill="${c}" ${ol3}/><path d="M-40 -9 C-30 -18 -14 -18 -6 -9 C-14 -2 -30 -2 -40 -9Z M40 -9 C30 -18 14 -18 6 -9 C14 -2 30 -2 40 -9Z" fill="#fff" ${ol3}/><circle cx="-23" cy="-9" r="4" fill="${INK}"/><circle cx="23" cy="-9" r="4" fill="${INK}"/><path d="M62 -16 Q84 -20 92 -6 M62 -6 Q80 4 82 18" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"/>`;
    case 'star': {
      const star = (x) => { let p = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? 9 : 19; p += (i ? 'L' : 'M') + (x + Math.cos(a) * rr).toFixed(1) + ' ' + (-8 + Math.sin(a) * rr).toFixed(1); } return `<path d="${p}Z" fill="${c}" ${ol3}/><circle cx="${x}" cy="-8" r="6" fill="#fff" ${ol3}/><circle cx="${x + 1}" cy="-7" r="3" fill="${INK}"/>`; };
      return star(-22) + star(22);
    }
    case 'visor': return `<path d="M-60 -24 Q0 -34 60 -24 L56 4 Q0 12 -56 4Z" fill="${c}" ${ol3}/><path d="M-46 -18 L40 -22" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/><path d="M-50 -4 L-30 -6" stroke="#fff" stroke-width="2" opacity=".6"/>`;
    case 'opera': return `<path d="M-60 -16 C-50 -42 -14 -34 0 -18 C14 -34 50 -42 60 -16 C56 6 24 10 0 2 C-24 10 -56 6 -60 -16Z" fill="${c}" ${ol3}/><path d="M-60 -16 L-72 -36 M60 -16 L72 -36" stroke="#f4b728" stroke-width="4" stroke-linecap="round"/><circle cx="-72" cy="-38" r="4" fill="#f4b728"/><circle cx="72" cy="-38" r="4" fill="#f4b728"/>` +
      `<path d="M-38 -10 C-32 -20 -14 -20 -8 -10 C-14 -2 -32 -2 -38 -10Z M38 -10 C32 -20 14 -20 8 -10 C14 -2 32 -2 38 -10Z" fill="#fff" ${ol3}/><circle cx="-22" cy="-9" r="4" fill="${INK}"/><circle cx="22" cy="-9" r="4" fill="${INK}"/>`;
    case 'monocle': return `<circle cx="22" cy="-8" r="16" fill="#cfe8ff" fill-opacity=".25" stroke="#f4b728" stroke-width="4"/><path d="M36 0 Q44 30 30 50" fill="none" stroke="#f4b728" stroke-width="2"/>`;
    case 'sleep': return `<path d="M-56 -58 Q0 -72 56 -58 L52 -36 Q0 -46 -52 -36Z" fill="${c}" ${ol3}/><path d="M-36 -48 q8 6 16 0 M20 -48 q8 6 16 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`;
    case 'disco': {
      let dots = '';
      for (let i = 0; i < 16; i++) dots += `<rect x="${-56 + (i % 8) * 14}" y="${-20 + Math.floor(i / 8) * 10}" width="8" height="6" fill="${i % 3 ? '#fff' : '#ff4fa3'}" opacity=".85"/>`;
      return `<path d="M-62 -24 L62 -24 L58 4 L-58 4Z" fill="${c}" ${ol3}/>${dots}<path d="M-34 -10 C-28 -18 -16 -18 -10 -10 C-16 -4 -28 -4 -34 -10Z M34 -10 C28 -18 16 -18 10 -10 C16 -4 28 -4 34 -10Z" fill="${INK}"/>`;
    }
    case 'zorro': return `<path d="M-66 -12 C-50 -32 -16 -28 0 -16 C16 -28 50 -32 66 -12 C54 12 20 10 0 4 C-20 10 -54 12 -66 -12Z" fill="${c}" ${ol3}/><path d="M-64 -10 Q-92 -6 -98 12 M-64 -4 Q-84 10 -82 26" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"/>`;
    default: return '';
  }
}
// masks that cover the eyes completely (eyes are drawn inside the mask)
const COVERS_EYES = new Set(['shades', 'ninja', 'star', 'visor', 'opera', 'disco']);

const HAT_TOP = { none: -66, beanie: -100, cap: -96, tophat: -150, bucket: -100, party: -138, chef: -128, beret: -84, propeller: -112, hardhat: -102, cowboy: -110, halo: -100, lid: -82 };

function hat(r) {
  const c = hatColor(r), c2 = hatColor(r, 1);
  switch (r.hat.id) {
    case 'beanie': return `<path d="M-50 -48 C-50 -104 50 -104 50 -48Z" fill="${c}" ${ol}/><path d="M-30 -90 L-30 -54 M-10 -96 L-10 -54 M10 -96 L10 -54 M30 -90 L30 -54" stroke="${INK}" stroke-width="2" opacity=".25"/><rect x="-54" y="-58" width="108" height="16" rx="8" fill="${c2}" ${ol}/><circle cx="0" cy="-104" r="11" fill="#fff" ${ol}/>`;
    case 'cap': return `<path d="M-48 -50 C-48 -98 48 -98 48 -50Z" fill="${c}" ${ol}/><path d="M-44 -56 L-86 -44 L-82 -32 L-40 -46Z" fill="${c2}" ${ol}/><circle cx="0" cy="-94" r="5" fill="${c2}" ${ol3}/>`;
    case 'tophat': return `<rect x="-32" y="-140" width="64" height="86" rx="4" fill="#22202c" ${ol}/><rect x="-32" y="-78" width="64" height="12" fill="${c}"/><ellipse cx="0" cy="-54" rx="54" ry="10" fill="#22202c" ${ol}/><path d="M-22 -132 L-22 -82" stroke="#fff" stroke-width="3" opacity=".25"/>`;
    case 'bucket': return `<path d="M-40 -96 L40 -96 L50 -56 L-50 -56Z" fill="${c}" ${ol}/><ellipse cx="0" cy="-56" rx="68" ry="11" fill="${c}" ${ol}/><path d="M-44 -70 L44 -70" stroke="${INK}" stroke-width="2" opacity=".3"/>`;
    case 'party': return `<g transform="rotate(14 0 -60)"><path d="M-28 -58 L0 -134 L28 -58Z" fill="${c}" ${ol}/><path d="M-18 -84 L16 -78 M-8 -110 L8 -106" stroke="${c2}" stroke-width="7"/><circle cx="0" cy="-136" r="9" fill="${c2}" ${ol3}/></g>`;
    case 'chef': return `<circle cx="-24" cy="-96" r="22" fill="#fff" ${ol}/><circle cx="24" cy="-96" r="22" fill="#fff" ${ol}/><circle cx="0" cy="-110" r="26" fill="#fff" ${ol}/><rect x="-36" y="-82" width="72" height="26" rx="6" fill="#fff" ${ol}/>`;
    case 'beret': return `<ellipse cx="-8" cy="-62" rx="56" ry="18" transform="rotate(-10 -8 -62)" fill="${c}" ${ol}/><path d="M-8 -80 l4 -12" ${ol}/>`;
    case 'propeller': return `<path d="M-48 -50 C-48 -98 48 -98 48 -50Z" fill="${c}" ${ol}/><path d="M-48 -50 C-30 -100 -10 -96 0 -96 L0 -50Z" fill="${c2}"/><path d="M0 -96 L0 -110" ${ol}/><g class="rc-prop" transform="translate(0 -112)"><ellipse cx="-22" cy="0" rx="22" ry="5" fill="${c2}" ${ol3}/><ellipse cx="22" cy="0" rx="22" ry="5" fill="${c}" ${ol3}/></g>`;
    case 'hardhat': return `<path d="M-52 -50 C-52 -106 52 -106 52 -50Z" fill="#ffc928" ${ol}/><rect x="-64" y="-56" width="128" height="10" rx="5" fill="#ffc928" ${ol}/><path d="M-8 -100 L-8 -56 L8 -56 L8 -100" fill="#f0b400" ${ol3}/>`;
    case 'cowboy': return `<path d="M-36 -58 C-40 -110 -14 -104 0 -94 C14 -104 40 -110 36 -58Z" fill="#9a5b33" ${ol}/><path d="M-84 -66 C-60 -44 60 -44 84 -66 C70 -46 -70 -46 -84 -66Z" fill="#9a5b33" ${ol}/><path d="M-36 -64 L36 -64" stroke="${c}" stroke-width="7"/>`;
    case 'halo': return `<ellipse cx="0" cy="-92" rx="36" ry="9" fill="none" stroke="#ffe27a" stroke-width="7"/><ellipse cx="0" cy="-92" rx="36" ry="9" fill="none" stroke="#fff" stroke-width="2" opacity=".8"/>`;
    case 'lid': return `<g transform="rotate(-12 0 -62)"><ellipse cx="0" cy="-62" rx="58" ry="13" fill="#9aa3b5" ${ol}/><path d="M-40 -64 L40 -64" stroke="#fff" stroke-width="2" opacity=".4"/><path d="M-12 -72 C-12 -86 12 -86 12 -72" fill="none" ${ol}/></g>`;
    default: return '';
  }
}

function crown(r) {
  const y = (HAT_TOP[r.hat.id] ?? -66) + 4;
  return `<g transform="translate(${r.hat.id === 'none' ? 4 : 10} ${y}) rotate(-10) scale(.9)"><path d="M-20 0 L-24 -26 L-10 -12 L0 -32 L10 -12 L24 -26 L20 0Z" fill="#f4b728" ${ol3}/><circle cx="0" cy="-8" r="4" fill="#e2324f"/><circle cx="-12" cy="-6" r="2.5" fill="#25e4c9"/><circle cx="12" cy="-6" r="2.5" fill="#25e4c9"/></g>`;
}

/* ---------- body-level parts (global coords, feet at 0,0) ---------- */

function geom(r) {
  const rx = 40 + r.chonk * 18;
  return { rx, ry: 50, cy: -58, sx: rx - 10 };
}

function tail(r) {
  const f = r.fur;
  const d = `M${geom(r).rx - 16} -34 C${geom(r).rx + 46} -26 ${geom(r).rx + 70} -84 ${geom(r).rx + 40} -128`;
  const len = 190, seg = len / (r.tailRings * 2);
  return `<g class="rc-tail"><path d="${d}" fill="none" stroke="${INK}" stroke-width="35" stroke-linecap="round"/>` +
    `<path d="${d}" fill="none" stroke="${f.base}" stroke-width="27" stroke-linecap="round"/>` +
    `<path d="${d}" fill="none" stroke="${f.dark}" stroke-width="27" stroke-dasharray="${seg.toFixed(1)} ${seg.toFixed(1)}" stroke-dashoffset="${(seg * 0.5).toFixed(1)}"/>` +
    `<circle cx="${geom(r).rx + 40}" cy="-128" r="13.5" fill="${f.dark}"/></g>`;
}

function body(r) {
  const f = r.fur, g = geom(r);
  return `<g class="rc-legL"><ellipse cx="-22" cy="-6" rx="17" ry="10" fill="${f.dark}" ${ol}/></g>` +
    `<g class="rc-legR"><ellipse cx="22" cy="-6" rx="17" ry="10" fill="${f.dark}" ${ol}/></g>` +
    `<path d="M${-g.rx} ${g.cy} C${-g.rx} ${g.cy - 60} ${g.rx} ${g.cy - 60} ${g.rx} ${g.cy} C${g.rx} ${g.cy + 44} ${-g.rx} ${g.cy + 44} ${-g.rx} ${g.cy}Z" fill="${f.base}" ${ol}/>` +
    `<path d="M${-g.rx + 6} ${g.cy + 6} C${-g.rx + 10} ${g.cy + 36} ${g.rx - 10} ${g.cy + 36} ${g.rx - 6} ${g.cy + 6} C${g.rx - 14} ${g.cy + 30} ${-g.rx + 14} ${g.cy + 30} ${-g.rx + 6} ${g.cy + 6}Z" fill="${f.dark}" opacity=".35"/>` +
    `<ellipse cx="0" cy="${g.cy + 2}" rx="${g.rx * 0.58}" ry="32" fill="${f.light}"/>`;
}

function arm(r, side, item) {
  const f = r.fur, g = geom(r), x = side * g.sx;
  return `<g class="rc-arm${side < 0 ? 'L' : 'R'}" transform="translate(${x} -86)">${item ? item.behind || '' : ''}` +
    `<path d="M0 0 L${side * 12} 34" stroke="${INK}" stroke-width="19" stroke-linecap="round"/><path d="M0 0 L${side * 12} 34" stroke="${f.dark}" stroke-width="12" stroke-linecap="round"/>` +
    `${item ? item.front || '' : ''}</g>`;
}

// Held items, drawn in arm-local coords; hand is at (±12, 34).
function heldItem(r) {
  switch (r.accessory.id) {
    case 'flashlight': return { side: 1, front: `<path d="M18 38 L120 4 L132 60Z" fill="#fff6c4" opacity=".22" class="rc-beam"/><rect x="2" y="28" width="26" height="12" rx="3" transform="rotate(-14 12 34)" fill="#3b3f52" ${ol3}/><rect x="24" y="26" width="6" height="14" transform="rotate(-14 12 34)" fill="#fff6c4" ${ol3}/>` };
    case 'fishbone': return { side: -1, front: `<g transform="translate(-14 40) rotate(-30)"><path d="M-26 0 L22 0" ${ol3}/><path d="M-16 -8 L-16 8 M-6 -10 L-6 10 M4 -10 L4 10 M14 -8 L14 8" stroke="#eef" stroke-width="3" stroke-linecap="round"/><path d="M22 0 L34 -10 L34 10Z" fill="#eef" ${ol3}/><circle cx="-30" cy="0" r="7" fill="#eef" ${ol3}/></g>` };
    case 'pizza': return { side: 1, front: `<g transform="translate(16 38) rotate(20)"><path d="M0 0 L40 -12 L30 26Z" fill="#ffcf5a" ${ol3}/><path d="M40 -12 L30 26" stroke="#c97a2c" stroke-width="7" stroke-linecap="round"/><circle cx="18" cy="2" r="4" fill="#e2324f"/><circle cx="26" cy="12" r="3.5" fill="#e2324f"/></g>` };
    case 'umbrella': return { side: 1, behind: `<path d="M12 34 L12 -170" ${ol}/><path d="M-78 -150 C-70 -220 94 -220 102 -150 C82 -162 62 -162 48 -150 C32 -162 -8 -162 -24 -150 C-40 -162 -62 -162 -78 -150Z" fill="${hatColor(r, 2)}" ${ol}/><path d="M12 -206 L12 -150 M-30 -194 L-24 -150 M54 -194 L48 -150" stroke="${INK}" stroke-width="2" opacity=".35"/>` };
    case 'balloon': return { side: -1, behind: `<path d="M-12 34 C-30 -20 0 -60 -26 -140" fill="none" stroke="#fff" stroke-width="2"/><ellipse cx="-26" cy="-170" rx="28" ry="34" fill="${hatColor(r, 1)}" ${ol}/><ellipse cx="-36" cy="-182" rx="6" ry="10" fill="#fff" opacity=".5"/>` };
    default: return null;
  }
}

function backItems(r) {
  const g = geom(r);
  if (r.accessory.id === 'cape') return `<path d="M${-g.sx} -96 C${-g.rx - 30} -50 ${-g.rx - 20} -10 ${-g.rx - 30} -4 L${g.rx + 4} -4 C${g.rx} -30 ${g.rx} -70 ${g.sx} -96Z" fill="#e2324f" ${ol} class="rc-cape"/>`;
  if (r.accessory.id === 'backpack') return `<rect x="${-g.rx - 22}" y="-108" width="48" height="66" rx="14" fill="${hatColor(r, 3)}" ${ol}/><rect x="${-g.rx - 16}" y="-74" width="30" height="20" rx="6" fill="${hatColor(r, 4)}" ${ol3}/><path d="M${-g.rx - 4} -100 q10 -18 26 -8" stroke="#ffcf5a" stroke-width="6" fill="none"/>`;
  return '';
}

function frontItems(r) {
  const c = hatColor(r, 2);
  switch (r.accessory.id) {
    case 'scarf': return `<path d="M-36 -100 Q0 -84 36 -100 L38 -88 Q0 -72 -38 -88Z" fill="${c}" ${ol}/><path d="M18 -88 L28 -50 L14 -50 L8 -84Z" fill="${c}" ${ol}/><path d="M16 -60 L28 -60" stroke="#fff" stroke-width="3" opacity=".6"/>`;
    case 'bowtie': return `<path d="M0 -94 L-22 -106 L-22 -82Z M0 -94 L22 -106 L22 -82Z" fill="${c}" ${ol3}/><circle cx="0" cy="-94" r="6" fill="${c}" ${ol3}/>`;
    case 'zchain': return `<path d="M-26 -98 Q0 -62 26 -98" fill="none" stroke="#f4b728" stroke-width="4" stroke-dasharray="5 3"/><circle cx="0" cy="-70" r="14" fill="#f4b728" ${ol3}/><path d="M-6 -77 L6 -77 L-6 -63 L6 -63 M0 -80 L0 -77 M0 -63 L0 -60" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`;
    case 'backpack': { const g = geom(r); return `<path d="M${-g.sx + 4} -104 L${-g.sx + 14} -46" stroke="#3b3f52" stroke-width="7" stroke-linecap="round"/>`; }
    default: return '';
  }
}

function headphones(r) {
  if (r.accessory.id !== 'headphones') return '';
  const c = hatColor(r, 1);
  return `<path d="M-58 -4 C-62 -84 62 -84 58 -4" fill="none" stroke="${INK}" stroke-width="10"/><path d="M-58 -4 C-62 -84 62 -84 58 -4" fill="none" stroke="#3b3f52" stroke-width="5"/>` +
    `<rect x="-72" y="-20" width="20" height="34" rx="9" fill="${c}" ${ol3}/><rect x="52" y="-20" width="20" height="34" rx="9" fill="${c}" ${ol3}/>`;
}

/**
 * Raccoon SVG (a <g> string). opts:
 *   masked (default true): false draws a "transparent" raccoon: no natural mask, no trait mask, slightly embarrassed
 *   expression: happy | sneaky | shock | smug | sad | dizzy
 *   crown: tiny whale crown
 *   items: false hides held items/hats (used when diving)
 */
export function raccoonSVG(r, opts = {}) {
  const masked = opts.masked !== false;
  const expr = opts.expression || (masked ? 'sneaky' : 'shock');
  const held = opts.items === false ? null : heldItem(r);
  const showMask = masked && opts.traitMask !== false;
  const eyesFirst = !(showMask && COVERS_EYES.has(r.mask.id));
  const head = `<g class="rc-head" transform="translate(0 -128)">` +
    ears(r) + headShape(r) + (masked ? naturalMask(r) : bareFace(r)) +
    (eyesFirst ? (showMask ? traitMask(r) : '') + eyes(r, expr) : eyes(r, expr) + traitMask(r)) + nose(expr) +
    (opts.items === false ? '' : headphones(r) + hat(r)) + (opts.crown ? crown(r) : '') +
    `</g>`;
  return `<g class="rc-squash"><g class="rc-lean">` +
    (opts.items === false ? '' : backItems(r)) + tail(r) + body(r) + (opts.items === false ? '' : frontItems(r)) +
    arm(r, -1, held && held.side < 0 ? held : null) + arm(r, 1, held && held.side > 0 ? held : null) +
    head + `</g></g>`;
}

/** A standalone <svg> of one raccoon, for cards and the gallery. */
export function raccoonCardSVG(r, opts = {}) {
  const pad = opts.pad ?? 30;
  const vb = `${-130 - pad} ${-300 - pad} ${260 + pad * 2} ${320 + pad * 2}`;
  return `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(r.name)}"><ellipse cx="0" cy="2" rx="80" ry="12" fill="#000" opacity=".25"/>${raccoonSVG(r, opts)}</svg>`;
}

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* ---------- rig: cheap per-frame animation of a raccoon's parts ---------- */

export function rig(el) {
  const q = (c) => el.querySelector('.' + c);
  return {
    el, squash: q('rc-squash'), lean: q('rc-lean'), head: q('rc-head'), tail: q('rc-tail'),
    armL: q('rc-armL'), armR: q('rc-armR'), legL: q('rc-legL'), legR: q('rc-legR'), eyes: q('rc-eyes'), prop: q('rc-prop'),
    armLx: 0, armRx: 0,
  };
}

/**
 * Pose a rig. s = { x, y, scale, flip, sx, sy, lean, head, tail, armL, armR, legL, legR, blink, prop, opacity }
 * Squash and stretch happen around the feet so they plant on the ground.
 */
export function poseRig(R, s) {
  const sc = s.scale ?? 1, fl = s.flip ? -1 : 1;
  R.el.setAttribute('transform', `translate(${(s.x ?? 0).toFixed(1)} ${(s.y ?? 0).toFixed(1)}) scale(${(sc * fl).toFixed(3)} ${sc.toFixed(3)})${s.rot ? ` rotate(${s.rot.toFixed(1)})` : ''}`);
  if (s.opacity !== undefined) R.el.setAttribute('opacity', s.opacity.toFixed(2));
  R.squash.setAttribute('transform', `scale(${(s.sx ?? 1).toFixed(3)} ${(s.sy ?? 1).toFixed(3)})`);
  R.lean.setAttribute('transform', `rotate(${(s.lean ?? 0).toFixed(1)} 0 -20)`);
  if (R.head) R.head.setAttribute('transform', `translate(0 ${(-128 + (s.headY ?? 0)).toFixed(1)}) rotate(${(s.head ?? 0).toFixed(1)})`);
  if (R.tail) R.tail.setAttribute('transform', `rotate(${(s.tail ?? 0).toFixed(1)} 36 -36)`);
  if (R.armL) R.armL.setAttribute('transform', `${R.armL.getAttribute('transform').replace(/ rotate\(.*\)/, '')} rotate(${(s.armL ?? 0).toFixed(1)})`);
  if (R.armR) R.armR.setAttribute('transform', `${R.armR.getAttribute('transform').replace(/ rotate\(.*\)/, '')} rotate(${(s.armR ?? 0).toFixed(1)})`);
  if (R.legL) R.legL.setAttribute('transform', `translate(0 ${(s.legL ?? 0).toFixed(1)})`);
  if (R.legR) R.legR.setAttribute('transform', `translate(0 ${(s.legR ?? 0).toFixed(1)})`);
  if (R.eyes) R.eyes.setAttribute('transform', `translate(0 -8) scale(1 ${(s.blink ?? 1).toFixed(2)}) translate(0 8)`);
  if (R.prop) R.prop.setAttribute('transform', `translate(0 -112) scale(${Math.cos(s.prop ?? 0).toFixed(2)} 1)`);
}

/** Idle "breathing" pose at time t (seconds), with secondary motion on tail, ears, blink. */
export function idlePose(t, seed = 0) {
  const ph = seed * 1.7;
  const br = Math.sin(t * 2.2 + ph);
  const blinkT = (t * 0.37 + seed * 0.13) % 1;
  return {
    sx: 1 + br * 0.018, sy: 1 - br * 0.022,
    head: Math.sin(t * 1.1 + ph) * 3, headY: br * 1.5,
    tail: Math.sin(t * 2.6 + ph) * 9,
    armL: Math.sin(t * 2.2 + ph) * 4, armR: -Math.sin(t * 2.2 + ph) * 4,
    blink: blinkT > 0.965 ? 0.1 : 1,
    prop: t * 20,
  };
}

/** Walk/sneak cycle. speed in cycles/s. sneak = tiptoe with arms up. */
export function walkPose(t, { sneak = false, seed = 0 } = {}) {
  const c = t * (sneak ? 5 : 7) + seed;
  const s = Math.sin(c), b = Math.abs(Math.cos(c));
  return {
    sx: 1 - b * 0.03, sy: 1 + b * 0.04,
    lean: sneak ? 8 : 3,
    head: sneak ? -6 + s * 2 : s * 4, headY: -b * 3,
    tail: s * 14 + (sneak ? -10 : 0),
    armL: sneak ? 140 + s * 10 : s * 30, armR: sneak ? -140 + s * 10 : -s * 30,
    legL: -Math.max(0, s) * 9, legR: -Math.max(0, -s) * 9,
    blink: 1, prop: t * 20,
    bob: -b * (sneak ? 3 : 6),
  };
}

/* ---------- props ---------- */

export function dumpsterSVG({ lid = 0, label = 'SHIELDED POOL', level = 0.31 } = {}) {
  // origin at bottom centre; 520 wide, 260 tall body
  const gaugeH = 150, fill = Math.max(0.04, Math.min(1, level)) * gaugeH;
  return `<g class="dumpster">
    <ellipse cx="0" cy="6" rx="300" ry="26" fill="#000" opacity=".35"/>
    <path d="M-250 0 L-270 -230 L270 -230 L250 0Z" fill="#2a8a5c" ${ol}/>
    <path d="M-250 0 L-270 -230 L-200 -230 L-190 0Z" fill="#1f6b47"/>
    <path d="M190 0 L200 -230 L270 -230 L250 0Z" fill="#33a26d" opacity=".6"/>
    <path d="M-262 -150 L262 -150 M-258 -80 L258 -80" stroke="#1a5a3c" stroke-width="7"/>
    <rect x="-282" y="-246" width="564" height="22" rx="6" fill="#23794f" ${ol}/>
    <rect x="-150" y="-205" width="300" height="46" rx="8" fill="#17131f" opacity=".85"/>
    <text x="0" y="-173" text-anchor="middle" font-family="'Luckiest Guy',system-ui" font-size="30" fill="#f4b728" letter-spacing="2">${label}</text>
    <g class="gauge" transform="translate(-218 -40)">
      <rect x="-20" y="${-gaugeH - 8}" width="40" height="${gaugeH + 16}" rx="10" fill="#17131f" ${ol3}/>
      <rect class="gauge-fill" x="-12" y="${-fill}" width="24" height="${fill}" rx="5" fill="#f4b728"/>
      <path d="M-12 -38 L-4 -38 M-12 -76 L-4 -76 M-12 -114 L-4 -114" stroke="#fff" stroke-width="2" opacity=".5"/>
    </g>
    <text x="-218" y="-206" text-anchor="middle" font-family="'Luckiest Guy',system-ui" font-size="15" fill="#fff" opacity=".85">TRASH LVL</text>
    <circle cx="-190" cy="12" r="22" fill="#2b2f3a" ${ol}/><circle cx="190" cy="12" r="22" fill="#2b2f3a" ${ol}/>
    <circle cx="-190" cy="12" r="7" fill="#8a8fa3"/><circle cx="190" cy="12" r="7" fill="#8a8fa3"/>
    <path d="M60 -120 l20 -10 l10 20 l-24 8z M120 -60 l26 -2 l2 18 l-26 4z" fill="#fff" opacity=".08"/>
    <g class="lid" transform="rotate(${-lid} -280 -238)">
      <path d="M-290 -238 L290 -238 L278 -270 L-278 -270Z" fill="#3cb878" ${ol}/>
      <path d="M-260 -262 L260 -262" stroke="#fff" stroke-width="3" opacity=".25"/>
      <rect x="-40" y="-288" width="80" height="16" rx="8" fill="#2b2f3a" ${ol3}/>
    </g>
  </g>`;
}

export function binSVG(color = '#7f8aa3') {
  // origin bottom centre, 110 wide, 140 tall
  return `<g class="bin"><ellipse cx="0" cy="4" rx="70" ry="12" fill="#000" opacity=".3"/>
    <path d="M-52 0 L-60 -130 L60 -130 L52 0Z" fill="${color}" ${ol}/>
    <path d="M-36 -10 L-40 -120 M0 -10 L0 -120 M36 -10 L40 -120" stroke="${INK}" stroke-width="3" opacity=".35"/>
    <path d="M-52 0 L-60 -130 L-40 -130 L-34 0Z" fill="#000" opacity=".15"/>
    <g class="bin-lid"><ellipse cx="0" cy="-134" rx="70" ry="14" fill="${color}" ${ol}/><path d="M-14 -146 C-14 -160 14 -160 14 -146" fill="none" ${ol}/></g>
  </g>`;
}

export function truckSVG(height = 0) {
  // origin bottom-left of the truck, ~620 wide, 300 tall
  return `<g class="truck">
    <ellipse cx="320" cy="6" rx="330" ry="20" fill="#000" opacity=".35"/>
    <rect x="0" y="-260" width="420" height="220" rx="16" fill="#2a8a5c" ${ol}/>
    <path d="M20 -240 L400 -240" stroke="#3cb878" stroke-width="8"/>
    <rect x="40" y="-200" width="340" height="88" rx="10" fill="#17131f" opacity=".9"/>
    <text x="210" y="-164" text-anchor="middle" font-family="'Luckiest Guy',system-ui" font-size="30" fill="#f4b728">NEW BLOCK</text>
    <text x="210" y="-126" text-anchor="middle" font-family="'Luckiest Guy',system-ui" font-size="30" fill="#fff" class="truck-h">#${Number(height).toLocaleString('en-US')}</text>
    <path d="M420 -200 L520 -200 L600 -120 L600 -40 L420 -40Z" fill="#f4b728" ${ol}/>
    <path d="M440 -184 L512 -184 L572 -124 L440 -124Z" fill="#9fd8ff" ${ol3}/>
    <path d="M452 -176 L480 -176 L460 -132 L452 -132Z" fill="#fff" opacity=".5"/>
    <rect x="590" y="-80" width="22" height="20" rx="4" fill="#fff6c4" ${ol3}/>
    <path d="M612 -70 L900 -130 L900 -10Z" fill="#fff6c4" opacity=".16"/>
    <rect x="-10" y="-50" width="620" height="18" rx="6" fill="#2b2f3a" ${ol3}/>
    <g class="wheel" transform="translate(110 -20)"><circle r="40" fill="#2b2f3a" ${ol}/><circle r="16" fill="#8a8fa3" ${ol3}/><path d="M-30 0 L30 0 M0 -30 L0 30" stroke="#5a5f72" stroke-width="5"/></g>
    <g class="wheel" transform="translate(300 -20)"><circle r="40" fill="#2b2f3a" ${ol}/><circle r="16" fill="#8a8fa3" ${ol3}/><path d="M-30 0 L30 0 M0 -30 L0 30" stroke="#5a5f72" stroke-width="5"/></g>
    <g class="wheel" transform="translate(510 -20)"><circle r="40" fill="#2b2f3a" ${ol}/><circle r="16" fill="#8a8fa3" ${ol3}/><path d="M-30 0 L30 0 M0 -30 L0 30" stroke="#5a5f72" stroke-width="5"/></g>
    <rect x="470" y="-232" width="30" height="34" rx="4" fill="#e2324f" ${ol3} class="truck-beacon"/>
  </g>`;
}

// Flying trash (for rummages). Each is centred on 0,0, ~40 units.
export const TRASH = [
  `<path d="M-18 6 C-10 -20 10 -20 18 6 C10 -6 -10 -6 -18 6Z" fill="#ffd84a" ${ol3}/>`, // banana peel
  `<g><path d="M-20 0 L16 0" ${ol3}/><path d="M-12 -7 L-12 7 M-4 -9 L-4 9 M4 -9 L4 9" stroke="#eef" stroke-width="3"/><path d="M16 0 L26 -9 L26 9Z" fill="#eef" ${ol3}/><circle cx="-24" cy="0" r="6" fill="#eef" ${ol3}/></g>`, // fish bone
  `<g><rect x="-10" y="-16" width="20" height="32" rx="4" fill="#e2324f" ${ol3}/><rect x="-10" y="-6" width="20" height="10" fill="#fff"/></g>`, // can
  `<g><rect x="-20" y="-14" width="40" height="28" rx="3" fill="#d9a05b" ${ol3}/><path d="M-20 -6 L20 -6" stroke="${INK}" stroke-width="2"/><circle cx="0" cy="5" r="5" fill="#e2324f"/></g>`, // pizza box
  `<path d="M-16 -14 L16 -10 L12 16 L-14 12Z" fill="#f2f0ea" ${ol3}/>`, // paper
  `<g><path d="M-14 -4 C-14 -18 14 -18 14 -4 L10 16 L-10 16Z" fill="#8fd4ff" fill-opacity=".7" ${ol3}/><rect x="-5" y="-22" width="10" height="7" fill="#2fbf71" ${ol3}/></g>`, // bottle
  `<g><circle r="14" fill="#ffcf5a" ${ol3}/><circle r="5" fill="#17131f" opacity=".2"/><path d="M-8 -8 l3 3 M6 -9 l-2 4 M8 6 l-4 -2" stroke="#e2324f" stroke-width="3" stroke-linecap="round"/></g>`, // donut
  `<path d="M-14 -16 L14 -16 L10 16 L-10 16Z" fill="#fff" ${ol3}/>`, // cup
];

/** The TRASH PANDAS wordmark: chunky, slightly bouncy letters with a raccoon-mask band through PANDAS. */
export function wordmarkSVG({ glow = true } = {}) {
  const top = 'TRASH', bot = 'PANDAS';
  const letters = (word, y, size, fill, rot) => [...word].map((ch, i) =>
    `<text x="${i * size * 0.69}" y="${y}" font-size="${size}" transform="rotate(${rot[i % rot.length]} ${i * size * 0.69 + size * 0.33} ${y - size * 0.4})" fill="${fill}" stroke="${INK}" stroke-width="10" paint-order="stroke" stroke-linejoin="round">${ch}</text>`).join('');
  return `<svg viewBox="-16 -14 480 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="TRASH PANDAS" font-family="'Luckiest Guy',system-ui">
    ${glow ? `<defs><filter id="wmglow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter></defs>
    <g filter="url(#wmglow)" opacity=".6">${letters(top, 100, 118, '#ff3d8b', [-3, 2, -2, 3, -1]).replace(/stroke="[^"]+" stroke-width="10"/g, '')}</g>` : ''}
    <g>${letters(top, 100, 118, '#f4b728', [-3, 2, -2, 3, -1])}</g>
    <path d="M6 168 C70 134 140 152 226 160 C312 152 382 134 448 168 C384 212 316 204 226 196 C136 204 70 212 6 168Z" fill="${INK}"/>
    <g transform="translate(20 0)">${letters(bot, 214, 96, '#ffffff', [2, -2, 3, -3, 1, -2])}</g>
  </svg>`;
}
