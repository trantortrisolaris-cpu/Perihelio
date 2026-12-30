import type { Level } from './levels';
import { DT, Ephemeris, Flight, MAX_SPEED, MIN_SPEED, TICKS, type Outcome, type Shot } from './sim/physics';
import { predict, type Prediction } from './sim/predict';

/** watch: el tiempo corre · hold: congelado en el último lanzamiento · aim: apuntando */
export type Mode = 'watch' | 'hold' | 'aim' | 'fly' | 'result';

export const TRAIL_STRIDE = 4;
const SLOW_NEAR = 14; // distancia a la superficie que activa la cámara lenta

export interface Attempt {
  shot: Shot;
  outcome: Outcome;
  trail: number[];
  /** Momento de máxima cercanía al objetivo. */
  gap: number;
  comet: [number, number];
  target: [number, number];
}

export const starsFor = (attempts: number) => (attempts <= 3 ? 3 : attempts <= 8 ? 2 : 1);

export class Game {
  mode: Mode = 'watch';
  tick: number;
  /** Partida terminada: ya no se puede apuntar. */
  over = false;
  attempts = 0;
  shot: Shot;
  flight: Flight | null = null;
  trail: number[] = [];
  last: Attempt | null = null;
  fast = false;
  /** Segundos desde que terminó el vuelo, para animar el final. */
  since = 0;
  readonly eph: Ephemeris;
  onChange: () => void = () => {};
  onWarp: () => void = () => {};
  private launchTick = 0;
  private acc = 0;
  private from: Mode = 'watch';
  private cached: { key: string; p: Prediction } | null = null;

  constructor(readonly level: Level) {
    this.tick = this.startTick;
    this.eph = new Ephemeris(level);
    this.shot = {
      angle: Math.atan2(-level.start.y, -level.start.x),
      speed: (MIN_SPEED + MAX_SPEED) / 2,
    };
  }

  private get startTick() { return Math.round((this.level.from ?? 0) * TICKS); }

  private set(m: Mode) { this.mode = m; this.onChange(); }

  /** Congela el tiempo y empieza a apuntar. Tras un fallo, desde el mismo instante. */
  beginAim(): boolean {
    if (this.over || this.mode === 'fly' || (this.mode === 'result' && this.flight?.outcome === 'hit')) return false;
    if (this.mode === 'result') this.retry();
    if (this.mode !== 'aim') { this.from = this.mode; this.set('aim'); }
    return true;
  }

  cancelAim() { if (this.mode === 'aim') this.set(this.from); }

  /** power entre 0 y 1. */
  setAim(angle: number, power: number) {
    const k = Math.max(0, Math.min(1, power));
    this.shot = { angle, speed: MIN_SPEED + k * (MAX_SPEED - MIN_SPEED) };
  }

  power(s: Shot = this.shot) { return (s.speed - MIN_SPEED) / (MAX_SPEED - MIN_SPEED); }

  launch() {
    if (this.mode !== 'aim') return;
    this.launchTick = this.tick;
    this.flight = new Flight(this.level, this.eph, this.tick, this.shot);
    this.trail = [this.flight.c.x, this.flight.c.y];
    this.attempts++;
    this.acc = 0;
    this.set('fly');
  }

  /** Vuelve al instante exacto del último lanzamiento, con el tiempo parado. */
  retry() {
    this.tick = this.launchTick;
    this.flight = null;
    this.set('hold');
  }

  resume() { if (this.mode === 'hold') this.set('watch'); }

  /** Rebobina el sistema al principio. Los intentos siguen contando. */
  rewind() {
    this.tick = this.startTick;
    this.flight = null;
    this.set('watch');
  }

  prediction(): Prediction | null {
    if (this.mode !== 'aim') return null;
    const key = `${this.tick}|${this.shot.angle}|${this.shot.speed}`;
    if (this.cached?.key !== key) {
      this.cached = { key, p: predict(this.level, this.eph, this.tick, this.shot, this.level.line, this.level.ghosts) };
    }
    return this.cached.p;
  }

  update(dt: number) {
    if (this.mode === 'result') { this.since += dt; return; }
    if (this.mode !== 'watch' && this.mode !== 'fly') return;
    this.acc += Math.min(dt, 0.1) * this.rate();
    while (this.acc >= DT) {
      this.acc -= DT;
      if (this.mode === 'watch') { this.tick++; continue; }
      const f = this.flight!;
      const warps = f.warps;
      f.step();
      if (f.warps > warps) this.onWarp();
      this.tick = f.tick;
      if (f.steps % TRAIL_STRIDE === 0 || f.outcome) this.trail.push(f.c.x, f.c.y);
      if (f.outcome) { this.finish(f); return; }
    }
  }

  /** La cámara lenta solo cambia el ritmo al que se ve, nunca el resultado. */
  private rate() {
    const f = this.flight;
    if (this.mode !== 'fly' || !f) return 1;
    if (this.fast) return 3;
    const p = this.eph.at(f.tick);
    const close = this.level.bodies.some((b, i) => Math.hypot(p[i * 2] - f.c.x, p[i * 2 + 1] - f.c.y) - b.r - 5 < SLOW_NEAR);
    return close ? 0.4 : 1;
  }

  private finish(f: Flight) {
    const ti = f.targetIndex, at = f.nearTick[ti];
    const p = this.eph.at(at);
    const i = Math.min(Math.round((at - this.launchTick) / TRAIL_STRIDE) * 2, this.trail.length - 2);
    this.last = {
      shot: this.shot, outcome: f.outcome!, trail: this.trail, gap: Math.max(0, f.near[ti]),
      comet: [this.trail[i], this.trail[i + 1]], target: [p[ti * 2], p[ti * 2 + 1]],
    };
    this.since = 0;
    this.set('result');
  }
}
