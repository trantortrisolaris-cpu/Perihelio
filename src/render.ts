import type { Game } from './game';
import type { Level } from './levels';
import { BELT_R, DT, Ephemeris, haloR, type Belt, type Body } from './sim/physics';

const INK = '#f6ecd4', RED = '#ff4b3e', SUN = '#ffe3a1', MINT = '#7fe8cf';
const VIEW = 428; // medio lado del mundo que siempre se ve
const TAU = Math.PI * 2;
type Ctx = CanvasRenderingContext2D;
const calm = typeof matchMedia !== 'undefined' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

const noise = (i: number) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const alpha = (hex: string, a: number) => hex + Math.round(Math.max(0, Math.min(1, a)) * 255).toString(16).padStart(2, '0');

function circle(c: Ctx, x: number, y: number, r: number) { c.beginPath(); c.arc(x, y, r, 0, TAU); }

function fit(canvas: HTMLCanvasElement) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
  }
  const c = canvas.getContext('2d')!;
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.clearRect(0, 0, w, h);
  return { c, w, h };
}

function drawBody(c: Ctx, b: Body, x: number, y: number, px: number) {
  const col = b.color ?? SUN;
  if (b.kind === 'sun') {
    c.fillStyle = alpha(SUN, 0.14); circle(c, x, y, b.r * 1.7); c.fill();
    c.fillStyle = alpha(SUN, 0.3); circle(c, x, y, b.r * 1.28); c.fill();
    c.fillStyle = SUN; circle(c, x, y, b.r); c.fill();
    return;
  }
  const away = Math.atan2(y, x); // el sol está en el centro: la sombra cae hacia fuera
  if (b.ring) {
    c.strokeStyle = alpha(INK, 0.75); c.lineWidth = b.r * 0.16;
    c.beginPath(); c.ellipse(x, y, b.r * 1.65, b.r * 0.5, -0.4, Math.PI, TAU); c.stroke();
  }
  c.save();
  circle(c, x, y, b.r); c.clip();
  c.fillStyle = col; c.fillRect(x - b.r, y - b.r, b.r * 2, b.r * 2);
  c.fillStyle = alpha(INK, 0.22);
  if (b.kind === 'planet') {
    for (const [o, t] of [[-0.45, 0.16], [0.1, 0.24], [0.55, 0.1]]) c.fillRect(x - b.r, y + o * b.r, b.r * 2, t * b.r);
  } else if (b.kind === 'target') {
    circle(c, x - b.r * 0.2, y - b.r * 0.85, b.r * 0.45); c.fill();
    c.fillStyle = '#b8291f55'; circle(c, x + b.r * 0.1, y + b.r * 0.35, b.r * 0.3); c.fill();
  }
  // Media luna de sombra: lo que queda fuera de un disco desplazado hacia el sol.
  c.fillStyle = alpha('#04181c', 0.5);
  c.beginPath(); c.arc(x, y, b.r + 1, 0, TAU);
  c.arc(x - Math.cos(away) * b.r * 0.55, y - Math.sin(away) * b.r * 0.55, b.r * 1.12, 0, TAU, true);
  c.fill('evenodd');
  c.restore();
  if (b.ring) {
    c.strokeStyle = INK; c.lineWidth = b.r * 0.16;
    c.beginPath(); c.ellipse(x, y, b.r * 1.65, b.r * 0.5, -0.4, 0, Math.PI); c.stroke();
  }
  if (b.kind === 'rock') { c.strokeStyle = INK; c.lineWidth = 1 / px; circle(c, x, y, b.r); c.stroke(); }
}

function drawOrbits(c: Ctx, bodies: Body[], p: Float64Array, px: number) {
  c.lineWidth = 1 / px;
  bodies.forEach((b) => {
    if (!b.a || b.kind === 'sun') return;
    const i = b.parent;
    c.strokeStyle = alpha(b.kind === 'target' ? RED : INK, b.kind === 'target' ? 0.4 : 0.16);
    circle(c, i === undefined ? 0 : p[i * 2], i === undefined ? 0 : p[i * 2 + 1], b.a); c.stroke();
  });
}

