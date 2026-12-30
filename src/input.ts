import type { Game } from './game';

const DEAD = 18; // px: por debajo, soltar cancela
const NEAR = 60; // px: potencia mínima; más cerca, un píxel movería demasiado el ángulo
const FULL = 190; // px: potencia máxima

/** Un solo puntero para dedo y ratón, más teclado. El arrastre es relativo: vale tocar donde sea. */
export function bindInput(canvas: HTMLCanvasElement, game: () => Game | null) {
  let id: number | null = null, x0 = 0, y0 = 0, armed = false;

  canvas.addEventListener('pointerdown', (e) => {
    const g = game();
    if (id !== null || !g || !e.isPrimary || e.button !== 0 || !g.beginAim()) return;
    id = e.pointerId; x0 = e.clientX; y0 = e.clientY; armed = false;
    canvas.setPointerCapture(id);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerId !== id) return;
    const dx = e.clientX - x0, dy = e.clientY - y0, d = Math.hypot(dx, dy);
    armed = d >= DEAD;
    if (armed) game()?.setAim(Math.atan2(dy, dx), (d - NEAR) / (FULL - NEAR));
  });
  const end = (fire: boolean) => (e: PointerEvent) => {
    if (e.pointerId !== id) return;
    id = null;
    const g = game();
    if (fire && armed) g?.launch(); else g?.cancelAim();
  };
  canvas.addEventListener('pointerup', end(true));
  canvas.addEventListener('pointercancel', end(false));

  window.addEventListener('keydown', (e) => {
    const g = game();
    if (!g || id !== null || e.ctrlKey || e.metaKey || e.altKey) return;
    const turn = { ArrowLeft: -1, ArrowRight: 1 }[e.key] ?? 0;
    const push = { ArrowUp: 1, ArrowDown: -1 }[e.key] ?? 0;
    if (turn || push) {
      if (g.mode !== 'aim' && !g.beginAim()) return;
      const k = e.shiftKey ? 0.2 : 1;
      g.setAim(g.shot.angle + (turn * k * Math.PI) / 180, g.power() + push * k * 0.02);
      e.preventDefault();
    } else if (e.key === 'Escape') g.cancelAim();
    else if ((e.key === ' ' || e.key === 'Enter') && g.mode === 'aim') {
      g.launch();
      e.preventDefault();
    }
  });
}
