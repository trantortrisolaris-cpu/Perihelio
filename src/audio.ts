// Música y efectos sintetizados: ni un solo archivo de audio.
// Las funciones reciben el contexto para poder renderizarlas también fuera de línea (scripts/audio.cjs).

type Ctx = BaseAudioContext;
const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

export interface Mix {
  ctx: Ctx;
  music: GainNode;
  /** Filtro de la música: se cierra mientras el tiempo está congelado. */
  tone: BiquadFilterNode;
  fx: GainNode;
  /** Envío a la reverberación. */
  space: GainNode;
  noise: AudioBuffer;
}

export function createMix(ctx: Ctx): Mix {
  const out = ctx.createDynamicsCompressor();
  out.threshold.value = -14; out.ratio.value = 5; out.connect(ctx.destination);
  const music = ctx.createGain(), fx = ctx.createGain(), space = ctx.createGain();
  const tone = ctx.createBiquadFilter();
  tone.type = 'lowpass'; tone.frequency.value = 5200; tone.Q.value = 0.4;
  music.connect(tone); tone.connect(out); fx.connect(out);

  const rate = ctx.sampleRate;
  const noise = ctx.createBuffer(1, rate * 2, rate);
  const n = noise.getChannelData(0);
  for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;

  const hall = ctx.createBuffer(2, rate * 3, rate);
  for (let ch = 0; ch < 2; ch++) {
    const d = hall.getChannelData(ch);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3.2;
  }
  const reverb = ctx.createConvolver();
  reverb.buffer = hall;
  space.gain.value = 0.5;
  space.connect(reverb); reverb.connect(out);
  return { ctx, music, tone, fx, space, noise };
}

interface Note { type?: OscillatorType; from: number; to?: number; at: number; attack?: number; hold?: number; release: number; vol: number; detune?: number; wet?: number }

function note(m: Mix, bus: GainNode, o: Note) {
  const { ctx } = m, osc = ctx.createOscillator(), g = ctx.createGain();
  const a = o.attack ?? 0.005, end = o.at + a + (o.hold ?? 0) + o.release;
  osc.type = o.type ?? 'sine';
  osc.detune.value = o.detune ?? 0;
  osc.frequency.setValueAtTime(o.from, o.at);
  if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, end);
  g.gain.setValueAtTime(0, o.at);
  g.gain.linearRampToValueAtTime(o.vol, o.at + a);
  g.gain.setValueAtTime(o.vol, o.at + a + (o.hold ?? 0));
  g.gain.exponentialRampToValueAtTime(0.0001, end);
  osc.connect(g); g.connect(bus);
  if (o.wet) { const w = ctx.createGain(); w.gain.value = o.wet; g.connect(w); w.connect(m.space); }
  osc.start(o.at); osc.stop(end + 0.05);
}

function hiss(m: Mix, at: number, secs: number, vol: number, f0: number, f1: number, q = 0.8, wet = 0.3) {
  const { ctx } = m, src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), w = ctx.createGain();
  src.buffer = m.noise; src.loop = true;
  f.type = 'bandpass'; f.Q.value = q;
  f.frequency.setValueAtTime(f0, at); f.frequency.exponentialRampToValueAtTime(f1, at + secs);
  g.gain.setValueAtTime(0, at);
  g.gain.linearRampToValueAtTime(vol, at + Math.min(0.03, secs / 4));
  g.gain.exponentialRampToValueAtTime(0.0001, at + secs);
  w.gain.value = wet;
  src.connect(f); f.connect(g); g.connect(m.fx); g.connect(w); w.connect(m.space);
  src.start(at); src.stop(at + secs + 0.05);
}

export type Effect = 'tap' | 'aim' | 'launch' | 'warp' | 'hit' | 'bounce' | 'crash' | 'lost' | 'star';

/** k: potencia del lanzamiento (0-1) o número de estrella. */
export function playEffect(m: Mix, e: Effect, at: number, k = 0) {
  const n = (o: Note) => note(m, m.fx, o);
  switch (e) {
    case 'tap': n({ from: 660, to: 880, at, release: 0.09, vol: 0.3 }); break;
    case 'aim': n({ from: 1250, to: 980, at, release: 0.035, vol: 0.2, type: 'triangle' }); break;
    case 'launch':
      hiss(m, at, 0.9, 0.4 + 0.25 * k, 300, 2600 + 1800 * k);
      n({ from: 90, to: 260 + 160 * k, at, release: 0.5, vol: 0.32, type: 'triangle', wet: 0.3 });
      break;
    case 'warp':
      n({ from: 1500, to: 60, at, release: 0.35, vol: 0.28, wet: 0.7 });
      n({ from: 70, to: 1700, at: at + 0.2, release: 0.55, vol: 0.2, wet: 0.8 });
      hiss(m, at, 0.8, 0.3, 4000, 250, 3, 0.8);
      break;
    case 'hit':
      n({ from: 130, to: 32, at, release: 1.1, vol: 0.8 });
      hiss(m, at, 1.5, 0.75, 2400, 90, 0.5, 0.6);
      [62, 69, 74, 78, 81].forEach((p, i) => n({ from: hz(p), at: at + 0.25 + i * 0.09, release: 1.6, vol: 0.13, type: 'triangle', wet: 0.7 }));
      break;
    case 'bounce':
      [523, 1387, 2210].forEach((f, i) => n({ from: f, at, release: 0.9 - i * 0.2, vol: 0.18 / (i + 1), wet: 0.5 }));
      break;
    case 'crash':
      n({ from: 110, to: 38, at, release: 0.45, vol: 0.55 });
      hiss(m, at, 0.5, 0.5, 1500, 160, 0.6);
      break;
    case 'lost':
      [69, 65, 62].forEach((p, i) => n({ from: hz(p), at: at + i * 0.16, release: 0.7, vol: 0.12, type: 'triangle', wet: 0.8 }));
      break;
    case 'star': n({ from: hz([74, 78, 81][k] ?? 74) * 2, at, release: 0.8, vol: 0.24, wet: 0.6 }); break;
  }
}

