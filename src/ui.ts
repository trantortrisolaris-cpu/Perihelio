import { Game, starsFor } from './game';
import { bindInput } from './input';
import { LEVELS, WORLDS } from './levels';
import { drawPreview, render } from './render';

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const KEY = 'perihelio.v1';

type Save = Record<string, { stars: number; attempts: number }>;
function load(): Save {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '{}') ?? {}; } catch { return {}; }
}
const save = load();
function store() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* sin almacenamiento se juega igual */ } }

const star = (on: boolean) => `<svg viewBox="0 0 20 20" class="${on ? 'on' : ''}" aria-hidden="true"><path d="M10 1.5l2.6 5.5 6 .8-4.4 4.2 1.1 6L10 15.1 4.7 18l1.1-6L1.4 7.8l6-.8z"/></svg>`;
const stars = (n: number) => `<span class="stars" role="img" aria-label="${n} de 3 estrellas">${[1, 2, 3].map((i) => star(i <= n)).join('')}</span>`;
const lineText = (l: { line: number }) => (l.line >= 20 ? 'Línea completa' : l.line === 0 ? 'Sin línea' : `Línea de ${String(l.line).replace('.', ',')} s`);

let game: Game | null = null;
let index = 0;

const canvas = $<HTMLCanvasElement>('sky');

function menu() {
  game = null;
  $('play').hidden = true;
  $('menu').hidden = false;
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
}

function open(i: number) {
  index = i;
  const l = LEVELS[i];
  $('menu').hidden = true;
  $('play').hidden = false;
  $('name').textContent = l.name;
  $('world').textContent = `${l.world} · ${lineText(l)}`;
  game = new Game(l);
  game.onChange = panel;
  panel();
}

const num = (x: number) => x.toFixed(1).replace('.', ',');

function verdict(g: Game): [string, string] {
  const f = g.flight!, t = g.level.bodies[f.targetIndex];
  const gap = g.last!.gap / (t.r * 2);
  const miss = gap < 0.1 ? `Rozaste ${t.name}.` : `Pasaste a ${num(gap)} diámetros de ${t.name}.`;
  switch (f.outcome) {
    case 'hit': return ['¡Impacto!', `${g.attempts} ${g.attempts === 1 ? 'intento' : 'intentos'}, a ${Math.round(f.impactSpeed)} de velocidad.`];
    case 'bounce': return ['El blindaje aguanta', `Llegaste a ${Math.round(f.impactSpeed)} y hacen falta ${g.level.shield}.`];
    case 'crash': {
      if (f.hitBelt) return ['Te frenaron las rocas', miss];
      const b = g.level.bodies[f.struck];
      return [b.kind === 'sun' ? 'Te tragó el sol' : `Chocaste con ${b.name}`, miss];
    }
    case 'lost': return ['Te fuiste del sistema', miss];
    default: return ['El cometa se deshizo', miss];
  }
}

function panel() {
  const g = game;
  if (!g) return;
  const won = g.mode === 'result' && g.flight?.outcome === 'hit';
  if (won) {
    const n = starsFor(g.attempts), old = save[g.level.id];
    if (!old || n > old.stars || (n === old.stars && g.attempts < old.attempts)) { save[g.level.id] = { stars: n, attempts: g.attempts }; store(); }
  }
  $('tries').textContent = `${g.attempts} ${g.attempts === 1 ? 'intento' : 'intentos'}`;
  let title = '', text = '', rate = '';
  const btn: [string, string, boolean?][] = [];
  if (g.mode === 'watch') {
    text = g.level.hint;
    if (g.attempts) btn.push(['rewind', 'Volver al principio']);
  } else if (g.mode === 'hold') {
    text = 'Mismo instante que antes. Arrastra para corregir el tiro.';
    btn.push(['resume', 'Dejar correr el tiempo']);
  } else if (g.mode === 'fly') {
    btn.push(['fast', g.fast ? 'Velocidad normal' : 'Acelerar x3']);
  } else if (g.mode === 'result') {
    [title, text] = verdict(g);
    if (won) {
      rate = stars(starsFor(g.attempts));
      if (index < LEVELS.length - 1) btn.push(['next', 'Siguiente sistema', true]);
      btn.push(['again', 'Repetir'], ['menu', 'Sistemas']);
    } else btn.push(['retry', 'Reintentar', true], ['rewind', 'Volver al principio']);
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
    $('text').textContent = `Ángulo ${deg}° · Potencia ${Math.round(g.power() * 100)} %`;
  } else if (g.mode === 'fly' && g.level.shield && g.flight) {
    const v = g.flight.speed, k = v / g.level.shield;
    $('fill').style.width = `${Math.min(100, k * 75)}%`;
    $('meter').classList.toggle('ok', k >= 1);
    $('speed').textContent = `Velocidad ${Math.round(v)} de ${g.level.shield}`;
  }
}

// Cada sistema tiene su #id, así que el botón «atrás» del navegador o de Android vuelve al menú.
let fromMenu = false;
function route() {
  const i = LEVELS.findIndex((l) => l.id === location.hash.slice(1));
  if (i >= 0) open(i);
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
  menu: toMenu,
};

export function start() {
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
  window.addEventListener('resize', () => { if (!game) previews(); });
  if (import.meta.env.DEV) Object.defineProperty(window, 'game', { get: () => game }); // para las pruebas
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