function drawBelts(c: Ctx, belts: Belt[] | undefined, scale = 1) {
  for (const b of belts ?? []) {
    const half = (b.span * Math.PI) / 360, mid = (b.mid * Math.PI) / 180;
    c.lineCap = 'round'; c.lineWidth = BELT_R * 2 * scale; c.strokeStyle = '#4a5a58';
    c.beginPath(); c.arc(0, 0, b.a, mid - half, mid + half); c.stroke();
    const n = Math.round((half * 2 * b.a) / (9 * scale));
    for (let i = 0; i <= n; i++) {
      const a = mid - half + (i / n) * half * 2, r = b.a + (noise(i) - 0.5) * BELT_R * 1.1 * scale;
      const x = Math.cos(a) * r, y = Math.sin(a) * r, size = (3.4 + noise(i + 60) * 3.6) * scale;
      c.fillStyle = ['#b9ad95', '#93897a', '#d9d3c0'][i % 3];
      c.beginPath();
      for (let k = 0; k < 6; k++) {
        const t = (k / 6) * TAU + noise(i) * 3, d = size * (0.75 + noise(i * 7 + k) * 0.4);
        c.lineTo(x + Math.cos(t) * d, y + Math.sin(t) * d);
      }
      c.fill();
    }
  }
}

/** Miniatura del sistema para el menú. */
export function drawPreview(canvas: HTMLCanvasElement, level: Level) {
  const { c, w, h } = fit(canvas);
  const s = Math.min(w, h) / (VIEW * 1.92);
  c.translate(w / 2, h / 2); c.scale(s, s);
  const p = new Ephemeris(level).at(0);
  drawOrbits(c, level.bodies, p, s);
  drawBelts(c, level.belts, 1.7);
  drawLinks(c, level.bodies, p, s);
  level.bodies.forEach((b, i) => {
    const big = { ...b, r: b.r * 1.4 };
    if (b.kind === 'hole') drawHole(c, big, p[i * 2], p[i * 2 + 1], s, 0); else drawBody(c, big, p[i * 2], p[i * 2 + 1], s);
  });
  c.fillStyle = INK; circle(c, level.start.x, level.start.y, 11); c.fill();
}

function drawComet(c: Ctx, x: number, y: number, tail: number, len: number) {
  c.save();
  c.translate(x, y); c.rotate(tail);
  const g = c.createLinearGradient(0, 0, len, 0);
  g.addColorStop(0, alpha('#c9f2ee', 0.85)); g.addColorStop(1, alpha('#c9f2ee', 0));
  c.fillStyle = g;
  c.beginPath(); c.moveTo(0, -7); c.quadraticCurveTo(len * 0.5, -5, len, 0); c.quadraticCurveTo(len * 0.5, 5, 0, 7); c.fill();
  c.restore();
  c.fillStyle = '#ffffff'; circle(c, x, y, 7); c.fill();
}

function drawArrow(c: Ctx, x: number, y: number, angle: number, len: number, col: string, px: number) {
  c.save();
  c.translate(x, y); c.rotate(angle);
  c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 3 / px; c.lineCap = 'round';
  const head = 11 / px;
  c.beginPath(); c.moveTo(14, 0); c.lineTo(14 + len, 0); c.stroke();
  c.beginPath(); c.moveTo(14 + len + head, 0); c.lineTo(14 + len, -head * 0.6); c.lineTo(14 + len, head * 0.6); c.fill();
  c.restore();
}

function path(c: Ctx, pts: number[]) {
  c.beginPath(); c.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) {
    // Un salto así de largo solo puede ser un agujero de gusano: la estela se corta.
    const jump = Math.hypot(pts[i] - pts[i - 2], pts[i + 1] - pts[i - 1]) > 34;
    if (jump) c.moveTo(pts[i], pts[i + 1]); else c.lineTo(pts[i], pts[i + 1]);
  }
}

