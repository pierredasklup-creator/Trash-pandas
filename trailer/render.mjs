// Renders the trailer and social clips frame by frame in headless Chromium, then encodes with ffmpeg.
// Usage: node trailer/render.mjs [wide|square|vertical|all] [--preview 3,8,15]
// Needs a static server on the repo root: python3 -m http.server 8765
import { createRequire } from 'module';
import { spawn } from 'child_process';
import { writeFileSync, mkdirSync } from 'fs';
const { chromium } = createRequire(import.meta.url)('playwright');

const BASE = process.env.TRAILER_URL || 'http://localhost:8765/trailer/trailer.html';
const OUT = new URL('../site/media/', import.meta.url).pathname;
const FPS = 30;
const SIZES = { wide: [1920, 1080], square: [1080, 1080], vertical: [1080, 1920] };
const NAMES = { wide: 'trailer', square: 'clip-square', vertical: 'clip-vertical' };
mkdirSync(OUT, { recursive: true });

const args = process.argv.slice(2);
const which = args[0] && !args[0].startsWith('--') ? args[0] : 'all';
const pi = args.indexOf('--preview');
const preview = pi >= 0 ? args[pi + 1].split(',').map(Number) : null;

function run(cmd, a, input) {
  return new Promise((res, rej) => {
    const p = spawn(cmd, a, { stdio: [input ? 'pipe' : 'ignore', 'ignore', 'pipe'] });
    let err = '';
    p.stderr.on('data', (d) => { err += d; });
    p.on('close', (c) => (c === 0 ? res() : rej(new Error(cmd + ' failed: ' + err.slice(-800)))));
    if (input) input(p.stdin);
  });
}

async function render(format) {
  const [w, h] = SIZES[format];
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => console.error('PAGEERR', e.message));
  await page.goto(`${BASE}?format=${format}`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.ready === true, null, { timeout: 60000 });
  const duration = await page.evaluate(() => window.DURATION);
  if (preview) {
    // still frames need the timeline played up to them, so step there
    let f = 0;
    for (const t of preview) {
      for (; f / FPS < t; f++) await page.evaluate((x) => window.renderFrame(x), f / FPS);
      await page.screenshot({ path: `${process.env.PREVIEW_DIR || '/tmp'}/${format}-${t}.jpg`, type: 'jpeg', quality: 80 });
    }
    await browser.close();
    return;
  }
  const frames = Math.round(duration * FPS);
  const silent = `${OUT}${NAMES[format]}-nosound.mp4`;
  console.log(`${format}: ${frames} frames at ${w}x${h}`);
  const t0 = Date.now();
  await run('ffmpeg', ['-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', format === 'wide' ? '21' : '22', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', silent], async (stdin) => {
    for (let f = 0; f < frames; f++) {
      await page.evaluate((x) => window.renderFrame(x), f / FPS);
      const buf = await page.screenshot({ type: 'jpeg', quality: 92 });
      if (!stdin.write(buf)) await new Promise((r) => stdin.once('drain', r));
      if (f % 150 === 0) console.log(`  frame ${f}/${frames} (${((Date.now() - t0) / 1000).toFixed(0)}s)`);
      if (f === Math.round(frames * 0.08) && format === 'wide') writeFileSync(`${OUT}poster.jpg`, await page.screenshot({ type: 'jpeg', quality: 85 }));
    }
    stdin.end();
  });
  const wav = await page.evaluate(() => window.renderAudio());
  const wavPath = `${OUT}${NAMES[format]}.wav`;
  writeFileSync(wavPath, Buffer.from(wav, 'base64'));
  await browser.close();
  await run('ffmpeg', ['-y', '-i', silent, '-i', wavPath, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', `${OUT}${NAMES[format]}.mp4`]);
  await run('rm', ['-f', wavPath]);
  console.log(`  done: ${NAMES[format]}.mp4 + ${NAMES[format]}-nosound.mp4 in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}

for (const f of which === 'all' ? ['wide', 'square', 'vertical'] : [which]) await render(f);
