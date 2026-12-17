"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/festive";
import SnowflakeImg from "@/assets/seasonal/christmas/snowflake.webp";
import SantaImg from "@/assets/seasonal/christmas/santa-sleigh.webp";
import { useFestive } from "./useFestive";

/**
 * Site-wide festive sky (season only, mounted once in the root layout):
 * - snowflakes (from the real snowflake artwork) falling over the whole page
 * - Santa's sleigh riding right → left along the bottom of the screen every so often,
 *   dropping glowing golden stars that fade away after 3 seconds
 *
 * One fixed <canvas> for snow + stars (no DOM per particle); Santa is a single <img>
 * moved with transform. Pauses in hidden tabs; disabled for reduced motion.
 */
export default function FestiveSky() {
  const festive = useFestive();
  if (!festive) return null;
  return <Sky />;
}

// --- tuning -----------------------------------------------------------------
const SANTA_ASPECT = SantaImg.height / SantaImg.width;
const SANTA_FIRST_DELAY = 5; // s after load
const SANTA_GAP_MIN = 22; // s between rides
const SANTA_GAP_MAX = 38;
const STAR_LIFE = 3; // s, stars are dismissed after this
const STAR_EVERY = 0.085; // s between dropped stars
const SNOW_SPRITE = 64; // px, pre-rendered flake sprite size

interface Flake {
  x: number;
  y: number;
  size: number;
  speed: number;
  drift: number;
  phase: number;
  rot: number;
  spin: number;
  alpha: number;
}

interface Star {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  age: number;
  twinkle: number;
}

/** White flake with an icy tint and a soft blue-grey halo so it reads on light AND dark sections. */
function makeSnowSprite(img: HTMLImageElement): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = c.height = SNOW_SPRITE;
  const g = c.getContext("2d")!;
  const pad = 6;
  g.shadowColor = "rgba(51, 85, 130, 0.55)";
  g.shadowBlur = 4;
  g.drawImage(img, pad, pad, SNOW_SPRITE - pad * 2, SNOW_SPRITE - pad * 2);
  g.shadowBlur = 0;
  g.globalCompositeOperation = "source-atop";
  g.fillStyle = "rgba(196, 220, 245, 0.45)";
  g.fillRect(0, 0, SNOW_SPRITE, SNOW_SPRITE);
  return c;
}

/** Golden five-point star with a warm glow, rendered once. */
function makeStarSprite(): HTMLCanvasElement {
  const size = 48;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  const cx = size / 2;
  const glow = g.createRadialGradient(cx, cx, 0, cx, cx, cx);
  glow.addColorStop(0, "rgba(255, 236, 150, 0.95)");
  glow.addColorStop(0.25, "rgba(251, 191, 36, 0.55)");
  glow.addColorStop(1, "rgba(251, 191, 36, 0)");
  g.fillStyle = glow;
  g.fillRect(0, 0, size, size);

  const outer = size * 0.3;
  const inner = outer * 0.45;
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    g.lineTo(cx + Math.cos(a) * r, cx + Math.sin(a) * r);
  }
  g.closePath();
  const fill = g.createLinearGradient(cx - outer, cx - outer, cx + outer, cx + outer);
  fill.addColorStop(0, "#fff7d6");
  fill.addColorStop(0.5, "#fcd34d");
  fill.addColorStop(1, "#f59e0b");
  g.fillStyle = fill;
  g.fill();
  return c;
}

