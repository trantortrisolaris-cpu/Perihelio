// Uso: npm run levels            todos los niveles, en paralelo
//      npm run levels -- vals-2   solo esos
import { spawn } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { LEVELS } from '../src/levels';
import { solve } from '../src/sim/solver';

const pct = (x: number) => (x * 100).toFixed(1) + '%';
const row = (id: string) => {
  const r = solve(LEVELS.find((l) => l.id === id)!);
  return {
    nivel: id, aciertos: pct(r.hitRate), instantes: pct(r.goodTimes), mediana: r.medianWidth + '°', max: r.bestWidth + '°',
    desviados: pct(r.curved), giros: pct(r.multi), gusano: pct(r.warped), 'zona recta': r.directWidth + '°', recto: pct(r.naiveRate), asistidos: pct(r.assisted), vmax: Math.round(r.maxImpact), vdirecto: Math.round(r.maxDirect),
    vuelo: r.flightSeconds.toFixed(1) + 's',
  };
};

const only = process.argv.slice(2).filter((a) => LEVELS.some((l) => l.id === a));
if (only.length) only.forEach((id) => console.log(JSON.stringify(row(id))));
else {
  // Un proceso por núcleo, cada uno con su parte de los niveles.
  const n = Math.max(1, availableParallelism());
  const parts = await Promise.all(Array.from({ length: n }, (_, k) => new Promise<string[]>((ok, fail) => {
    const ids = LEVELS.map((l) => l.id).filter((_, i) => i % n === k);
    if (!ids.length) { ok([]); return; }
    const p = spawn('npx', ['vite-node', 'scripts/report.ts', ...ids], { stdio: ['ignore', 'pipe', 'inherit'] });
    let out = '';
    p.stdout.on('data', (d) => (out += d));
    p.on('close', (code) => (code ? fail(new Error(ids.join())) : ok(out.trim().split('\n'))));
  })));
  console.table(LEVELS.map((_, i) => JSON.parse(parts[i % n][Math.floor(i / n)])));
}
