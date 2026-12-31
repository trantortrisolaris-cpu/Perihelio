// Genera candidatos a nivel en los que apuntar recto no sirve y los filtra con el solucionador.
// Uso: vite-node scripts/search.ts <receta> <semilla> <segundos>   (una línea JSON por candidato)
import { POOL } from '../src/endless';
import { Ephemeris, MAX_SPEED, type Body, type System } from '../src/sim/physics';
import { naiveShot, solve, type Report } from '../src/sim/solver';

const RECIPES = ['light', 'dance', 'islands', 'worm', 'giants', 'sling', 'binary', 'rift'] as const;
type Recipe = (typeof RECIPES)[number];
const [recipe, seed, secs] = process.argv.slice(-3) as [Recipe, string, string];
if (!RECIPES.includes(recipe)) throw new Error(`Receta: ${RECIPES.join(', ')}`);
let s = Number(seed) >>> 0;
const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 2 ** 32; };
const int = (a: number, b: number) => Math.round(a + (b - a) * rnd());
const sign = () => (rnd() < 0.5 ? 1 : -1) as 1 | -1;
const chance = (p: number) => rnd() < p;

function candidate(): System {
  const face = int(0, 23) * 15; // desde dónde sale el cometa: gira el sistema entero
  const rad = (face * Math.PI) / 180;
  const start = { x: Math.round(390 * Math.cos(rad)), y: Math.round(390 * Math.sin(rad)) };
  const planet = (r: number, a: number, phase = int(0, 359), dir = sign()): Body => ({ kind: 'planet', r, a, phase, dir });
  const target = (a: number, r = int(14, 18)): Body => ({ kind: 'target', r, a, phase: int(0, 359), dir: sign() });

  if (recipe === 'islands') {
    // Sol pequeño y anillos de planetas lentos: los que comparten órbita nunca se tocan.
    const bodies: Body[] = [{ kind: 'sun', r: int(16, 21), a: 0, phase: 0 }];
    const inner = int(85, 105), mid = inner + int(80, 95), outer = mid + int(85, 100);
    const tRing = chance(0.5) ? inner : mid;
    bodies.push(target(tRing, int(17, 21)));
    for (const a of [inner, mid, outer]) {
      if (a === tRing) continue;
      const n = a === inner ? int(1, 2) : a === mid ? int(2, 3) : int(3, 4);
      const phase = int(0, 359), dir = sign();
      for (let i = 0; i < n; i++) bodies.push(planet(int(22, 31), a, (phase + (360 / n) * i + int(-12, 12) + 360) % 360, dir));
    }
    const sys: System = { start, bodies, pace: 0.35 };
    if (chance(0.8)) sys.belts = [{ a: tRing + 38, mid: face, span: int(7, 13) * 10 }];
    return sys;
  }

  if (recipe === 'rift') {
    // Dos soles dentro del anillo de rocas; a veces, objetivo blindado.
    const ring = int(212, 232), dir = sign(), r = int(23, 28), size = int(15, 18);
    const bodies: Body[] = [
      { kind: 'sun', r: size, a: 42, phase: 0 }, { kind: 'sun', r: size, a: 42, phase: 180 }, target(int(100, 118), int(16, 20)),
      { kind: 'hole', r, a: ring + int(55, 75), phase: (face + int(30, 150) * sign() + 360) % 360, dir, link: 4 },
      { kind: 'hole', r, a: ring - 45, phase: int(0, 359), dir, link: 3 },
    ];
    const sys: System = { start, bodies, belts: [{ a: ring, mid: face, span: 360 }], pace: 0.45 };
    if (chance(0.4)) sys.shield = 1; // provisional: se ajusta abajo
    return sys;
  }

  if (recipe === 'worm') {
    // El objetivo vive tras un anillo de rocas; una boca fuera y la otra dentro.
    const ring = int(195, 225), ta = int(80, 105);
    const bodies: Body[] = [{ kind: 'sun', r: int(15, 23), a: 0, phase: 0 }, target(ta, int(16, 20))];
    const dir = sign(), closed = chance(0.6);
    bodies.push({ kind: 'hole', r: int(22, 28), a: ring + int(60, 85), phase: (face + int(30, 150) * sign() + 360) % 360, dir, link: 3 });
    bodies.push({ kind: 'hole', r: 0, a: ring - 45, phase: int(0, 359), dir, link: 2 });
    bodies[3].r = bodies[2].r;
    if (chance(0.5)) bodies.push(planet(int(16, 22), bodies[2].a, (bodies[2].phase + int(120, 240)) % 360, dir));
    return { start, bodies, belts: [{ a: ring, mid: face, span: closed ? 360 : int(24, 30) * 10 }], pace: 0.45 };
  }

  const twin = recipe === 'binary';
  const bodies: Body[] = twin
    ? [{ kind: 'sun', r: 22, a: 56, phase: 0 }, { kind: 'sun', r: 22, a: 56, phase: 180 }]
    : [{ kind: 'sun', r: int(26, 35), a: 0, phase: 0 }];
  const ta = twin ? int(145, 195) : recipe === 'dance' ? int(90, 130) : recipe === 'sling' ? int(108, 138) : int(110, 180);
  const ti = bodies.push(target(ta)) - 1;
  const belt = { a: ta + 45 + int(0, 15), mid: face, span: (recipe === 'sling' ? int(7, 10) : int(7, 14)) * 10 };
  if (recipe !== 'light' && chance(0.3)) belt.mid += int(-3, 3) * 10;
  if (twin && chance(0.6)) bodies.push({ kind: 'rock', r: 7, a: 40, phase: int(0, 359), parent: ti });
  const giant = recipe === 'giants' || recipe === 'sling';
  if (giant || chance(recipe === 'light' ? 0.3 : 0.8)) {
    const r = giant ? int(26, 34) : int(16, 24), lo = belt.a + 25 + r;
    if (lo < 300) bodies.push(planet(r, int(lo, 300)));
  }
  const sys: System = { start, bodies, belts: [belt] };
  if (recipe === 'sling') sys.shield = 1; // provisional: se ajusta abajo
  return sys;
}