function Sky() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const santaRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const santa = santaRef.current;
    if (!canvas || !santa || prefersReducedMotion()) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let width = 0;
    let height = 0;
    let mobile = false;

    let snowSprite: HTMLCanvasElement | null = null;
    const starSprite = makeStarSprite();
    const flakes: Flake[] = [];
    const stars: Star[] = [];

    // Santa ride state (time in seconds of *visible* animation, so hidden tabs don't skip rides)
    let clock = 0;
    // ?santa=1 launches the first ride almost immediately (QA)
    const santaNow = new URLSearchParams(window.location.search).get("santa") === "1";
    let nextRideAt = santaNow ? 0.5 : SANTA_FIRST_DELAY;
    let riding = false;
    let rideStart = 0;
    let rideDuration = 0;
    let santaW = 0;
    let starTimer = 0;

    const makeFlake = (randomY: boolean): Flake => {
      const size = mobile ? 7 + Math.random() * 11 : 8 + Math.random() * 16;
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -size,
        size,
        speed: 20 + size * 2.2 + Math.random() * 15, // bigger flakes fall a bit faster
        drift: 10 + Math.random() * 25,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 0.8,
        alpha: 0.55 + Math.random() * 0.4,
      };
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      mobile = width < 640;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = mobile ? 22 : 42;
      while (flakes.length < target) flakes.push(makeFlake(true));
      flakes.length = target;
      santaW = mobile ? 150 : 230;
      santa.style.width = `${santaW}px`;
    };

    const santaPos = (t: number) => {
      // t: 0 → 1 across the ride; enters from the right edge, exits past the left edge
      const santaH = santaW * SANTA_ASPECT;
      const x = width - t * (width + santaW);
      const base = height - santaH - (mobile ? 84 : 88); // clears the floating "Join our Team" button
      const wave = Math.sin(t * Math.PI * 3) * (mobile ? 8 : 14);
      const tilt = Math.cos(t * Math.PI * 3) * -3; // nose dips with the wave
      return { x, y: base + wave, tilt, santaH };
    };

    const startRide = () => {
      riding = true;
      rideStart = clock;
      const speed = mobile ? 130 : 190; // px per second
      rideDuration = (width + santaW) / speed;
      santa.style.visibility = "visible";
    };

    const endRide = () => {
      riding = false;
      santa.style.visibility = "hidden";
      nextRideAt = clock + SANTA_GAP_MIN + Math.random() * (SANTA_GAP_MAX - SANTA_GAP_MIN);
    };

    let raf = 0;
    let last = 0;

    const frame = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      clock += dt;

      ctx.clearRect(0, 0, width, height);

      // Snow
      if (snowSprite) {
        for (const f of flakes) {
          f.y += f.speed * dt;
          f.phase += dt * 0.7;
          f.rot += f.spin * dt;
          if (f.y - f.size > height) Object.assign(f, makeFlake(false));
          const x = f.x + Math.sin(f.phase) * f.drift;
          ctx.globalAlpha = f.alpha;
          ctx.setTransform(dpr, 0, 0, dpr, x * dpr, f.y * dpr);
          ctx.rotate(f.rot);
          ctx.drawImage(snowSprite, -f.size / 2, -f.size / 2, f.size, f.size);
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      // Santa
      if (!riding && clock >= nextRideAt && santa.complete) startRide();
      if (riding) {
        const t = (clock - rideStart) / rideDuration;
        if (t >= 1) {
          endRide();
        } else {
          const p = santaPos(t);
          santa.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) rotate(${p.tilt}deg)`;

          // Drop stars from the back of the sleigh while it is on screen
          starTimer += dt;
          while (starTimer >= STAR_EVERY) {
            starTimer -= STAR_EVERY;
            if (p.x < width && p.x + santaW > 0) {
              const fromRunners = Math.random() < 0.35;
              stars.push({
                x: p.x + santaW * (fromRunners ? 0.55 + Math.random() * 0.3 : 0.88 + Math.random() * 0.08),
                y: p.y + p.santaH * (fromRunners ? 0.88 : 0.45 + Math.random() * 0.2),
                vx: 10 + Math.random() * 25,
                vy: 12 + Math.random() * 28,
                size: (mobile ? 14 : 18) + Math.random() * 14,
                age: 0,
                twinkle: Math.random() * Math.PI * 2,
              });
            }
          }
        }
      }

      // Stars: fade in, twinkle, fade out, gone after STAR_LIFE seconds
      for (let i = stars.length - 1; i >= 0; i--) {
        const s = stars[i];
        s.age += dt;
        if (s.age >= STAR_LIFE) {
          stars.splice(i, 1);
          continue;
        }
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.twinkle += dt * 9;
        const fadeIn = Math.min(s.age / 0.15, 1);
        const fadeOut = Math.min((STAR_LIFE - s.age) / 0.9, 1);
        const sparkle = 0.75 + 0.25 * Math.sin(s.twinkle);
        ctx.globalAlpha = fadeIn * fadeOut * sparkle;
        const size = s.size * (0.85 + 0.15 * Math.sin(s.twinkle));
        ctx.drawImage(starSprite, s.x - size / 2, s.y - size / 2, size, size);
      }
      ctx.globalAlpha = 1;

      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (raf || document.hidden) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const onVisibility = () => (document.hidden ? stop() : start());

    const flakeImg = new Image();
    flakeImg.decoding = "async";
    flakeImg.onload = () => {
      snowSprite = makeSnowSprite(flakeImg);
    };
    flakeImg.src = SnowflakeImg.src;

    resize();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    start();

    return () => {
      stop();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="festive-sky pointer-events-none fixed inset-0 h-full w-full"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={santaRef}
        src={SantaImg.src}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        width={SantaImg.width}
        height={SantaImg.height}
        className="festive-santa pointer-events-none fixed left-0 top-0 h-auto select-none"
        style={{ visibility: "hidden", willChange: "transform" }}
      />
    </>
  );
}
