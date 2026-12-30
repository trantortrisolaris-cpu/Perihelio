// Zona de tiro más ancha (grados) y sus cambios de dirección, cada 2 s, en los mundos difíciles.
// Uso: npx vite-node scripts/windows.ts <parte> <de>
import { LEVELS } from '../src/levels';
import { Ephemeris, Flight, MAX_SPEED, MIN_SPEED } from '../src/sim/physics';
import { bends } from '../src/sim/solver';
const [part, of] = process.argv.slice(-2).map(Number);
LEVELS.filter((l) => ['Archipelago', 'Wormholes', 'Slingshot'].includes(l.world)).filter((_, i) => i % of === part).forEach((l) => {
  const eph = new Ephemeris(l), c = Math.atan2(-l.start.y, -l.start.x), row: string[] = [];
  for (let t = 0; t < 44; t += 2) {
    let best = 0, m = 0;
    for (let k = 0; k <= 8; k++) { let run = 0; for (let a = -160; a <= 160; a++) {
      const shot = { angle: c + (a / 2) * Math.PI / 180, speed: MIN_SPEED + k / 8 * (MAX_SPEED - MIN_SPEED) };
      if (new Flight(l, eph, t * 120, shot).run(1500) === 'hit') { run++; if (run / 2 > best) { best = run / 2; m = bends(l, eph, t * 120, shot); } } else run = 0; } }
    row.push(best.toFixed(1) + '/' + m);
  }
  console.log(l.id.padEnd(14), row.join(' '));
});
