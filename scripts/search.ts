// Genera candidatos a nivel en los que apuntar recto no sirve y los filtra con el solucionador.
// Uso: vite-node scripts/search.ts <mundo 1-6> <semilla> <segundos>   (una línea JSON por candidato)
import { Ephemeris, type Belt, type Body, type System } from '../src/sim/physics';
import { naiveShot, solve } from '../src/sim/solver';

const [world, seed, secs] = process.argv.slice(-3).map(Number);
let s = seed >>> 0;
const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 2 ** 32; };
const int = (a: number, b: number) => Math.round(a + (b - a) * rnd());
const sign = () => (rnd() < 0.5 ? 1 : -1) as 1 | -1;
const chance = (p: number) => rnd() < p;

function candidate(): System {
  const face = int(0, 23) * 15; // desde dónde sale el cometa: gira el sistema entero
  const rad = (face * Math.PI) / 180;
  const start = { x: Math.round(390 * Math.cos(rad)), y: Math.round(390 * Math.sin(rad)) };
  const planet = (r: number, a: number, dir = sign()): Body => ({ kind: 'planet', r, a, phase: int(0, 359), dir });
  const twin = world === 5 || (world === 6 && chance(0.25));
  const sun = int(36, 48);
  const bodies: Body[] = twin
    ? [{ kind: 'sun', r: 30, a: 58, phase: 0 }, { kind: 'sun', r: 30, a: 58, phase: 180 }]
    : [{ kind: 'sun', r: sun, a: 0, phase: 0 }];
  const armored = world === 4 || (world === 6 && chance(0.2));
  const ta = twin ? int(150, 200) : world === 2 ? int(95, 135) : int(110, 185);
  const target = bodies.push({ kind: 'target', r: int(14, 19), a: ta, phase: int(0, 359), dir: sign() }) - 1;
  const belts: Belt[] = [];
  let free = ta + 45; // primer radio libre por fuera
  {
    const b: Belt = { a: free + int(0, 15), mid: face, span: int(8, 15) * 10 };
    if (world >= 2 && chance(0.3)) b.mid += int(-3, 3) * 10;
    belts.push(b);
    free = b.a + 20;
  }
  if (world === 5 && chance(0.6)) bodies.push({ kind: 'rock', r: 7, a: 40, phase: int(0, 359), parent: target });
  const giant = world === 3 || armored;
  if (giant || (world > 1 && chance(0.7)) || (world === 1 && chance(0.4))) {
    const r = giant ? int(26, 34) : int(16, 24);
    const lo = free + r + 5;
    if (lo < 300) bodies.push(planet(r, int(lo, 300)));
  }
  const sys: System = { start, bodies };
  sys.belts = belts;
  if (armored) sys.shield = 1; // provisional: se ajusta abajo
  return sys;
}

const shielded = (s: System) => s.shield !== undefined;
const end = Date.now() + secs * 1000;
let tried = 0;
const why: Record<string, number> = {};
const no = (k: string) => { why[k] = (why[k] ?? 0) + 1; };
while (Date.now() < end) {
  const sys = candidate();
  tried++;
  // Descarte barato: si apuntar recto acierta alguna vez, fuera.
  const eph = new Ephemeris(sys.bodies);
  let easy = 0;
  for (let k = 0; k < 40; k++) if (naiveShot(sys, eph, k * 110, 150 * (k % 2 ? 1 : 0.8)) === 'hit') easy++;
  if (easy > 1) { no('recto'); continue; }
  const coarse = { times: 6, every: 3.7, speeds: 4, stepDeg: 2, maxSeconds: 12 };
  let q = solve(sys, coarse);
  if (shielded(sys)) {
    if (q.goodTimes < 0.9 || q.directWidth > 4) { no('mala base'); continue; }
    // El blindaje debe descartar al menos la mitad de los impactos, o no se notaría.
    const before = q.hitRate;
    let v = Math.floor(q.maxImpact / 10) * 10 - 10;
    do { sys.shield = v; q = solve(sys, coarse); v -= 10; } while (q.goodTimes < 0.8 && q.hitRate < before / 2);
    if (q.hitRate > before * 0.55) { no('blindaje flojo'); continue; }
  }
  const min = sys.shield ? 0.65 : 0.9;
  if (q.goodTimes < min - 0.25) { no('escaso'); continue; }
  if (q.directWidth > 4 || q.curved < 0.8) { no('zona recta'); continue; }
  const r = solve(sys, { times: sys.shield ? 20 : 12, every: 2.9, speeds: 7, stepDeg: 1, maxSeconds: 12 });
  if (r.goodTimes < min || r.directWidth > 3 || r.curved < 0.85) { no('final'); continue; }
  console.log(JSON.stringify({ med: r.medianWidth, max: r.bestWidth, good: +r.goodTimes.toFixed(2), curved: +r.curved.toFixed(2), dw: r.directWidth, naive: +r.naiveRate.toFixed(2), as: +r.assisted.toFixed(2), fly: +r.flightSeconds.toFixed(1), sys }));
}
console.error(`mundo ${world}: ${tried} probados`, JSON.stringify(why));
