// Renderiza la música y cada efecto fuera de línea, mide su nivel y los guarda en .wav.
// Uso (con npx vite --port 5199): node scripts/audio.cjs <carpeta>
const { chromium } = require('playwright');
const { writeFileSync } = require('fs');
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  await p.goto('http://localhost:5199/');
  const jobs = ['music', 'tap', 'aim', 'launch', 'warp', 'hit', 'bounce', 'crash', 'lost', 'star'];
  for (const j of jobs) {
    const r = await p.evaluate(async (j) => {
      const a = await import('/src/audio.ts'), rate = 22050, secs = j === 'music' ? a.BAR * 4 : 4;
      const ctx = new OfflineAudioContext(2, rate * secs, rate), m = a.createMix(ctx);
      m.music.gain.value = 0.5; m.fx.gain.value = 1;
      if (j === 'music') for (let i = 0; i < 4; i++) a.playBar(m, i, i * a.BAR); else a.playEffect(m, j, 0.02, 0.6);
      const buf = await ctx.startRendering(), d = buf.getChannelData(0);
      let peak = 0, sum = 0, bad = 0;
      for (const v of d) { if (!Number.isFinite(v)) bad++; peak = Math.max(peak, Math.abs(v)); sum += v * v; }
      const pcm = new Int16Array(d.length);
      d.forEach((v, i) => { pcm[i] = Math.max(-1, Math.min(1, v)) * 32767; });
      let s = ''; new Uint8Array(pcm.buffer).forEach((x) => { s += String.fromCharCode(x); });
      return { peak, rms: Math.sqrt(sum / d.length), bad, rate, data: btoa(s) };
    }, j);
    const data = Buffer.from(r.data, 'base64'), h = Buffer.alloc(44);
    h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
    h.writeUInt32LE(r.rate, 24); h.writeUInt32LE(r.rate * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(data.length, 40);
    if (process.argv[2]) writeFileSync(`${process.argv[2]}/${j}.wav`, Buffer.concat([h, data]));
    const ok = !r.bad && r.peak > 0.01 && r.peak < 0.99;
    if (!ok) process.exitCode = 1;
    console.log(`${ok ? 'ok  ' : 'MAL '} ${j.padEnd(7)} pico ${r.peak.toFixed(3)}  rms ${r.rms.toFixed(4)}`);
  }
  await b.close();
})();
