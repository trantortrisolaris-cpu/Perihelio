// Partitura del bucle. No se incluye en el juego: scripts/music.cjs la graba en src/assets/music.mp3.
import { hz, note, type Mix, type Note } from '../src/audio';

// Acordes abiertos en re: bajo y cuatro voces. Lentos, sin cierre, como una órbita.
const CHORDS = [
  [38, 57, 62, 64, 69], [34, 58, 62, 65, 72], [31, 55, 62, 67, 69], [33, 57, 60, 64, 71],
  [38, 57, 62, 66, 73], [35, 57, 62, 66, 69], [31, 55, 59, 66, 69], [33, 57, 62, 64, 67],
];
export const BAR = 7.2; // segundos por acorde
export const BARS = 16; // dos vueltas a los acordes, con melodías distintas
const STEPS = 16;

/** Azar repetible: la melodía varía de vuelta en vuelta pero no depende del reloj. */
const roll = (i: number) => { const v = Math.sin(i * 91.7 + 4.1) * 24634.63; return v - Math.floor(v); };

export function playBar(m: Mix, bar: number, at: number) {
  bar %= BARS;
  const chord = CHORDS[bar % CHORDS.length], n = (o: Note) => note(m, m.music, o);
  n({ from: hz(chord[0]), at, attack: 0.6, hold: BAR - 2, release: 2.4, vol: 0.2 });
  for (const p of chord.slice(1)) {
    for (const detune of [-6, 6]) n({ from: hz(p), at, attack: 2.2, hold: BAR - 3, release: 3.6, vol: 0.021, type: 'sawtooth', detune, wet: 0.35 });
  }
  // Campanillas: caen sobre notas del acorde, una octava arriba, con un eco.
  for (let i = 0; i < STEPS; i++) {
    const r = roll(bar * STEPS + i);
    if (r > (i % 4 === 0 ? 0.6 : 0.27)) continue;
    const p = chord[1 + Math.floor(roll(bar * 97 + i * 13) * 4)] + (roll(bar + i * 7) < 0.35 ? 24 : 12);
    const t = at + (i * BAR) / STEPS;
    for (const [k, v] of [[0, 1], [1, 0.4], [2, 0.16]]) n({ from: hz(p), at: t + k * (BAR / STEPS) * 1.5, release: 1.1, vol: 0.055 * v, type: 'triangle', wet: 0.5 });
  }
}
