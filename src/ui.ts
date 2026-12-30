import { Game, starsFor } from './game';
import { bindInput } from './input';
import { cleared, dayKey, levelAt, MAX_COMETS, newRun, onHit, onLaunch, reward, seedOf, type Run } from './endless';
import { LEVELS, WORLDS, type Level } from './levels';
import { Sound, type Effect } from './audio';
import { drawPreview, render } from './render';

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const KEY = 'perihelio.v1';

type Save = Record<string, { stars: number; attempts: number }>;
function load(): Save {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '{}') ?? {}; } catch { return {}; }
}
const save = load();
function store() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* sin almacenamiento se juega igual */ } }

// Modo infinito y reto diario. Las claves conservan el nombre antiguo para no perder lo guardado.
type Mode = 'endless' | 'daily';
interface Endless { run: Run | null; best: number; daily: { day: string; run: Run; done: boolean } | null }
const RUNS = 'perihelio.endless';
const runs: Endless = { run: null, best: 0, daily: null };
try { Object.assign(runs, JSON.parse(localStorage.getItem(RUNS) ?? '{}')); } catch { /* partida nueva */ }
function storeRuns() { try { localStorage.setItem(RUNS, JSON.stringify(runs)); } catch { /* se juega igual */ } }

function today() {
  const day = dayKey();
  if (runs.daily?.day !== day) runs.daily = { day, run: newRun(seedOf(day)), done: false };
  return runs.daily;
}
const systems = (n: number) => `${n} ${n === 1 ? 'system' : 'systems'}`;

const star = (on: boolean) => `<svg viewBox="0 0 20 20" class="${on ? 'on' : ''}" aria-hidden="true"><path d="M10 1.5l2.6 5.5 6 .8-4.4 4.2 1.1 6L10 15.1 4.7 18l1.1-6L1.4 7.8l6-.8z"/></svg>`;
const stars = (n: number) => `<span class="stars" role="img" aria-label="${n} of 3 stars">${[1, 2, 3].map((i) => star(i <= n)).join('')}</span>`;
const lineText = (l: { line: number }) => (l.line >= 20 ? 'Full line' : l.line === 0 ? 'No line' : `${l.line} s line`);

let game: Game | null = null;
/** Modo sin campaña en curso, si lo hay. */
let mode: Mode | null = null;
let run: Run | null = null;
let index = 0;
const sound = new Sound();
let aimed = '';

const canvas = $<HTMLCanvasElement>('sky');

function menu() {
  game = null;
  mode = run = null;
  sound.frozen(false);
  sound.flight(0);
  $('play').hidden = true;
  $('menu').hidden = false;
  const d = today(), e = runs.run;
  $('modes').innerHTML = [
    ['endless', 'Endless', e ? `Continue at system ${e.stage}` : 'How far can you go?', `Best: ${systems(runs.best)}`],
    ['daily', 'Daily challenge', d.done ? 'Done for today. A new one tomorrow.' : cleared(d.run) || d.run.tries ? `Continue at system ${d.run.stage}` : 'The same systems for everyone. One run a day.',
      d.done ? `Today: ${systems(cleared(d.run))}` : ''],
  ].map(([id, name, text, score]) => `<button id="mode-${id}" data-mode="${id}"${id === 'daily' && d.done ? ' disabled' : ''}>
    <canvas></canvas><b>${name}</b><span>${text}</span><span>${score}</span></button>`).join('');
  let i = 0;
  $('levels').innerHTML = WORLDS.map((w) => `
    <section><h2>${w.name}</h2><p>${lineText(w)}</p><ul>${w.levels.map((l) => `
      <li><button data-i="${i++}"><canvas></canvas><b>${l.name}</b>${stars(save[l.id]?.stars ?? 0)}</button></li>`).join('')}</ul></section>`).join('');
  previews();
  // Vuelve a la altura del último sistema jugado.
  if (index) document.querySelector(`#levels [data-i="${index}"]`)?.scrollIntoView({ block: 'center' });
}

function previews() {
  document.querySelectorAll<HTMLCanvasElement>('#levels canvas').forEach((c, i) => drawPreview(c, LEVELS[i]));
  const next = [levelAt(runs.run ?? { seed: 7, stage: 5 }), levelAt(today().run)];
  document.querySelectorAll<HTMLCanvasElement>('#modes canvas').forEach((c, i) => drawPreview(c, next[i]));
}

function open(i: number) {
  index = i;
  mode = run = null;
  launchLevel(LEVELS[i]);
}

