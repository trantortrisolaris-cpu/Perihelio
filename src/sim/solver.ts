import { Ephemeris, Flight, haloR, MAX_SPEED, MIN_SPEED, TICKS, type Shot, type System } from './physics';

const RAD = Math.PI / 180;

export interface Report {
  /** Fracción de todos los tiros de la rejilla que aciertan. */
  hitRate: number;
  /** Fracción de instantes de lanzamiento con una zona de acierto cómoda. */
  goodTimes: number;
  /** Zona de acierto contigua más ancha, en grados, a velocidad fija. */
  bestWidth: number;
  /** Aciertos apuntando recto al punto de encuentro, como si no hubiera gravedad. */
  naiveRate: number;
  /** Fracción de aciertos que la gravedad desvía de verdad (ver BEND). */
  curved: number;
  /** Fracción de aciertos con al menos dos cambios de dirección (ver bends). */
  multi: number;
  /** Fracción de aciertos que cruzan un agujero de gusano. */
  warped: number;
  /** Zona más ancha de tiros rectos: con ella el nivel se gana sin pensar en la gravedad. */
  directWidth: number;
  /** Fracción de aciertos que pasan dentro del halo de otro planeta. */
  assisted: number;
  /** Zona más ancha de cada instante, en mediana. */
  medianWidth: number;
  /** Zona más ancha en cada instante probado, en orden. */
  widths: number[];
  maxImpact: number;
  /** Impacto más rápido sin pasar por el halo de ningún planeta. */
  maxDirect: number;
  flightSeconds: number;
  example: { tick: number; angle: number; speed: number } | null;
}

/** Una zona cómoda: al menos estos grados seguidos. */
export const GOOD_WIDTH = 3;

/** Grados entre la dirección de lanzamiento y el punto de impacto para contar como tiro desviado. */
export const BEND = 12;

/** Cambios de dirección: tramos seguidos girando hacia el mismo lado, de al menos 15°.
 *  La caída final hacia el objetivo no cuenta. */
export function bends(sys: System, eph: Ephemeris, tick: number, shot: Shot): number {
  const f = new Flight(sys, eph, tick, shot), ti = f.targetIndex, near = haloR(sys.bodies[ti]);
  let n = 0, acc = 0, vx = f.c.vx, vy = f.c.vy;
  while (!f.step()) {
    const { x, y, vx: ux, vy: uy } = f.c, p = eph.at(f.tick);
    if (Math.hypot(x - p[ti * 2], y - p[ti * 2 + 1]) < near) break;
    const d = Math.atan2(vx * uy - vy * ux, vx * ux + vy * uy);
    if (d * acc < 0) { if (Math.abs(acc) >= 15 * RAD) n++; acc = 0; }
    acc += d; vx = ux; vy = uy;
  }
  return Math.abs(acc) >= 15 * RAD ? n + 1 : n;
}

/** Tiro ingenuo: recto, adelantándose al objetivo pero sin contar con la gravedad. */
export function naiveShot(sys: System, eph: Ephemeris, tick: number, speed: number) {
  const ti = sys.bodies.findIndex((b) => b.kind === 'target');
  let t = 0, ax = 0, ay = 0;
  for (let i = 0; i < 12; i++) {
    const p = eph.exact(tick / TICKS + t);
    ax = p[ti * 2] - sys.start.x; ay = p[ti * 2 + 1] - sys.start.y;
    t = Math.sqrt(ax * ax + ay * ay) / speed;
  }
  return new Flight(sys, eph, tick, { angle: Math.atan2(ay, ax), speed }).run();
}

export function solve(sys: System, opts: { times?: number; every?: number; speeds?: number; stepDeg?: number; maxSeconds?: number; goodWidth?: number } = {}): Report {
  const { times = 16, every = 2.3, speeds = 9, stepDeg = 1, maxSeconds = 20, goodWidth = GOOD_WIDTH } = opts;
  const eph = new Ephemeris(sys);
  const inward = Math.atan2(-sys.start.y, -sys.start.x);
  const n = Math.round(160 / stepDeg);
  let shots = 0, hits = 0, good = 0, best = 0, assisted = 0, maxImpact = 0, maxDirect = 0, secs = 0, curved = 0, multi = 0, warped = 0, directWidth = 0, naive = 0, naiveN = 0;
  const widths: number[] = [];
  let example: Report['example'] = null;

  for (let k = 0; k < times; k++) {
    const tick = Math.round(k * every * TICKS);
    let widest = 0;
    for (let s = 0; s < speeds; s++) {
      const speed = MIN_SPEED + ((MAX_SPEED - MIN_SPEED) * s) / (speeds - 1);
      let run = 0, straight = 0;
      for (let a = 0; a <= n; a++) {
        const angle = inward + (a - n / 2) * stepDeg * RAD;
        const f = new Flight(sys, eph, tick, { angle, speed });
        shots++;
        const ok = f.run(maxSeconds * TICKS) === 'hit';
        const helped = sys.bodies.some((b, i) => b.kind === 'planet' && f.near[i] < haloR(b) - b.r);
        if (ok || f.outcome === 'bounce') {
          maxImpact = Math.max(maxImpact, f.impactSpeed);
          if (!helped) maxDirect = Math.max(maxDirect, f.impactSpeed);
        }
        if (!ok) { run = 0; straight = 0; continue; }
        hits++; run++; secs += f.steps / TICKS;
        if (helped) assisted++;
        const off = angle - Math.atan2(f.c.y - sys.start.y, f.c.x - sys.start.x);
        if (f.warps) warped++;
        if (bends(sys, eph, tick, { angle, speed }) >= 2) multi++;
        if (f.warps || Math.abs(Math.atan2(Math.sin(off), Math.cos(off))) >= BEND * RAD) { curved++; straight = 0; }
        else directWidth = Math.max(directWidth, ++straight * stepDeg);
        const width = run * stepDeg;
        widest = Math.max(widest, width);
        if (width > best) {
          best = width;
          example = { tick, angle: angle - ((run - 1) / 2) * stepDeg * RAD, speed };
        }
      }
      naiveN++;
      if (naiveShot(sys, eph, tick, speed) === 'hit') naive++;
    }
    widths.push(widest);
    if (widest >= goodWidth) good++;
  }
  return {
    hitRate: hits / shots, goodTimes: good / times, bestWidth: best, naiveRate: naive / naiveN,
    curved: hits ? curved / hits : 0, multi: hits ? multi / hits : 0, warped: hits ? warped / hits : 0, directWidth,
    assisted: hits ? assisted / hits : 0, maxImpact, maxDirect,
    widths, medianWidth: [...widths].sort((a, b) => a - b)[times >> 1], flightSeconds: hits ? secs / hits : 0, example,
  };
}
