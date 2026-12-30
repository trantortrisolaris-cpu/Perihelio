import type { Level } from './levels';
import pool from './levels/pool.json';
import type { System } from './sim/physics';
import type { GhostMode } from './sim/predict';

// Modo infinito: sistemas ya validados (scripts/pool.ts), girados, reflejados y arrancados en
// momentos distintos. Girar o reflejar no cambia la física, así que siguen siendo justos.
// La misma semilla da la misma partida en cualquier dispositivo.

export type Recipe = 'light' | 'dance' | 'worm' | 'giants' | 'islands' | 'binary' | 'sling';
export interface PoolItem {
  kind: Recipe;
  /** Segundos en los que conviene arrancar: hay un tiro cómodo poco después. */
  at: number[];
  sys: System;
}
export const POOL = pool as PoolItem[];

export const START_COMETS = 3;
export const MAX_COMETS = 5;

export interface Run {
  seed: number;
  /** Sistema actual, desde 1. */
  stage: number;
  /** Cometas que quedan: cada lanzamiento gasta uno. */
  comets: number;
  /** Lanzamientos hechos en el sistema actual. */
  tries: number;
}

export const newRun = (seed: number): Run => ({ seed: seed >>> 0, stage: 1, comets: START_COMETS, tries: 0 });
export const cleared = (r: Run) => r.stage - 1;

/** Cometas que devuelve un acierto: 2, o 3 a la primera. */
export const reward = (tries: number) => (tries <= 1 ? 3 : 2);

export const onLaunch = (r: Run): Run => ({ ...r, comets: r.comets - 1, tries: r.tries + 1 });
export const onHit = (r: Run): Run => ({ ...r, comets: Math.min(MAX_COMETS, r.comets + reward(r.tries)), stage: r.stage + 1, tries: 0 });

/** Semilla del reto diario: la fecha local, igual para todos ese día. */
export function dayKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
export function seedOf(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** mulberry32: pequeño, bueno y solo con enteros. */
function random(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), s | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}

const LINES = [8, 6, 4, 2.5, 1.5, 1, 0.5, 0];
export const lineAt = (stage: number) => LINES[Math.min(LINES.length - 1, Math.floor((stage - 1) / 3))];

function kindsAt(stage: number): Recipe[] {
  if (stage <= 2) return ['light', 'dance'];
  if (stage <= 4) return ['dance', 'giants', 'worm'];
  // Los archipiélagos piden mucha precisión: solo mientras quede línea para verlos venir.
  if (stage <= 9) return ['islands', 'worm', 'giants', 'binary', 'islands'];
  return ['worm', 'giants', 'binary', 'sling', 'dance'];
}

/** Qué sistema de la reserva toca en cada fase, sin repetir hasta agotar los de su tipo. */
function pick(seed: number, stage: number): PoolItem {
  const rnd = random(seed);
  const bags = new Map<Recipe, PoolItem[]>();
  let last: Recipe | null = null, item = POOL[0];
  for (let s = 1; s <= stage; s++) {
    const options = kindsAt(s).filter((k) => k !== last);
    const kind = options[Math.floor(rnd() * options.length)];
    let bag = bags.get(kind);
    if (!bag?.length) bags.set(kind, bag = POOL.filter((p) => p.kind === kind));
    item = bag.splice(Math.floor(rnd() * bag.length), 1)[0];
    last = kind;
  }
  return item;
}

/** Gira el sistema `turn` grados y, si se pide, lo refleja. */
export function transform(sys: System, turn: number, mirror: boolean): System {
  const m = mirror ? -1 : 1, rad = (turn * Math.PI) / 180, c = Math.cos(rad), s = Math.sin(rad);
  const x = sys.start.x, y = sys.start.y * m;
  return {
    ...sys,
    start: { x: x * c - y * s, y: x * s + y * c },
    belts: sys.belts?.map((b) => ({ ...b, mid: b.mid * m + turn })),
    bodies: sys.bodies.map((b) => ({ ...b, phase: b.phase * m + turn, dir: ((b.dir ?? 1) * m) as 1 | -1 })),
  };
}

const HINTS: Record<Recipe, string> = {
  light: 'Go around the rocks and let the sun bend you.',
  dance: 'A quick target. Aim for where it will be.',
  worm: 'The rocks close the way. Take the wormhole.',
  giants: 'Mind the giant, or let it swing you.',
  islands: 'Many slow planets. Thread your way through.',
  binary: 'Two suns pull as one from afar.',
  sling: 'Shielded: it only breaks at high speed.',
};
const A = ['Ar', 'Bel', 'Cor', 'Dra', 'El', 'Fen', 'Gal', 'Hy', 'Is', 'Ker', 'Lu', 'Mor', 'Ny', 'Or', 'Pel', 'Quo', 'Ry', 'Sel', 'Tor', 'Ul', 'Ve', 'Zan'];
const B = ['a', 'e', 'i', 'o', 'u', 'ae', 'ia', 'eo'];
const C = ['dra', 'lis', 'mon', 'nis', 'ra', 'ris', 'ron', 'thea', 'thys', 'tis', 'von', 'xis', 'dor', 'mir', 'nax'];
const COLORS = ['#5fb8ad', '#e3b778', '#6f9fd8', '#e58fa0'];

export function levelAt({ seed, stage }: Pick<Run, 'seed' | 'stage'>): Level {
  const item = pick(seed, stage), rnd = random(seed ^ Math.imul(stage, 0x9e3779b1));
  const one = <T>(list: T[]) => list[Math.floor(rnd() * list.length)];
  const used = new Set<string>();
  const name = (): string => {
    const n = one(A) + one(B) + one(C);
    if (used.has(n)) return name();
    used.add(n);
    return n;
  };
  const sys = transform(item.sys, Math.floor(rnd() * 360), rnd() < 0.5);
  const from = one(item.at), tint = Math.floor(rnd() * COLORS.length), line = lineAt(stage);
  const ghosts: GhostMode = line >= 6 ? 'all' : line >= 4 ? 'target' : 'none';
  return {
    ...sys,
    bodies: sys.bodies.map((b, i) => ({
      ...b,
      name: b.kind === 'rock' ? 'the moon' : b.kind === 'sun' || b.kind === 'hole' ? undefined : name(),
      color: b.kind === 'target' ? '#ff4b3e' : b.kind === 'rock' ? '#d9d3c0' : b.kind === 'planet' ? COLORS[(tint + i) % COLORS.length] : undefined,
      ring: b.kind === 'planet' && b.r >= 26 && item.kind !== 'islands',
    })),
    id: `endless-${seed}-${stage}`, name: `System ${stage}`, world: 'Endless', from, line, ghosts,
    hint: stage > 1 && line !== lineAt(stage - 1)
      ? (line ? `The line gets shorter: ${line} s from now on.` : 'No more line. You are on your own.')
      : HINTS[item.kind],
  };
}
