import { Ephemeris, Flight, HALO, TICKS, type Outcome, type Shot, type System } from './physics';

export type GhostMode = 'all' | 'target' | 'none';
export interface Ghost { body: number; x: number; y: number }
export interface Prediction {
  /** Puntos x,y alternos, uno cada STRIDE ticks. */
  points: number[];
  ghosts: Ghost[];
  outcome: Outcome | null;
}

const STRIDE = 4;

/** Línea visible: el vuelo real, cortado a `seconds`. */
export function predict(sys: System, eph: Ephemeris, tick: number, shot: Shot, seconds: number, mode: GhostMode): Prediction {
  const f = new Flight(sys, eph, tick, shot);
  const points = [f.c.x, f.c.y];
  const max = Math.round(seconds * TICKS);
  while (f.steps < max && !f.outcome) {
    f.step();
    if (f.steps % STRIDE === 0 || f.outcome) points.push(f.c.x, f.c.y);
  }
  const ghosts: Ghost[] = [];
  if (mode !== 'none' && max > 0) {
    sys.bodies.forEach((b, i) => {
      if (b.kind === 'sun' || b.a === 0) return;
      const isTarget = i === f.targetIndex;
      // Solo los planetas que de verdad doblan la línea; el resto sería ruido.
      if (!isTarget && (mode === 'target' || f.near[i] > b.r * (HALO - 1))) return;
      const p = eph.at(f.nearTick[i]);
      ghosts.push({ body: i, x: p[i * 2], y: p[i * 2 + 1] });
    });
  }
  return { points, ghosts, outcome: f.outcome };
}
