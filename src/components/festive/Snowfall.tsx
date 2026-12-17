"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/festive";
import { useFestive } from "./useFestive";

interface SnowfallProps {
  /** Flake colour as "r,g,b". Use a soft blue-grey on light backgrounds. */
  color?: string;
  className?: string;
}

interface Flake {
  x: number;
  y: number;
  r: number;
  speed: number;
  drift: number;
  phase: number;
  alpha: number;
}

/**
 * Lightweight snowfall: one <canvas>, ~20–40 flakes, no DOM per flake.
 * Pauses when scrolled out of view or the tab is hidden; disabled for reduced motion.
 */
export default function Snowfall(props: SnowfallProps) {
  const festive = useFestive();
  if (!festive) return null;
  return <SnowCanvas {...props} />;
}

function SnowCanvas({ color = "255,255,255", className = "" }: SnowfallProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || prefersReducedMotion()) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const count = window.innerWidth < 640 ? 20 : 40;
    let width = 0;
    let height = 0;
    let flakes: Flake[] = [];
    let raf = 0;
    let last = 0;
    let inView = true;

    const makeFlake = (randomY: boolean): Flake => ({
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -10,
      r: 1.2 + Math.random() * 2.6,
      speed: 18 + Math.random() * 32, // px per second
      drift: 8 + Math.random() * 18,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.45 + Math.random() * 0.5,
    });

    const resize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (flakes.length === 0) flakes = Array.from({ length: count }, () => makeFlake(true));
    };

    const frame = (t: number) => {
      const dt = last ? Math.min((t - last) / 1000, 0.05) : 0;
      last = t;
      ctx.clearRect(0, 0, width, height);
      for (const f of flakes) {
        f.y += f.speed * dt;
        f.phase += dt * 0.8;
        const x = f.x + Math.sin(f.phase) * f.drift;
        if (f.y - f.r > height) Object.assign(f, makeFlake(false));
        ctx.beginPath();
        ctx.fillStyle = `rgba(${color},${f.alpha})`;
        ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (raf || !inView || document.hidden) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    resize();

    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) start();
      else stop();
    });
    io.observe(canvas);

    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVisibility);

    start();
    return () => {
      stop();
      resizeObserver.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [color]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`absolute inset-0 w-full h-full pointer-events-none ${className}`}
    />
  );
}
