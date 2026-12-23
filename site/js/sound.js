// Sound design, synthesised in WebAudio (no audio files). Off by default.
// Every sound is a function (ctx, out, when, intensity) so the trailer renderer can schedule the
// same sounds into an OfflineAudioContext.

let noiseBuf = null;
function noise(ctx) {
  if (noiseBuf && noiseBuf.sampleRate === ctx.sampleRate) return noiseBuf;
  const b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const d = b.getChannelData(0);
  let s = 12345;
  for (let i = 0; i < d.length; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; d[i] = (s / 0x7fffffff) * 2 - 1; }
  noiseBuf = b;
  return b;
}
function env(ctx, out, when, a, d, peak = 1) {
  const gN = ctx.createGain();
  gN.gain.setValueAtTime(0.0001, when);
  gN.gain.exponentialRampToValueAtTime(peak, when + a);
  gN.gain.exponentialRampToValueAtTime(0.0001, when + a + d);
  gN.connect(out);
  return gN;
}
function osc(ctx, type, f0, f1, when, dur, out) {
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f0, when);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, when + dur);
  o.connect(out); o.start(when); o.stop(when + dur + 0.05);
  return o;
}
function nz(ctx, when, dur, out, type = 'lowpass', f = 1000, q = 1) {
  const s = ctx.createBufferSource(); s.buffer = noise(ctx);
  const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
  s.connect(fl); fl.connect(out); s.start(when, Math.random() * 1.5); s.stop(when + dur + 0.05);
  return fl;
}

export const SFX = {
  chirp(ctx, out, t, v = 1) {
    for (let i = 0; i < 2; i++) {
      const e = env(ctx, out, t + i * 0.09, 0.01, 0.08, 0.18 * v);
      osc(ctx, 'sine', 1400 + i * 300, 2600 + i * 200, t + i * 0.09, 0.09, e);
    }
  },
  pop(ctx, out, t, v = 1) {
    osc(ctx, 'sine', 260, 900, t, 0.08, env(ctx, out, t, 0.005, 0.12, 0.35 * v));
    nz(ctx, t, 0.03, env(ctx, out, t, 0.002, 0.03, 0.2 * v), 'highpass', 3000);
  },
  slam(ctx, out, t, v = 1) {
    osc(ctx, 'sine', 120, 45, t, 0.3, env(ctx, out, t, 0.004, 0.35, 0.9 * v));
    nz(ctx, t, 0.3, env(ctx, out, t, 0.002, 0.3, 0.6 * v), 'lowpass', 1800);
    [523, 1187, 2093, 3301].forEach((f, i) => osc(ctx, 'triangle', f, f * 0.98, t, 0.6, env(ctx, out, t, 0.002, 0.5 - i * 0.08, 0.06 * v)));
  },
  can(ctx, out, t, v = 1) {
    for (let k = 0; k < 3; k++) {
      const tk = t + k * 0.11;
      [880, 1567, 2489, 3710].forEach((f) => osc(ctx, 'triangle', f * (1 + k * 0.03), f, tk, 0.25, env(ctx, out, tk, 0.002, 0.22, 0.05 * v / (k + 1))));
      nz(ctx, tk, 0.05, env(ctx, out, tk, 0.002, 0.05, 0.15 * v / (k + 1)), 'highpass', 2500);
    }
  },
  thud(ctx, out, t, v = 1) { osc(ctx, 'sine', 140, 55, t, 0.15, env(ctx, out, t, 0.003, 0.18, 0.5 * v)); },
  rummage(ctx, out, t, v = 1) {
    for (let i = 0; i < 7; i++) { const tk = t + i * 0.065 + (i % 2) * 0.02; nz(ctx, tk, 0.06, env(ctx, out, tk, 0.003, 0.06, 0.22 * v), 'bandpass', 900 + (i * 437) % 2400, 2); }
  },
  creak(ctx, out, t, v = 1) {
    const e = env(ctx, out, t, 0.05, 0.35, 0.08 * v);
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 700; f.Q.value = 6; f.connect(e);
    osc(ctx, 'sawtooth', 190, 120, t, 0.4, f);
  },
  truck(ctx, out, t, v = 1) {
    const e = ctx.createGain(); e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(0.5 * v, t + 1.2); e.gain.exponentialRampToValueAtTime(0.0001, t + 3.6); e.connect(out);
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 220; f.connect(e);
    osc(ctx, 'sawtooth', 46, 52, t, 3.6, f); osc(ctx, 'square', 31, 33, t, 3.6, f);
    nz(ctx, t, 3.6, e, 'lowpass', 300);
    for (let i = 0; i < 2; i++) osc(ctx, 'square', 988, 988, t + 0.4 + i * 0.32, 0.16, env(ctx, out, t + 0.4 + i * 0.32, 0.005, 0.16, 0.05 * v));
  },
  whoosh(ctx, out, t, v = 1) {
    const e = ctx.createGain(); e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(0.3 * v, t + 0.2); e.gain.exponentialRampToValueAtTime(0.0001, t + 0.5); e.connect(out);
    const f = nz(ctx, t, 0.5, e, 'bandpass', 600, 1.5); f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(3000, t + 0.45);
  },
  sad(ctx, out, t, v = 1) {
    [392, 370, 349, 330].forEach((fq, i) => osc(ctx, 'square', fq, i === 3 ? fq * 0.94 : fq, t + i * 0.28, i === 3 ? 0.7 : 0.24, env(ctx, out, t + i * 0.28, 0.01, i === 3 ? 0.7 : 0.24, 0.06 * v)));
  },
  ding(ctx, out, t, v = 1) { [1318, 1976].forEach((f, i) => osc(ctx, 'sine', f, f, t + i * 0.08, 0.6, env(ctx, out, t + i * 0.08, 0.005, 0.6, 0.12 * v))); },
};

/** Rain bed: looping filtered noise. Returns a node with .stop(). */
export function rainBed(ctx, out, t = ctx.currentTime, level = 0.05) {
  const s = ctx.createBufferSource(); s.buffer = noise(ctx); s.loop = true;
  const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 900;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 6000;
  const gN = ctx.createGain(); gN.gain.value = level;
  s.connect(hp); hp.connect(lp); lp.connect(gN); gN.connect(out); s.start(t);
  return s;
}

/** The live site's sound switch. */
export function createSound() {
  let ctx = null, on = false, rain = null, master = null;
  const last = {};
  return {
    get on() { return on; },
    async toggle() {
      on = !on;
      try {
        if (on) {
          ctx = ctx || new (globalThis.AudioContext || globalThis.webkitAudioContext)();
          await ctx.resume();
          master = master || (() => { const m = ctx.createGain(); m.gain.value = 0.7; m.connect(ctx.destination); return m; })();
          rain = rainBed(ctx, master);
        } else if (rain) { rain.stop(); rain = null; }
      } catch { on = false; }
      return on;
    },
    play(name, v = 1) {
      if (!on || !ctx || !SFX[name]) return;
      const now = ctx.currentTime;
      if (last[name] && now - last[name] < 0.12) return; // don't machine-gun
      last[name] = now;
      try { SFX[name](ctx, master, now + 0.01, v); } catch { /* ignore */ }
    },
  };
}
