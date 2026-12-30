// Simulación pura: sin pantalla, sin reloj real. El tiempo es un número entero
// de ticks, así que el mismo tiro da siempre exactamente el mismo resultado.

export const TICKS = 120; // por segundo
export const DT = 1 / TICKS;
export const GRAVITY = 640; // masa gravitatoria = GRAVITY * densidad * radio², igual en todos los niveles
export const COMET_R = 5;
export const MIN_SPEED = 50;
export const MAX_SPEED = 150;
export const OUT_R = 620;
export const MAX_FLIGHT = 20 * TICKS;

export type Kind = 'sun' | 'planet' | 'target' | 'rock' | 'hole';

const DENSITY: Record<Kind, number> = { sun: 2.5, planet: 1, target: 1, rock: 1, hole: 1.5 };

export interface Body {
  kind: Kind;
  name?: string;
  r: number;
  color?: string;
  ring?: boolean;
  /** Radio de la órbita; 0 = quieto en el centro. */
  a: number;
  /** Ángulo inicial, en grados. */
  phase: number;
  /** Sentido de giro: 1 o -1. */
  dir?: 1 | -1;
  /** Índice del cuerpo alrededor del que gira (lunas). Debe ir antes en la lista. */
  parent?: number;
  /** Agujeros de gusano: índice de la otra boca. */
  link?: number;
}

/** Arco de rocas alrededor del centro. No atrae; destruye el cometa. */
export interface Belt {
  a: number;
  /** Centro del arco y su apertura total, en grados. */
  mid: number;
  span: number;
}

export const BELT_R = 8; // medio grosor

/** Distancia del cometa al borde de un cinturón. */
export function beltGap(b: Belt, x: number, y: number): number {
  const rho = Math.sqrt(x * x + y * y);
  if (Math.abs(rho - b.a) > 3 * BELT_R) return Math.abs(rho - b.a) - BELT_R - COMET_R; // lejos: basta una cota
  const mid = (b.mid * Math.PI) / 180, half = (b.span * Math.PI) / 360;
  const c = Math.cos(mid), s = Math.sin(mid);
  const u = x * c + y * s, v = Math.abs(y * c - x * s); // el arco es simétrico: basta un lado
  const d = Math.atan2(v, u) <= half
    ? Math.abs(rho - b.a)
    : Math.hypot(u - b.a * Math.cos(half), v - b.a * Math.sin(half));
  return d - BELT_R - COMET_R;
}

export interface System {
  bodies: Body[];
  belts?: Belt[];
  start: { x: number; y: number };
  /** Velocidad mínima para romper el blindaje del objetivo. */
  shield?: number;
  /** Ritmo de las órbitas: 1 es el normal, 0.3 muy lento. */
  pace?: number;
}

export interface Shot {
  angle: number; // radianes
  speed: number;
}

export interface Comet { x: number; y: number; vx: number; vy: number }

export type Outcome = 'hit' | 'bounce' | 'crash' | 'lost' | 'timeout';

export const gm = (b: Body) => GRAVITY * DENSITY[b.kind] * b.r * b.r;
/** Radio del halo: donde la atracción baja a 40 u/s², para cualquier cuerpo. */
export const haloR = (b: Body) => Math.sqrt(gm(b) / 40);

/** Posiciones de los cuerpos en cada tick, con caché para no repetir trigonometría. */
export class Ephemeris {
  readonly n: number;
  private readonly bodies: Body[];
  private readonly omega: number[];
  private readonly cache: (Float64Array | undefined)[] = [];
  private static readonly LIMIT = 30000;

  constructor({ bodies, pace = 1 }: Pick<System, 'bodies' | 'pace'>) {
    this.bodies = bodies;
    this.n = bodies.length;
    // El ritmo orbital no sigue la masa real de los soles: con ella los planetas irían demasiado deprisa.
    const suns = bodies.filter((b) => b.kind === 'sun').reduce((s, b) => s + GRAVITY * b.r * b.r, 0) * pace * pace;
    this.omega = bodies.map((b) => {
      if (!b.a) return 0;
      let m = suns;
      if (b.parent !== undefined) m = gm(bodies[b.parent]);
      return (b.dir ?? 1) * Math.sqrt(m / b.a ** 3);
    });
  }

  /** [x0, y0, x1, y1, ...] en el tick dado. No modificar el resultado. */
  at(tick: number): Float64Array {
    const hit = this.cache[tick];
    if (hit) return hit;
    const p = this.exact(tick * DT);
    if (tick < Ephemeris.LIMIT) this.cache[tick] = p;
    return p;
  }

  exact(t: number): Float64Array {
    const p = new Float64Array(this.n * 2);
    for (let i = 0; i < this.n; i++) {
      const b = this.bodies[i];
      const ang = (b.phase * Math.PI) / 180 + this.omega[i] * t;
      const px = b.parent === undefined ? 0 : p[b.parent * 2];
      const py = b.parent === undefined ? 0 : p[b.parent * 2 + 1];
      p[i * 2] = px + b.a * Math.cos(ang);
      p[i * 2 + 1] = py + b.a * Math.sin(ang);
    }
    return p;
  }
}

