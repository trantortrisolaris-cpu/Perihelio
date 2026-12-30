import { expect, it } from 'vitest';
import { LEVELS } from '../src/levels';
import { solve } from '../src/sim/solver';

/** Un archivo de prueba por grupo de niveles, para que Vitest los reparta en paralelo. */
export function check(part: number, of: number) {
  const ids = LEVELS.map((l) => l.id).filter((_, i) => i % of === part);
  it.each(ids)('%s: tiene solución, no es azar ni es trivial', (id) => {
    const i = LEVELS.findIndex((l) => l.id === id), l = LEVELS[i];
    const dense = l.world === 'Archipelago', worm = l.bodies.some((b) => b.kind === 'hole');
    const r = solve(l, { times: 12, every: 2.7, speeds: 7, goodWidth: dense ? 2 : 3 });
    expect(r.goodTimes).toBeGreaterThanOrEqual(dense ? 0.4 : l.shield || worm ? 0.5 : 0.75);
    expect(r.bestWidth).toBeGreaterThanOrEqual(dense ? 2 : 6);
    if (i === 0) return; // el primero enseña a apuntar: recto vale
    expect(r.naiveRate).toBeLessThan(0.05);
    expect(r.curved).toBeGreaterThan(0.85);
    // Los sistemas lentos arrancan cerca de un buen momento, para no hacer esperar.
    if (dense) expect(solve(l, { times: 5, every: 2, speeds: 9 }).bestWidth).toBeGreaterThanOrEqual(3);
    if (dense) expect(r.multi).toBeGreaterThan(0.35); // varios cambios de dirección
    if (worm) expect(r.warped).toBeGreaterThan(0.95);
    expect(r.directWidth).toBeLessThanOrEqual(4);
  }, 60000);
}
