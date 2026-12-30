// Juega en un navegador real contra el servidor de desarrollo.
// Uso: node scripts/play.cjs <pc|movil> <carpeta de capturas> [parte de | endless]   (reparte los niveles entre procesos: 0 2, 1 2)
const { chromium, devices } = require('playwright');
const [, , kind, out, part = 0, of = 1] = process.argv;
const url = 'http://localhost:5199/';
const check = (ok, msg) => { console.log(`${ok ? 'ok  ' : 'MAL '} [${kind}] ${msg}`); if (!ok) process.exitCode = 1; };

(async () => {
  const browser = await chromium.launch();
  const mobile = kind === 'movil';
  const ctx = await browser.newContext(mobile ? { ...devices['iPhone 13'], defaultBrowserType: undefined } : { viewport: { width: 1200, height: 760 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route(/fonts\.(googleapis|gstatic)/, (r) => r.abort());
  const cdp = await ctx.newCDPSession(page);
  const ptr = (type, x, y) => mobile
    ? cdp.send('Input.dispatchTouchEvent', { type: { down: 'touchStart', move: 'touchMove', up: 'touchEnd' }[type], touchPoints: type === 'up' ? [] : [{ x, y }] })
    : type === 'move' ? page.mouse.move(x, y) : type === 'down' ? page.mouse.move(x, y).then(() => page.mouse.down()) : page.mouse.up();
  const shot = (n) => page.screenshot({ path: `${out}/${kind}-${n}.png` });
  const mode = () => page.evaluate(() => window.game?.mode);
  const press = (t) => page.getByRole('button', { name: t, exact: true }).click();

  await page.goto(url);
  await page.waitForSelector('#levels canvas');
  await shot('menu');
  check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'el menú no desborda a lo ancho');

  // Con el tiempo congelado, busca un tiro con el simulador y lo ejecuta con un arrastre real.
  const aim = (want) => page.evaluate(async (want) => {
    const { Flight, MIN_SPEED, MAX_SPEED } = await import('/src/sim/physics.ts');
    const g = window.game, c = Math.atan2(-g.level.start.y, -g.level.start.x), found = [];
    for (const k of [0, 0.15, 0.3, 0.5, 0.7, 1]) {
      let run = [];
      for (let a = -80; a <= 81; a++) {
        const angle = c + (a * Math.PI) / 180;
        const f = new Flight(g.level, g.eph, g.tick, { angle, speed: MIN_SPEED + k * (MAX_SPEED - MIN_SPEED) });
        if (a <= 80 && (f.run() === 'hit') === want) run.push(angle);
        else { if (run.length) found.push({ n: run.length, k, angle: run[run.length >> 1] }); run = []; }
      }
    }
    return found.sort((a, b) => b.n - a.n)[0] ?? null;
  }, want);
  const box = async () => { const b = await page.locator('#sky').boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
  const fire = async (want, name) => {
    for (let i = 0; i < 40; i++) {
      const [x, y] = await box();
      await ptr('down', x, y);
      const s = await aim(want);
      if (s && s.n >= (i < 25 ? 3 : 2)) {
        const d = 60 + 130 * s.k;
        await ptr('move', x + Math.cos(s.angle) * d * 0.5, y + Math.sin(s.angle) * d * 0.5);
        await ptr('move', x + Math.cos(s.angle) * d, y + Math.sin(s.angle) * d);
        await page.waitForTimeout(60);
        if (name) await shot(name);
        await ptr('up');
        return true;
      }
      await ptr('up'); // sin moverse: cancela y el tiempo sigue
      await page.waitForTimeout(500);
    }
    return false;
  };
  const finish = () => page.waitForFunction(() => window.game?.mode === 'result', null, { timeout: 40000 });
  const outcome = () => page.evaluate(() => window.game.flight.outcome);

  if (part === 'endless') {
    const run = () => page.evaluate(() => window.run && { ...window.run });
    const enter = async (sel) => { await page.locator(sel).click(); await page.waitForFunction(() => window.game); };
    await enter('#mode-endless');
    check((await run()).comets === 3, 'se empieza con 3 cometas');
    await fire(true, 'infinito1');
    check((await run()).comets === 2, 'lanzar gasta un cometa');
    await finish();
    check(await outcome() === 'hit' && (await run()).comets === 5, 'acertar a la primera devuelve tres');
    await page.waitForTimeout(700);
    await shot('infinito-premio');
    await press('Next system');
    await page.waitForFunction(() => window.game?.mode === 'watch');
    check(await page.locator('#name').textContent() === 'System 2', 'pasa al sistema 2');
    await fire(false);
    await page.reload(); // cerrar en pleno vuelo
    await page.waitForFunction(() => window.game);
    check((await run()).comets === 4 && (await run()).stage === 2, 'recargar en vuelo no devuelve el cometa y conserva la partida');
    for (let i = 0; i < 4; i++) {
      await page.evaluate(() => { window.game.fast = true; });
      await fire(false); await finish();
      if (i < 3) await press('Try again');
    }
    check(await page.locator('#title').textContent() === 'Out of comets', `fin de partida: ${await page.locator('#text').textContent()}`);
    await shot('infinito-fin');
    const [x, y] = await box();
    await ptr('down', x, y); await ptr('move', x + 90, y); await ptr('up');
    check(await mode() === 'result', 'sin cometas no se puede lanzar');
    await press('New run');
    check((await run()).stage === 1 && (await run()).comets === 3, 'partida nueva');
    await page.locator('#back').click();
    await page.waitForFunction(() => !window.game);
    check(/Best: 1 system/.test(await page.locator('#mode-endless').textContent()), 'el menú guarda el récord');
    await enter('#mode-daily');
    const seed = (await run()).seed;
    for (let i = 0; i < 3; i++) { await fire(false); await finish(); if (i < 2) await press('Try again'); }
    check(/Come back tomorrow/.test(await page.locator('#text').textContent()), 'el reto diario termina');
    await press('Systems');
    await page.waitForFunction(() => !window.game);
    check(await page.locator('#mode-daily').isDisabled(), `reto diario: una partida al día (semilla ${seed})`);
    await shot('menu-modos');
    check(errors.length === 0, `sin errores de página ${errors.join(' | ')}`);
    await browser.close();
    return;
  }

  await page.locator('#levels button').nth(2).click();
  await page.waitForFunction(() => window.game);
  await page.goBack();
  check(await page.locator('#menu').isVisible() && !(await page.evaluate(() => window.game)), 'atrás vuelve al menú');

  await page.waitForFunction(() => window.sound.playing, null, { timeout: 8000 }).then(() => check(true, 'la música suena'), () => check(false, 'la música suena'));
  await page.locator('#menu [data-sound=music]').click();
  check(await page.locator('#play [data-sound=music]').getAttribute('aria-pressed') === 'false', 'la música se puede apagar');

  // Ciclo de fallar y corregir en el nivel 2.
  await page.locator('#levels button').nth(1).click();
  await page.waitForTimeout(400);
  const [x, y] = await box();
  await ptr('down', x, y);
  const t0 = await page.evaluate(() => window.game.tick);
  await page.waitForTimeout(250);
  check(t0 === await page.evaluate(() => window.game.tick), 'el tiempo se congela al tocar');
  await ptr('up');
  check(await mode() === 'watch', 'soltar sin mover cancela');
  await fire(false, 'apuntar');
  check(await mode() === 'fly', 'arrastrar y soltar lanza');
  await press('Speed up x3');
  const launched = await page.evaluate(() => window.game.flight.launchTick);
  await finish();
  await page.waitForTimeout(700);
  await shot('fallo');
  check(await outcome() !== 'hit', `tiro malo: ${await page.locator('#title').textContent()} / ${await page.locator('#text').textContent()}`);
  await press('Try again');
  check(await page.evaluate(() => window.game.tick) === launched, 'reintentar vuelve al mismo instante');
  await shot('reintento');
  await press('Let time run');

  // Los niveles, con tiros reales.
  let played = 0;
  const g_shot = [11, 16, 25];
  const n = await page.locator('#levels button').count();
  for (let i = +part; i < n; i += +of) {
    played++;
    await page.locator('#back').click();
    await page.waitForFunction(() => !window.game);
    await page.locator('#levels button').nth(i).click();
    await page.waitForFunction(() => window.game);
    const fired = await fire(true, `nivel${i + 1}`);
    if (fired && g_shot.includes(i)) { await page.waitForTimeout(900); await shot(`vuelo${i + 1}`); }
    if (fired && await mode() === 'fly') await page.evaluate(() => { window.game.fast = true; });
    if (fired) await finish();
    check(fired && await outcome() === 'hit', `nivel ${i + 1} superado`);
    if (i === 0) { await page.waitForTimeout(500); await shot('impacto'); }
  }
  const id = await page.evaluate(() => window.game.level.id);
  await page.reload();
  check(await page.evaluate(() => window.game?.level.id) === id, 'recargar mantiene el sistema');
  await page.locator('#back').click();
  await page.waitForSelector('#levels canvas');
  check(await page.locator('.stars[aria-label^="3"]').count() === played, 'las estrellas se guardan al recargar');

  // Fluidez apuntando con la línea completa, el caso más caro.
  await page.locator('#levels button').nth(1).click();
  await page.waitForFunction(() => window.game);
  const [cx, cy] = await box();
  await ptr('down', cx, cy);
  const measure = page.evaluate(() => new Promise((r) => { const a = []; let p = performance.now(); const f = (t) => { a.push(t - p); p = t; a.length < 90 ? requestAnimationFrame(f) : r(a.sort((x, y) => x - y)[80]); }; requestAnimationFrame(f); }));
  for (let i = 0; i < 40; i++) await ptr('move', cx + 100 * Math.cos(i / 9), cy + 100 * Math.sin(i / 9));
  const p90 = await measure;
  check(p90 < 34, `fotograma p90 apuntando: ${p90.toFixed(1)} ms`);
  await ptr('up');
  if (!mobile) {
    await page.locator('#back').click();
    await page.waitForFunction(() => !window.game);
    await page.locator('#levels button').nth(0).click();
    await page.waitForFunction(() => window.game);
    await page.keyboard.press('ArrowLeft');
    check(await mode() === 'aim', 'las flechas apuntan');
    await page.keyboard.press('Space');
    check(await mode() === 'fly', 'espacio lanza');
  }
  check(errors.length === 0, `sin errores de página ${errors.join(' | ')}`);
  await browser.close();
})().catch((e) => { console.error(kind, e); process.exit(1); });