const end = Date.now() + Number(secs) * 1000;
const why: Record<string, number> = {};
const no = (k: string) => { why[k] = (why[k] ?? 0) + 1; };
let tried = 0;
const emit = (r: Report, sys: System) => console.log(JSON.stringify({ med: r.medianWidth, max: r.bestWidth, good: +r.goodTimes.toFixed(2), curved: +r.curved.toFixed(2), multi: +r.multi.toFixed(2), warped: +r.warped.toFixed(2), dw: r.directWidth, fly: +r.flightSeconds.toFixed(1), sys }));

// Los sistemas densos casi nunca salen bien al azar: se parte de uno ya conocido, se revuelve y se muta.
if (recipe === 'islands') {
  const rate = (sys: System) => {
    const r = solve(sys, { times: 6, every: 6.1, speeds: 4, stepDeg: 1, maxSeconds: 10, goodWidth: 2 });
    return Math.min(r.goodTimes, 0.9) + 1.6 * Math.min(r.multi, 0.75) + 0.03 * Math.min(r.medianWidth, 8) - 0.15 * Math.max(0, r.directWidth - 2);
  };
  const mutate = (sys: System): System => {
    const m = structuredClone(sys), turn = int(-20, 20), ring = m.bodies[int(2, m.bodies.length - 1)].a;
    if (chance(0.4)) for (const b of m.bodies) { if (b.a === ring) b.phase = (b.phase + turn + 360) % 360; }
    else {
      const b = m.bodies[int(1, m.bodies.length - 1)];
      if (b.kind === 'planet') b.r = Math.max(18, Math.min(31, b.r + int(-4, 4)));
      b.phase = (b.phase + int(-9, 9) + 360) % 360;
    }
    if (m.belts && chance(0.3)) m.belts[0].span = Math.max(50, Math.min(170, m.belts[0].span + int(-2, 2) * 10));
    return m;
  };
  while (Date.now() < end) {
    const known = POOL.filter((p) => p.kind === 'islands').map((p) => p.sys);
    const parent = known.length ? known[int(0, known.length - 1)] : null;
    // Doce mutaciones seguidas bastan para que ya no se parezca al original.
    const fresh = () => { if (!parent) return candidate(); let m = parent; for (let i = 0; i < 12; i++) m = mutate(m); return m; };
    let best = fresh(), score = rate(best);
    for (let i = 0; i < 9; i++) { const c = fresh(), v = rate(c); if (v > score) { best = c; score = v; } }
    for (let i = 0; i < 22 && Date.now() < end; i++) { const c = mutate(best), v = rate(c); if (v > score) { best = c; score = v; } }
    const r = solve(best, { times: 14, every: 2.9, speeds: 7, stepDeg: 1, maxSeconds: 12, goodWidth: 2 });
    if (r.goodTimes >= 0.5 && r.multi >= 0.4 && r.directWidth <= 3) emit(r, best); else no(`final ${r.goodTimes.toFixed(2)}/${r.multi.toFixed(2)}/${r.directWidth}`);
  }
}
while (Date.now() < end) {
  const sys = candidate();
  tried++;
  // Descarte barato: si apuntar recto acierta alguna vez, fuera.
  const eph = new Ephemeris(sys);
  let easy = 0;
  for (let k = 0; k < 40; k++) if (naiveShot(sys, eph, k * 110, MAX_SPEED * (k % 2 ? 1 : 0.8)) === 'hit') easy++;
  if (easy > 1) { no('recto'); continue; }
  const coarse = { times: 6, every: 3.7, speeds: 4, stepDeg: 2, maxSeconds: 12 };
  const tunnels = recipe === 'worm' || recipe === 'rift';
  let q = solve(sys, coarse);
  if (sys.shield) {
    if (q.goodTimes < 0.65 || q.directWidth > 4) { no('mala base'); continue; }
    // El blindaje debe descartar al menos la mitad de los impactos, o no se notaría.
    const before = q.hitRate;
    let v = Math.floor(q.maxImpact / 10) * 10 - 10;
    do { sys.shield = v; q = solve(sys, coarse); v -= 10; } while (q.goodTimes < 0.8 && q.hitRate < before / 2);
    if (q.hitRate > before * 0.55) { no('blindaje flojo'); continue; }
  }
  const min = sys.shield || sys.pace ? 0.6 : 0.85;
  if (q.goodTimes < min - 0.25) { no('escaso'); continue; }
  if (q.directWidth > 4 || q.curved < 0.8) { no('zona recta'); continue; }
  if (tunnels && q.warped < 0.85) { no('sin gusano'); continue; }
  const r = solve(sys, { times: 14, every: 2.9, speeds: 7, stepDeg: 1, maxSeconds: 12 });
  if (r.goodTimes < min || r.directWidth > 3 || r.curved < 0.9
    || (tunnels && r.warped < 0.9)) { no('final'); continue; }
  emit(r, sys);
}
console.error(`${recipe}: ${tried} probados`, JSON.stringify(why));