function drawHole(c: Ctx, b: Body, x: number, y: number, px: number, turn: number) {
  c.fillStyle = '#020c0f'; circle(c, x, y, b.r); c.fill();
  c.lineCap = 'round';
  for (let k = 0; k < 9; k++) {
    const a = (k / 9) * TAU + turn * (1 + (k % 3) * 0.4), r = b.r * (0.5 + (k % 3) * 0.27);
    c.strokeStyle = alpha(MINT, 0.35 + (k % 3) * 0.28); c.lineWidth = Math.max(1.5 / px, b.r * 0.11);
    c.beginPath(); c.arc(x, y, r, a, a + 0.75); c.stroke();
  }
  c.strokeStyle = MINT; c.lineWidth = Math.max(1.5 / px, 2); circle(c, x, y, b.r); c.stroke();
}

/** Une las dos bocas de cada agujero de gusano. */
function drawLinks(c: Ctx, bodies: Body[], p: Float64Array, px: number) {
  bodies.forEach((b, i) => {
    const j = b.link;
    if (j === undefined || j < i) return;
    c.setLineDash([2 / px, 7 / px]); c.lineCap = 'round'; c.strokeStyle = alpha(MINT, 0.6); c.lineWidth = 1.5 / px;
    c.beginPath(); c.moveTo(p[i * 2], p[i * 2 + 1]); c.lineTo(p[j * 2], p[j * 2 + 1]); c.stroke();
    c.setLineDash([]);
  });
}

