/**
 * One-shot fireworks burst on a temporary full-screen canvas.
 * Imported lazily (only when it is actually about to play), and removes itself when done.
 */

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

interface Rocket {
  x: number;
  y: number;
  vy: number;
  burstAt: number;
  color: string;
  launchAt: number;
}

const COLORS = ["#fbbf24", "#f97316", "#ef4444", "#22c55e", "#60a5fa", "#f472b6", "#ffffff"];

export function launchFireworks(durationMs = 4500): void {
  if (typeof document === "undefined" || document.querySelector("canvas[data-fireworks]")) return;

  const canvas = document.createElement("canvas");
  canvas.dataset.fireworks = "1";
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, {
    position: "fixed",
    inset: "0",
    width: "100vw",
    height: "100vh",
    pointerEvents: "none",
    zIndex: "70",
  });
  document.body.appendChild(canvas);

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    canvas.remove();
    return;
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const width = window.innerWidth;
  const height = window.innerHeight;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const rocketCount = width < 640 ? 5 : 8;
  const launchWindow = durationMs - 1800;
  const rockets: Rocket[] = Array.from({ length: rocketCount }, (_, i) => ({
    x: width * (0.15 + Math.random() * 0.7),
    y: height,
    vy: -(height * 0.9 + Math.random() * height * 0.3), // px/s
    burstAt: height * (0.15 + Math.random() * 0.3),
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    launchAt: (launchWindow / rocketCount) * i + Math.random() * 250,
  }));
  const particles: Particle[] = [];
  const perBurst = width < 640 ? 40 : 60;

  let startTime = 0;
  let last = 0;

  const burst = (x: number, y: number, color: string) => {
    for (let i = 0; i < perBurst; i++) {
      const angle = (Math.PI * 2 * i) / perBurst + Math.random() * 0.2;
      const speed = 90 + Math.random() * 150;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        color: Math.random() < 0.2 ? "#ffffff" : color,
      });
    }
  };

  const frame = (t: number) => {
    if (!startTime) startTime = t;
    const elapsed = t - startTime;
    const dt = last ? Math.min((t - last) / 1000, 0.05) : 0;
    last = t;

    ctx.clearRect(0, 0, width, height);

    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      if (elapsed < r.launchAt) continue;
      r.y += r.vy * dt;
      ctx.fillStyle = r.color;
      ctx.fillRect(r.x - 1.5, r.y, 3, 10);
      if (r.y <= r.burstAt) {
        burst(r.x, r.y, r.color);
        rockets.splice(i, 1);
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.vy += 160 * dt; // gravity
      p.vx *= 0.985;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt * 0.75;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - 1.5, p.y - 1.5, 3, 3);
    }
    ctx.globalAlpha = 1;

    if (rockets.length || particles.length) {
      requestAnimationFrame(frame);
    } else {
      canvas.remove();
    }
  };

  requestAnimationFrame(frame);
}
