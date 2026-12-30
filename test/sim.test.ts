import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/levels';
import { DT, Ephemeris, Flight, gm, MAX_SPEED, type System } from '../src/sim/physics';
import { predict } from '../src/sim/predict';

const shots = [-0.6, -0.2, 0.1, 0.5].map((d) => ({ d, speed: 110 }));
const inward = (s: System) => Math.atan2(-s.start.y, -s.start.x);

describe('simulación', () => {
  it('el mismo tiro da siempre el mismo resultado, con caché o sin ella', () => {
    for (const l of LEVELS) for (const { d, speed } of shots) {
      const shot = { angle: inward(l) + d, speed };
      const warm = new Ephemeris(l);
      for (let i = 0; i < 3000; i += 7) warm.at(i);
      const a = new Flight(l, warm, 300, shot), b = new Flight(l, new Ephemeris(l), 300, shot);
      a.run(); b.run();
      expect([a.c, a.outcome, a.tick]).toEqual([b.c, b.outcome, b.tick]);
    }
  });

  it('la línea de predicción coincide punto por punto con el vuelo', () => {
    for (const l of LEVELS) for (const { d, speed } of shots) {
      const shot = { angle: inward(l) + d, speed }, eph = new Ephemeris(l);
      const p = predict(l, eph, 500, shot, 20, 'all');
      const f = new Flight(l, eph, 500, shot);
      for (let i = 2; i < p.points.length; i += 2) {
        for (let k = 0; k < 4 && !f.outcome; k++) f.step();
        expect([p.points[i], p.points[i + 1]]).toEqual([f.c.x, f.c.y]);
      }
      expect(p.outcome).toBe(f.outcome);
    }
  });

  it('la línea se corta a los segundos pedidos', () => {
    const l = LEVELS[0];
    const p = predict(l, new Ephemeris(l), 0, { angle: Math.PI, speed: 60 }, 1, 'none');
    expect(p.points.length / 2).toBe(31);
    expect(predict(l, new Ephemeris(l), 0, { angle: 0, speed: 60 }, 0, 'none').points.length).toBe(2);
  });

  it('conserva la energía alrededor de un cuerpo fijo', () => {
    const sys: System = { start: { x: -250, y: 0 }, bodies: [{ kind: 'sun', r: 30, a: 0, phase: 0 }] };
    const f = new Flight(sys, new Ephemeris(sys), 0, { angle: Math.PI / 2, speed: 60 });
    const energy = () => f.speed ** 2 / 2 - gm(sys.bodies[0]) / Math.hypot(f.c.x, f.c.y);
    const e0 = energy();
    let worst = 0;
    for (let i = 0; i < 2400 && !f.step(); i++) worst = Math.max(worst, Math.abs((energy() - e0) / e0));
    expect(f.steps).toBe(2400);
    expect(worst).toBeLessThan(0.01);
  });

  it('no atraviesa cuerpos ni a una velocidad absurda', () => {
    const sys: System = { start: { x: -390, y: 0 }, bodies: [{ kind: 'target', r: 13, a: 0, phase: 0 }] };
    for (const speed of [MAX_SPEED, 1000, 9000, 40000]) {
      const f = new Flight(sys, new Ephemeris(sys), 0, { angle: 0, speed });
      expect(f.run()).toBe('hit');
    }
    expect(40000 * DT).toBeGreaterThan(300); // un paso salta el planeta entero
  });

  it('los cinturones cortan el paso solo donde hay rocas', () => {
    const sys: System = { start: { x: -390, y: 0 }, bodies: [{ kind: 'target', r: 15, a: 0, phase: 0 }], belts: [{ a: 200, mid: 180, span: 40 }] };
    const eph = new Ephemeris(sys);
    const f = new Flight(sys, eph, 0, { angle: 0, speed: 100 });
    expect(f.run()).toBe('crash');
    expect(f.hitBelt).toBe(true);
    expect(Math.hypot(f.c.x, f.c.y)).toBeCloseTo(213, -1);
    expect(new Flight({ ...sys, belts: [{ a: 200, mid: 0, span: 40 }] }, eph, 0, { angle: 0, speed: 100 }).run()).toBe('hit');
  });

  it('el agujero de gusano conserva velocidad y rumbo, y se sale por el lado opuesto', () => {
    const sys: System = {
      start: { x: -390, y: 0 },
      bodies: [
        { kind: 'target', r: 15, a: 300, phase: 90 },
        { kind: 'hole', r: 24, a: 150, phase: 180, link: 2 },
        { kind: 'hole', r: 24, a: 200, phase: 270, link: 1 },
      ],
    };
    const f = new Flight(sys, new Ephemeris(sys), 0, { angle: 0, speed: 100 });
    let before = { ...f.c };
    while (!f.warps && !f.outcome) { before = { ...f.c }; f.step(); }
    expect(f.warps).toBe(1);
    expect(before.x).toBeLessThan(-170); // entraba por la izquierda de la primera boca
    expect(f.c.x).toBeGreaterThan(20); // y sale por la derecha de la segunda
    expect(f.c.y).toBeCloseTo(-200, -1);
    expect(Math.abs(f.speed - Math.hypot(before.vx, before.vy))).toBeLessThan(6);
    for (let i = 0; i < 60; i++) f.step();
    expect(f.warps).toBe(1); // no vuelve a caer nada más salir
  });

  it('un impacto lento rebota en el blindaje', () => {
    const base: System = { start: { x: -390, y: 0 }, bodies: [{ kind: 'target', r: 15, a: 0, phase: 0 }] };
    const go = (shield: number) => new Flight({ ...base, shield }, new Ephemeris(base), 0, { angle: 0, speed: 60 }).run();
    expect(go(0)).toBe('hit');
    expect(go(400)).toBe('bounce');
  });
});
