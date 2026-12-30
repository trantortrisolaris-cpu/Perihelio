// Graba la partitura (scripts/compose.ts) como bucle sin costura en src/assets/music.mp3.
// Uso (con npx vite --port 5199 y ffmpeg): node scripts/music.cjs
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const { readFileSync, writeFileSync, unlinkSync } = require('fs');
const { tmpdir } = require('os');
const PAD = 3; // segundos repetidos a cada lado del bucle
const START = 1.5; // dónde empieza a girar: dentro del margen, lejos del relleno del códec
const RATE = 44100;
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  await p.goto('http://localhost:5199/');
  const r = await p.evaluate(async ({ PAD, RATE }) => {
    const a = await import('/src/audio.ts'), c = await import('/scripts/compose.ts');
    // Se tocan compases de más antes y después para que las colas de sonido ya estén en régimen.
    const lead = 2, loop = c.BAR * c.BARS;
    const ctx = new OfflineAudioContext(2, Math.ceil(RATE * (loop + (lead + 2) * c.BAR)), RATE), m = a.createMix(ctx);
    for (let i = 0; i < c.BARS + lead + 1; i++) c.playBar(m, i - lead + c.BARS, i * c.BAR + 0.01 + 0.3 / RATE);
    const buf = await ctx.startRendering(), from = Math.round((lead * c.BAR - PAD) * RATE), n = Math.round((loop + 2 * PAD) * RATE);
    const L = buf.getChannelData(0), R = buf.getChannelData(1), k = Math.round(loop * RATE);
    let peak = 0, seam = 0, sum = 0;
    for (let i = from; i < from + n; i++) { peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i])); sum += L[i] * L[i]; }
    // Costura: lo que suena al final debe ser lo mismo que al principio.
    for (let i = 0; i < 2 * PAD * RATE; i++) seam = Math.max(seam, Math.abs(L[from + i] - L[from + i + k]));
    const pcm = new Int16Array(n * 2), g = 0.7 / peak;
    for (let i = 0; i < n; i++) { pcm[2 * i] = L[from + i] * g * 32767; pcm[2 * i + 1] = R[from + i] * g * 32767; }
    const bytes = new Uint8Array(pcm.buffer), parts = [];
    for (let i = 0; i < bytes.length; i += 32768) parts.push(String.fromCharCode(...bytes.subarray(i, i + 32768)));
    return { data: btoa(parts.join('')), peak, rms: Math.sqrt(sum / n), seam, loop };
  }, { PAD, RATE });
  await b.close();
  const raw = `${tmpdir()}/perihelium-music.raw`, out = `${__dirname}/../src/assets/music.mp3`;
  writeFileSync(raw, Buffer.from(r.data, 'base64'));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 's16le', '-ar', RATE, '-ac', 2, '-i', raw, '-codec:a', 'libmp3lame', '-b:a', '80k', '-map_metadata', '-1', out]);
  unlinkSync(raw);
  writeFileSync(`${__dirname}/../src/assets/music.json`, `{ "start": ${START}, "length": ${r.loop} }\n`);
  console.log(`bucle ${r.loop}s  pico ${r.peak.toFixed(3)}  rms ${r.rms.toFixed(4)}  costura ${(r.seam / r.peak * 100).toFixed(2)}%  ${(readFileSync(out).length / 1024).toFixed(0)} KB`);
})();