/** Un vuelo. Lo usan el juego, la línea de predicción y el solucionador. */
export class Flight {
  readonly c: Comet;
  readonly targetIndex: number;
  tick: number;
  steps = 0;
  outcome: Outcome | null = null;
  /** Cuerpo contra el que ha chocado. */
  struck = -1;
  /** Veces que ha cruzado un agujero de gusano. */
  warps = 0;
  private mouth = -1;
  private cool = 0;
  /** Ha chocado con un cinturón de rocas. */
  hitBelt = false;
  impactSpeed = 0;
  /** Distancia mínima a la superficie de cada cuerpo, y tick en que ocurrió. */
  readonly near: Float64Array;
  readonly nearTick: Int32Array;
  private ax = 0;
  private ay = 0;
  private readonly m: Float64Array;

  constructor(readonly sys: System, readonly eph: Ephemeris, readonly launchTick: number, shot: Shot) {
    this.tick = launchTick;
    this.c = {
      x: sys.start.x, y: sys.start.y,
      vx: Math.cos(shot.angle) * shot.speed, vy: Math.sin(shot.angle) * shot.speed,
    };
    this.targetIndex = sys.bodies.findIndex((b) => b.kind === 'target');
    this.m = Float64Array.from(sys.bodies, gm);
    this.near = new Float64Array(eph.n).fill(Infinity);
    this.nearTick = new Int32Array(eph.n).fill(launchTick);
    this.accel(eph.at(launchTick));
  }

  get speed() { return Math.hypot(this.c.vx, this.c.vy); }

  private accel(p: Float64Array) {
    let ax = 0, ay = 0;
    for (let i = 0; i < this.m.length; i++) {
      const dx = p[i * 2] - this.c.x, dy = p[i * 2 + 1] - this.c.y;
      const d2 = dx * dx + dy * dy;
      const k = this.m[i] / (d2 * Math.sqrt(d2));
      ax += dx * k; ay += dy * k;
    }
    this.ax = ax; this.ay = ay;
  }

  /** Avanza un tick (Verlet de velocidad). */
  step(): Outcome | null {
    if (this.outcome) return this.outcome;
    const c = this.c;
    const p0 = this.eph.at(this.tick), p1 = this.eph.at(this.tick + 1);
    const x0 = c.x, y0 = c.y;
    c.vx += this.ax * DT / 2; c.vy += this.ay * DT / 2;
    c.x += c.vx * DT; c.y += c.vy * DT;
    this.tick++; this.steps++;

    // Colisión sobre el segmento recorrido en relación con cada cuerpo.
    let first = 2, enter = -1;
    for (let i = 0; i < this.eph.n; i++) {
      const rx = x0 - p0[i * 2], ry = y0 - p0[i * 2 + 1];
      const sx = c.x - p1[i * 2] - rx, sy = c.y - p1[i * 2 + 1] - ry;
      const hole = this.sys.bodies[i].kind === 'hole';
      const R = this.sys.bodies[i].r + (hole ? 0 : COMET_R);
      const A = sx * sx + sy * sy, B = rx * sx + ry * sy;
      const u = A > 0 ? Math.max(0, Math.min(1, -B / A)) : 0;
      const ex = rx + sx * u, ey = ry + sy * u;
      const d = Math.sqrt(ex * ex + ey * ey) - R;
      if (d < this.near[i]) { this.near[i] = d; this.nearTick[i] = this.tick; }
      if (d <= 0 && hole) {
        if (!(this.cool > 0 && this.mouth === i)) enter = i;
      } else if (d <= 0) {
        const C = rx * rx + ry * ry - R * R;
        const at = C <= 0 || A === 0 ? 0 : (-B - Math.sqrt(Math.max(0, B * B - A * C))) / A;
        if (at < first) { first = at; this.struck = i; }
      }
    }
    if (this.cool > 0) this.cool--;
    if (enter >= 0 && this.struck < 0) this.warp(enter, p1);
    this.accel(p1);
    c.vx += this.ax * DT / 2; c.vy += this.ay * DT / 2;

    if (this.struck >= 0) {
      this.impactSpeed = this.speed;
      if (this.struck !== this.targetIndex) this.outcome = 'crash';
      else this.outcome = this.impactSpeed >= (this.sys.shield ?? 0) ? 'hit' : 'bounce';
    } else if (this.sys.belts?.some((b) => beltGap(b, c.x, c.y) <= 0)) {
      this.hitBelt = true;
      this.outcome = 'crash';
    } else if (c.x * c.x + c.y * c.y > OUT_R * OUT_R) this.outcome = 'lost';
    else if (this.steps >= MAX_FLIGHT) this.outcome = 'timeout';
    return this.outcome;
  }

  /** Sale por la otra boca como si la hubiera atravesado en línea recta: misma velocidad, lado opuesto. */
  private warp(i: number, p: Float64Array) {
    const j = this.sys.bodies[i].link!, r = this.sys.bodies[j].r, c = this.c;
    const ox = c.x - p[i * 2], oy = c.y - p[i * 2 + 1], d = Math.sqrt(ox * ox + oy * oy) || 1;
    c.x = p[j * 2] - (ox / d) * r; c.y = p[j * 2 + 1] - (oy / d) * r;
    this.mouth = j; this.cool = 8; this.warps++;
  }

  run(maxSteps = MAX_FLIGHT): Outcome | null {
    for (let i = 0; i < maxSteps && !this.outcome; i++) this.step();
    return this.outcome;
  }
}
