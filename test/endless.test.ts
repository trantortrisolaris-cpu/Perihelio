import { describe, expect, it } from 'vitest';
import { dayKey, levelAt, lineAt, MAX_COMETS, newRun, onHit, onLaunch, POOL, seedOf, transform } from '../src/endless';
import { Ephemeris, Flight } from '../src/sim/physics';
import { solve } from '../src/sim/solver';

describe('modo infinito', () => {
  it('la misma semilla da la misma partida y otra semilla da otra', () => {
    const run = (seed: number) => Array.from({ length: 30 }, (_, i) => levelAt({ seed, stage: i + 1 }));
    expect(run(42)).toEqual(run(42));
    expect(run(42)).not.toEqual(run(43));
  });

  it('girar y reflejar un sistema no cambia el vuelo', () => {
    for (const item of POOL.filter((_, i) => i % 9 === 0)) for (const mirror of [false, true]) {
      const turn = 77, t = transform(item.sys, turn, mirror), base = Math.atan2(-item.sys.start.y, -item.sys.start.x) + 0.35;
      const a = new Flight(item.sys, new Ephemeris(item.sys), 600, { angle: base, speed: 95 });
      const b = new Flight(t, new Ephemeris(t), 600, { angle: (mirror ? -base : base) + (turn * Math.PI) / 180, speed: 95 });
      // Los vuelos largos amplifican el redondeo; con 3 s basta para comparar.
      a.run(360); b.run(360);
      expect(b.outcome).toBe(a.outcome);
      expect(b.steps).toBe(a.steps);
      expect(Math.hypot(b.c.x, b.c.y)).toBeCloseTo(Math.hypot(a.c.x, a.c.y), 3);
    }
  });

  it('no repite sistema en los primeros 12 y solo hay archipiélagos mientras quede línea', () => {
    for (let seed = 0; seed < 40; seed++) {
      const shapes = new Set<string>();
      for (let stage = 1; stage <= 12; stage++) {
        const l = levelAt({ seed, stage });
        shapes.add(l.bodies.map((b) => `${b.kind}${b.r}@${b.a}`).join() + l.belts?.map((b) => b.a));
        if (l.pace === 0.35) expect(l.line).toBeGreaterThanOrEqual(4);
      }
      expect(shapes.size).toBe(12);
    }
  });

  it('la línea se acorta cada tres sistemas hasta desaparecer', () => {
    expect([1, 3, 4, 7, 10, 22, 500].map(lineAt)).toEqual([8, 8, 6, 4, 2.5, 0, 0]);
  });

  it('cada lanzamiento gasta un cometa y acertar devuelve dos, o tres a la primera', () => {
    let r = onHit(onLaunch(newRun(1)));
    expect(r).toMatchObject({ comets: 5, stage: 2, tries: 0 });
    r = onHit(onLaunch(onLaunch(r)));
    expect(r.comets).toBe(MAX_COMETS);
    const third = onLaunch(onLaunch(onLaunch(newRun(1))));
    expect(third.comets).toBe(0); // último cometa: si falla, se acaba…
    expect(onHit(third).comets).toBe(2); // …y si acierta, sigue
  });

  it('el reto diario usa la fecha local', () => {
    expect(dayKey(new Date(2027, 0, 5, 23, 59))).toBe('2027-01-05');
    expect(seedOf('2027-01-05')).not.toBe(seedOf('2027-01-06'));
  });

  it('la reserva tiene variedad de todos los tipos', () => {
    for (const [kind, min] of Object.entries({ light: 8, dance: 8, giants: 8, worm: 8, binary: 8, sling: 8, islands: 5 })) {
      expect(POOL.filter((p) => p.kind === kind).length, kind).toBeGreaterThanOrEqual(min);
    }
  });

  // La reserva entera la valida scripts/pool.ts; aquí, una muestra ya transformada.
  it('los sistemas que salen tienen tiros cómodos y ninguno recto', () => {
    for (let stage = 1; stage <= 9; stage++) {
      const l = levelAt({ seed: 2027, stage }), dense = l.pace === 0.35;
      const r = solve(l, { times: 8, every: 3.1, speeds: 7, maxSeconds: 12, goodWidth: dense ? 2 : 3 });
      expect(r.directWidth, l.id).toBeLessThanOrEqual(5);
      expect(r.goodTimes, l.id).toBeGreaterThan(0.2);
    }
  }, 60000);
});
