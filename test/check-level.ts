import { expect, it } from 'vitest';
import { LEVELS } from '../src/levels';
import { solve } from '../src/sim/solver';

/** Un archivo de prueba por grupo de niveles, para que Vitest los reparta en paralelo. */
export function check(part: number, of: number) {
  const ids = LEVELS.map((l) => l.id).filter((_, i) => i % of === part);
  it.each(ids)('%s: tiene solución, no es azar ni es trivial', (id) => {
    const i = LEVELS.findIndex((l) => l.id === id), l = LEVELS[i];
    const r = solve(l, { times: 12, every: 2.7, speeds: 7 });
    expect(r.goodTimes).toBeGreaterThanOrEqual(l.shield ? 0.3 : 0.75);
    expect(r.bestWidth).toBeGreaterThanOrEqual(6);
    if (i === 0) return; // el primero enseña a apuntar: recto vale
    expect(r.naiveRate).toBeLessThan(0.05);
    expect(r.curved).toBeGreaterThan(0.85);
    expect(r.directWidth).toBeLessThanOrEqual(4);
  }, 60000);
}