/** Abre el sistema en curso del modo infinito o del reto diario. */
function openRun(m: Mode) {
  mode = m;
  index = 0;
  if (m === 'daily') run = today().run;
  else run = runs.run ??= newRun(Math.floor(Math.random() * 2 ** 32));
  storeRuns();
  launchLevel(levelAt(run));
  game!.attempts = run.tries;
  // Cerrar el juego en pleno vuelo no devuelve el cometa.
  if (run.comets <= 0) { endRun(); return; }
  panel();
}

function saveRun(r: Run) {
  run = r;
  if (mode === 'daily') today().run = r; else runs.run = r;
  storeRuns();
}

function endRun() {
  game!.over = true;
  if (mode === 'daily') today().done = true;
  else { runs.best = Math.max(runs.best, cleared(run!)); runs.run = null; }
  storeRuns();
  panel();
}

/** Gasta o devuelve cometas según lo que acaba de pasar. */
function score(g: Game) {
  if (!run) return;
  if (g.mode === 'fly') saveRun(onLaunch(run));
  else if (g.mode === 'result') {
    if (g.flight!.outcome === 'hit') {
      saveRun(onHit(run));
      if (mode === 'endless') { runs.best = Math.max(runs.best, cleared(run)); storeRuns(); }
    } else if (run.comets <= 0) { g.over = true; endRun(); }
  }
}

function launchLevel(l: Level) {
  $('menu').hidden = true;
  $('play').hidden = false;
  $('name').textContent = l.name;
  $('world').textContent = `${mode === 'daily' ? 'Daily' : l.world} · ${lineText(l)}`;
  game = new Game(l);
  game.onChange = () => { cues(game!); score(game!); panel(); };
  game.onWarp = () => sound.play('warp');
  sound.frozen(false);
  sound.flight(0);
  panel();
}

/** Sonido de cada cambio de estado. */
function cues(g: Game) {
  sound.frozen(g.mode === 'aim' || g.mode === 'hold');
  if (g.mode !== 'fly') sound.flight(0); else sound.play('launch', g.power());
  if (g.mode !== 'result') return;
  const o = g.flight!.outcome!;
  const effect: Effect = o === 'timeout' ? 'lost' : o;
  sound.play(effect);
  if (o === 'hit') for (let i = 0; i < (run ? reward(g.attempts) : starsFor(g.attempts)); i++) sound.play('star', i, 1 + i * 0.22);
}

const tries = (n: number) => `${n} ${n === 1 ? 'try' : 'tries'}`;

function verdict(g: Game): [string, string] {
  const f = g.flight!, t = g.level.bodies[f.targetIndex];
  const gap = g.last!.gap / (t.r * 2);
  const miss = gap < 0.1 ? `You grazed ${t.name}.` : `You missed ${t.name} by ${gap.toFixed(1)} diameters.`;
  switch (f.outcome) {
    case 'hit': return ['Impact!', `${tries(g.attempts)}, hitting at speed ${Math.round(f.impactSpeed)}.`];
    case 'bounce': return ['The shield held', `You hit at ${Math.round(f.impactSpeed)}. It takes ${g.level.shield}.`];
    case 'crash': {
      if (f.hitBelt) return ['Stopped by the rocks', miss];
      const b = g.level.bodies[f.struck];
      return [b.kind === 'sun' ? 'Swallowed by the sun' : `You hit ${b.name}`, miss];
    }
    case 'lost': return ['Lost in space', miss];
    default: return ['The comet melted away', miss];
  }
}

function panel() {
  const g = game;
  if (!g) return;
  const won = g.mode === 'result' && g.flight?.outcome === 'hit';
  if (won && !run) {
    const n = starsFor(g.attempts), old = save[g.level.id];
    if (!old || n > old.stars || (n === old.stars && g.attempts < old.attempts)) { save[g.level.id] = { stars: n, attempts: g.attempts }; store(); }
  }
  $('tries').innerHTML = run
    ? `<span class="comets" role="img" aria-label="${run.comets} comets left">${Array.from({ length: MAX_COMETS }, (_, i) => `<i class="${i < run!.comets ? 'on' : ''}"></i>`).join('')}</span>`
    : tries(g.attempts);
  let title = '', text = '', rate = '';
  const btn: [string, string, boolean?][] = [];
  if (g.over) {
    const n = cleared(run!);
    title = 'Out of comets';
    text = `You cleared ${systems(n)}.${mode === 'endless' ? ` Your best is ${runs.best}.` : ' Come back tomorrow for a new run.'}`;
    if (mode === 'endless') btn.push(['fresh', 'New run', true]);
    btn.push(['menu', 'Systems']);
  } else if (g.mode === 'watch') {
    text = run?.stage === 1 && !g.attempts ? 'Each launch uses a comet. A hit wins back two, or three on the first try.' : g.level.hint;
    if (g.last) btn.push(['rewind', 'Rewind to start']);
  } else if (g.mode === 'hold') {
    text = 'Same moment as before. Drag to adjust your shot.';
    btn.push(['resume', 'Let time run']);
  } else if (g.mode === 'fly') {
    btn.push(['fast', g.fast ? 'Normal speed' : 'Speed up x3']);
  } else if (g.mode === 'result') {
    [title, text] = verdict(g);
    if (won && run) {
      const n = reward(g.attempts);
      text = `${n === 3 ? 'First try! ' : ''}You win back ${n} comets${run.comets === MAX_COMETS ? ', up to the limit of five' : ''}.`;
      btn.push(['nextRun', 'Next system', true], ['menu', 'Systems']);
    } else if (won) {
      rate = stars(starsFor(g.attempts));
      if (index < LEVELS.length - 1) btn.push(['next', 'Next system', true]);
      btn.push(['again', 'Play again'], ['menu', 'Systems']);
    } else btn.push(['retry', 'Try again', true], ['rewind', 'Rewind to start']);
  }
  $('title').textContent = title;
  $('text').textContent = text;
  $('rate').innerHTML = rate;
  $('acts').innerHTML = btn.map(([a, t, main]) => `<button data-a="${a}"${main ? ' class="main"' : ''}>${t}</button>`).join('');
  $('meter').hidden = !(g.level.shield && g.mode === 'fly');
}

