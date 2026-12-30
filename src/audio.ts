// La música es un bucle grabado (src/assets/music.mp3, generado por scripts/music.cjs): sintetizarla
// en directo se entrecortaba en el móvil. Los efectos sí se sintetizan, porque son breves.
// Las funciones reciben el contexto para poder renderizarlas también fuera de línea.
import musicUrl from './assets/music.mp3?inline';
import loop from './assets/music.json';

type Ctx = BaseAudioContext;
export const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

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

  const hall = ctx.createBuffer(2, Math.round(rate * 1.4), rate);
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

export interface Note { type?: OscillatorType; from: number; to?: number; at: number; attack?: number; hold?: number; release: number; vol: number; detune?: number; wet?: number }

export function note(m: Mix, bus: GainNode, o: Note) {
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
  private track: AudioBufferSourceNode | null = null;
  private lastTick = 0;

  constructor() {
    try { Object.assign(this, JSON.parse(localStorage.getItem(KEY) ?? '{}')); } catch { /* valores por defecto */ }
    // Los navegadores solo dejan sonar tras un gesto; en segundo plano, silencio.
    for (const e of ['pointerup', 'keydown', 'click']) window.addEventListener(e, () => this.wake(), true);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) void this.live?.suspend(); else this.wake();
    });
  }

  private get live() { return this.mix?.ctx as AudioContext | undefined; }

  private wake() {
    if (!this.mix) {
      if (typeof AudioContext === 'undefined') return;
      this.mix = createMix(new AudioContext({ latencyHint: 'balanced' }));
      this.drone = new Drone(this.mix);
      this.mix.music.gain.value = 0;
      this.apply();
      void this.loadMusic(this.mix);
    }
    if (this.live!.state !== 'running' && !document.hidden) this.live!.resume().catch(() => {});
  }

  private apply() {
    if (!this.mix) return;
    const t = this.mix.ctx.currentTime;
    this.mix.music.gain.setTargetAtTime(this.music ? 0.28 : 0, t, this.music ? 0.8 : 0.1);
    this.mix.fx.gain.setTargetAtTime(this.effects ? 1 : 0, t, 0.02);
  }

  toggle(what: 'music' | 'effects') {
    this[what] = !this[what];
    try { localStorage.setItem(KEY, JSON.stringify({ music: this.music, effects: this.effects })); } catch { /* sin guardar */ }
    this.wake();
    this.apply();
  }

  /** Bucle sin costura: el archivo trae un margen repetido a cada lado y se gira dentro de él,
   *  así que da igual el silencio que añada el códec al principio. */
  private async loadMusic(m: Mix) {
    const bytes = Uint8Array.from(atob(musicUrl.slice(musicUrl.indexOf(',') + 1)), (c) => c.charCodeAt(0));
    try {
      const src = m.ctx.createBufferSource();
      src.buffer = await m.ctx.decodeAudioData(bytes.buffer);
      src.loop = true; src.loopStart = loop.start; src.loopEnd = loop.start + loop.length;
      src.connect(m.music);
      src.start(0, loop.start);
      this.track = src;
    } catch { /* sin música se juega igual */ }
  }

  /** Para las pruebas. */
  get playing() { return !!this.track && this.live?.state === 'running'; }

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