// Acordes abiertos en re: bajo y cuatro voces. Lentos, sin cierre, como una órbita.
const CHORDS = [
  [38, 57, 62, 64, 69], [34, 58, 62, 65, 72], [31, 55, 62, 67, 69], [33, 57, 60, 64, 71],
  [38, 57, 62, 66, 73], [35, 57, 62, 66, 69], [31, 55, 59, 66, 69], [33, 57, 62, 64, 67],
];
export const BAR = 7.2; // segundos por acorde
const STEPS = 16;

/** Azar repetible: la melodía varía de vuelta en vuelta pero no depende del reloj. */
const roll = (i: number) => { const v = Math.sin(i * 91.7 + 4.1) * 24634.63; return v - Math.floor(v); };

export function playBar(m: Mix, bar: number, at: number) {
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

/** Zumbido del vuelo: sube de tono con la velocidad. */
class Drone {
  private osc: OscillatorNode;
  private g: GainNode;
  constructor(private m: Mix) {
    this.osc = m.ctx.createOscillator(); this.g = m.ctx.createGain();
    const f = m.ctx.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = 700;
    this.osc.type = 'triangle'; this.g.gain.value = 0;
    this.osc.connect(f); f.connect(this.g); this.g.connect(m.fx);
    this.osc.start();
  }
  set(speed: number) {
    const t = this.m.ctx.currentTime;
    this.osc.frequency.setTargetAtTime(60 + speed * 0.9, t, 0.05);
    this.g.gain.setTargetAtTime(speed ? 0.06 + Math.min(0.1, speed / 3000) : 0, t, speed ? 0.1 : 0.04);
  }
}

const KEY = 'perihelio.sound';

export class Sound {
  music = true;
  effects = true;
  private mix: Mix | null = null;
  private drone: Drone | null = null;
  private bar = 0;
  private next = 0;
  private lastTick = 0;

  constructor() {
    try { Object.assign(this, JSON.parse(localStorage.getItem(KEY) ?? '{}')); } catch { /* valores por defecto */ }
    // Los navegadores solo dejan sonar tras un gesto; en segundo plano, silencio.
    for (const e of ['pointerup', 'keydown', 'click']) window.addEventListener(e, () => this.wake(), true);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) void this.live?.suspend(); else this.wake();
    });
    setInterval(() => this.schedule(), 400);
  }

  private get live() { return this.mix?.ctx as AudioContext | undefined; }

  private wake() {
    if (!this.mix) {
      if (typeof AudioContext === 'undefined') return;
      this.mix = createMix(new AudioContext());
      this.drone = new Drone(this.mix);
      this.mix.music.gain.value = 0;
      this.apply();
    }
    if (this.live!.state !== 'running' && !document.hidden) this.live!.resume().catch(() => {});
  }

  private apply() {
    if (!this.mix) return;
    const t = this.mix.ctx.currentTime;
    this.mix.music.gain.setTargetAtTime(this.music ? 0.5 : 0, t, this.music ? 0.8 : 0.1);
    this.mix.fx.gain.setTargetAtTime(this.effects ? 1 : 0, t, 0.02);
  }

  toggle(what: 'music' | 'effects') {
    this[what] = !this[what];
    try { localStorage.setItem(KEY, JSON.stringify({ music: this.music, effects: this.effects })); } catch { /* sin guardar */ }
    this.wake();
    this.apply();
  }

  private schedule() {
    const c = this.live;
    if (!this.mix || !c || c.state !== 'running' || !this.music) return;
    if (this.next < c.currentTime) this.next = c.currentTime + 0.1;
    if (this.next < c.currentTime + 1) { playBar(this.mix, this.bar++, this.next); this.next += BAR; }
  }

  play(e: Effect, k = 0, delay = 0) {
    if (!this.mix || !this.effects || this.live!.state !== 'running') return;
    const t = this.mix.ctx.currentTime;
    if (e === 'aim') { if (t - this.lastTick < 0.045) return; this.lastTick = t; }
    playEffect(this.mix, e, t + 0.005 + delay, k);
  }

  flight(speed: number) { this.drone?.set(speed); }

  /** Tiempo congelado: la música suena como bajo el agua. */
  frozen(on: boolean) {
    this.mix?.tone.frequency.setTargetAtTime(on ? 420 : 5200, this.mix.ctx.currentTime, on ? 0.12 : 0.4);
  }
}