/** Textos que cambian en cada fotograma. */
function live(g: Game) {
  if (g.mode === 'aim') {
    const deg = ((Math.round((-g.shot.angle * 180) / Math.PI) % 360) + 360) % 360;
    const k = Math.round(g.power() * 100), now = `${deg}|${k >> 1}`;
    if (now !== aimed) { aimed = now; sound.play('aim'); }
    $('text').textContent = `Angle ${deg}° · Power ${k}%`;
  } else if (g.mode === 'fly' && g.flight) {
    sound.flight(g.flight.speed);
    if (!g.level.shield) return;
    const v = g.flight.speed, k = v / g.level.shield;
    $('fill').style.width = `${Math.min(100, k * 75)}%`;
    $('meter').classList.toggle('ok', k >= 1);
    $('speed').textContent = `Speed ${Math.round(v)} of ${g.level.shield}`;
  }
}

// Cada sistema tiene su #id, así que el botón «atrás» del navegador o de Android vuelve al menú.
let fromMenu = false;
function route() {
  const id = location.hash.slice(1), i = LEVELS.findIndex((l) => l.id === id);
  if (i >= 0) open(i);
  else if (id === 'endless' || (id === 'daily' && !today().done)) openRun(id);
  else { fromMenu = false; menu(); }
}
function toMenu() { if (fromMenu) history.back(); else location.replace('#'); }

const actions: Record<string, () => void> = {
  retry: () => game?.retry(),
  rewind: () => game?.rewind(),
  resume: () => game?.resume(),
  fast: () => { if (game) { game.fast = !game.fast; panel(); } },
  next: () => location.replace(`#${LEVELS[index + 1].id}`),
  again: () => open(index),
  nextRun: () => openRun(mode!),
  fresh: () => openRun('endless'),
  menu: toMenu,
};

function switches() {
  document.querySelectorAll<HTMLButtonElement>('[data-sound]').forEach((b) => {
    b.setAttribute('aria-pressed', String(sound[b.dataset.sound as 'music' | 'effects']));
  });
}

export function start() {
  document.querySelectorAll<HTMLButtonElement>('[data-sound]').forEach((b) => b.addEventListener('click', () => {
    sound.toggle(b.dataset.sound as 'music' | 'effects');
    switches();
  }));
  switches();
  document.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('button')) sound.play('tap'); });
  bindInput(canvas, () => game);
  window.addEventListener('hashchange', route);
  $('back').addEventListener('click', toMenu);
  $('acts').addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest('button')?.dataset.a;
    if (a) actions[a]();
  });
  $('levels').addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button');
    if (b) { fromMenu = true; location.hash = LEVELS[Number(b.dataset.i)].id; }
  });
  $('modes').addEventListener('click', (e) => {
    const m = (e.target as HTMLElement).closest('button')?.dataset.mode;
    if (m) { fromMenu = true; location.hash = m; }
  });
  window.addEventListener('resize', () => { if (!game) previews(); });
  if (import.meta.env.DEV) Object.defineProperty(window, 'game', { get: () => game });
  if (import.meta.env.DEV) Object.defineProperty(window, 'run', { get: () => run }); // para las pruebas
  if (import.meta.env.DEV) Object.defineProperty(window, 'sound', { value: sound });
  route();
  let prev = performance.now();
  const frame = (t: number) => {
    if (game) {
      game.update((t - prev) / 1000);
      render(canvas, game, t / 1000);
      live(game);
    }
    prev = t;
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
