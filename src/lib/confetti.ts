/**
 * Confettis légers en canvas — zéro dépendance.
 * Déclenché quand l'élève obtient un bon score.
 */

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rot: number;
  vr: number;
  color: string;
  life: number;
};

const COLORS = ["#6366f1", "#0ea5e9", "#22c55e", "#f59e0b", "#ec4899", "#8b5cf6"];

export function launchConfetti(count = 120): void {
  if (typeof document === "undefined") return;

  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, {
    position: "fixed",
    inset: "0",
    width: "100%",
    height: "100%",
    pointerEvents: "none",
    zIndex: "9999",
  } as CSSStyleDeclaration);
  document.body.appendChild(canvas);

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    canvas.remove();
    return;
  }

  const dpr = window.devicePixelRatio || 1;
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  ctx.scale(dpr, dpr);

  const W = window.innerWidth;
  const H = window.innerHeight;

  const particles: Particle[] = Array.from({ length: count }, () => ({
    x: W / 2 + (Math.random() - 0.5) * W * 0.6,
    y: H * 0.35 + (Math.random() - 0.5) * 60,
    vx: (Math.random() - 0.5) * 11,
    vy: Math.random() * -13 - 4,
    w: 7 + Math.random() * 6,
    h: 5 + Math.random() * 5,
    rot: Math.random() * Math.PI * 2,
    vr: (Math.random() - 0.5) * 0.35,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    life: 1,
  }));

  let frame = 0;
  let stopped = false;

  function tick() {
    if (stopped) return;
    frame++;
    ctx!.clearRect(0, 0, W, H);

    let alive = 0;
    for (const p of particles) {
      p.vy += 0.32; // gravité
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.99;
      p.rot += p.vr;
      if (frame > 70) p.life -= 0.015;
      if (p.life <= 0 || p.y > H + 40) continue;
      alive++;

      ctx!.save();
      ctx!.globalAlpha = Math.max(p.life, 0);
      ctx!.translate(p.x, p.y);
      ctx!.rotate(p.rot);
      ctx!.fillStyle = p.color;
      ctx!.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx!.restore();
    }

    if (alive === 0 || frame > 260) {
      stopped = true;
      canvas.remove();
      return;
    }
    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}
