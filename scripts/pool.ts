// Construye la reserva del modo infinito a partir de candidatos de scripts/search.ts.
// Vuelve a medir cada uno en otros instantes y descarta los que no cumplan.
// Uso: npx vite-node scripts/pool.ts <parte> <de> <archivos...>   (cada archivo se llama <receta>.<lo que sea>)
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import type { System } from '../src/sim/physics';
import { solve } from '../src/sim/solver';

const args = process.argv.slice(process.argv.findIndex((a) => /^\d+$/.test(a)));
const part = Number(args[0]), of = Number(args[1]);
const STEP = 3;
const items = args.slice(2).flatMap((f) => readFileSync(f, 'utf8').split('\n').filter(Boolean)
  .map((l) => ({ kind: basename(f).split('.')[0], sys: JSON.parse(l).sys as System })));
let bad = 0;
items.forEach(({ kind, sys }, i) => {
  if (i % of !== part) return;
  const dense = kind === 'islands';
  const r = solve(sys, { times: 20, every: STEP, speeds: 7, stepDeg: 1, maxSeconds: 12 });
  const at = r.widths.flatMap((w, k) => (w >= (dense ? 3 : 5) ? [Math.max(0, k * STEP - 2)] : []));
  const ok = r.directWidth <= 4 && r.curved > 0.85 && at.length >= (dense ? 2 : 4)
    && (!dense || r.multi > 0.35) && ((kind !== 'worm' && kind !== 'rift') || r.warped > 0.95);
  if (ok) console.log(JSON.stringify({ kind, at, sys })); else bad++;
});
console.error(`parte ${part}: ${bad} descartados`);