export function render(canvas: HTMLCanvasElement, g: Game, now: number) {
  const { c, w, h } = fit(canvas);
  const s = Math.min(w, h) / (VIEW * 2);
  for (let i = 0; i < 130; i++) {
    c.fillStyle = alpha(INK, 0.12 + noise(i + 900) * 0.4);
    const r = 0.6 + noise(i + 500) * 1.1;
    circle(c, noise(i) * w, noise(i + 300) * h, r); c.fill();
  }
  c.translate(w / 2, h / 2); c.scale(s, s);

  const { bodies, start } = g.level;
  const p = g.eph.at(g.tick);
  const beat = calm.matches ? 0.5 : (now % 1.8) / 1.8;

  bodies.forEach((b, i) => {
    if (b.kind === 'rock') return;
    const x = p[i * 2], y = p[i * 2 + 1], tint = b.kind === 'hole' ? MINT : SUN;
    c.fillStyle = alpha(b.color ?? tint, b.kind === 'sun' ? 0.07 : 0.1); circle(c, x, y, haloR(b)); c.fill();
    c.strokeStyle = alpha(b.color ?? tint, 0.22); c.lineWidth = 1 / s; c.stroke();
  });
  drawOrbits(c, bodies, p, s);
  drawBelts(c, g.level.belts);
  drawLinks(c, bodies, p, s);

  // Rastro corto tras cada planeta: enseña sentido y velocidad aun con el tiempo parado.
  bodies.forEach((b, i) => {
    if (!b.a) return;
    c.lineCap = 'round';
    for (let k = 0; k < 10; k++) {
      const q0 = g.eph.exact((g.tick - k * 9) * DT), q1 = g.eph.exact((g.tick - (k + 1) * 9) * DT);
      c.strokeStyle = alpha(b.color ?? (b.kind === 'hole' ? MINT : SUN), 0.6 * (1 - k / 10)); c.lineWidth = Math.max(2 / s, b.r * 0.28);
      c.beginPath(); c.moveTo(q0[i * 2], q0[i * 2 + 1]); c.lineTo(q1[i * 2], q1[i * 2 + 1]); c.stroke();
    }
  });

  const ended = g.mode === 'result';
  const won = ended && g.flight?.outcome === 'hit';

  // Estela y punto de máxima cercanía del intento anterior.
  if (g.last && !won) {
    const l = g.last;
    c.strokeStyle = alpha(INK, ended ? 0.75 : 0.38); c.lineWidth = 2 / s; c.lineJoin = 'round';
    path(c, l.trail); c.stroke();
    if (l.outcome !== 'bounce') {
      const tb = bodies.find((b) => b.kind === 'target')!;
      c.setLineDash([5 / s, 5 / s]); c.lineWidth = 1.5 / s;
      c.strokeStyle = alpha(RED, ended ? 1 : 0.6);
      circle(c, l.target[0], l.target[1], tb.r); c.stroke();
      c.beginPath(); c.moveTo(...l.comet); c.lineTo(...l.target); c.stroke();
      c.setLineDash([]);
      c.fillStyle = INK; circle(c, ...l.comet, 3.5 / s); c.fill();
    }
  }

  const pred = g.prediction();
  if (pred) {
    const n = pred.points.length / 2;
    const good = pred.outcome === 'hit';
    for (let i = 3; i < n; i += 3) {
      c.fillStyle = alpha(good ? RED : INK, good ? 1 : 1 - 0.65 * (i / n));
      circle(c, pred.points[i * 2], pred.points[i * 2 + 1], 2.2 / s); c.fill();
    }
    for (const gh of pred.ghosts) {
      const b = bodies[gh.body];
      c.fillStyle = alpha(b.color ?? INK, 0.25); circle(c, gh.x, gh.y, b.r); c.fill();
      c.setLineDash([4 / s, 4 / s]); c.strokeStyle = b.color ?? INK; c.lineWidth = 1.5 / s; c.stroke(); c.setLineDash([]);
    }
  }

  bodies.forEach((b, i) => {
    const x = p[i * 2], y = p[i * 2 + 1];
    if (b.kind === 'target') {
      if (won) return;
      c.strokeStyle = alpha(RED, 1 - beat); c.lineWidth = 2 / s;
      circle(c, x, y, b.r + 5 + beat * 18); c.stroke();
      if (g.level.shield) {
        c.strokeStyle = '#c9f2ee'; c.lineWidth = 3 / s;
        for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(x, y, b.r + 6, (k * TAU) / 6 + 0.12, ((k + 1) * TAU) / 6 - 0.12); c.stroke(); }
      }
    }
    if (b.kind === 'hole') drawHole(c, b, x, y, s, calm.matches ? 0 : now * -1.1); else drawBody(c, b, x, y, s);
  });

  const f = g.flight;
  if (f && g.mode === 'fly') {
    c.strokeStyle = alpha('#c9f2ee', 0.8); c.lineWidth = 2 / s; path(c, [...g.trail, f.c.x, f.c.y]); c.stroke();
    drawComet(c, f.c.x, f.c.y, Math.atan2(-f.c.vy, -f.c.vx), 20 + f.speed * 0.35);
  } else if (!ended) {
    if (g.last) drawArrow(c, start.x, start.y, g.last.shot.angle, 30 + g.power(g.last.shot) * 90, alpha(INK, 0.35), s);
    drawComet(c, start.x, start.y, Math.atan2(start.y, start.x), 34);
    if (g.mode === 'aim') drawArrow(c, start.x, start.y, g.shot.angle, 30 + g.power() * 90, INK, s);
  }

  if (ended && f) {
    if (won) { c.strokeStyle = alpha('#c9f2ee', 0.8); c.lineWidth = 2 / s; path(c, g.trail); c.stroke(); }
    const k = calm.matches ? 0.6 : Math.min(1, g.since / (won ? 1.6 : 0.6));
    if (f.struck >= 0 || f.hitBelt) {
      const big = won ? 1 : 0.35;
      c.strokeStyle = alpha(SUN, 1 - k); c.lineWidth = 10 * big * (1 - k) + 1; circle(c, f.c.x, f.c.y, 12 + 130 * big * k); c.stroke();
      const e = 1 - (1 - k) ** 3;
      for (let i = 0; i < 34; i++) {
        const a = noise(i + 40) * TAU, d = (25 + noise(i + 80) * 120) * big * e;
        c.fillStyle = alpha([RED, SUN, INK][i % 3], won ? 1 - 0.75 * k : 1 - k);
        circle(c, f.c.x + Math.cos(a) * d, f.c.y + Math.sin(a) * d, (2 + noise(i) * 6) * (won ? 1 : 0.6)); c.fill();
      }
    }
  }
}

