"use client";

import { useEffect, useRef } from "react";

/**
 * Full-width winter night backdrop for the Christmas tree section:
 * starry sky, aurora, moon, snowy mountains, a pine forest, a glowing cabin
 * and a snowfield that melts into the page colour below.
 *
 * Pure CSS + inline SVG (no images, no blur filters). Only the aurora, the
 * stars and the cabin window animate, and only via transform/opacity.
 */

// Deterministic "random" so server and client render the same forest.
function seeded(n: number) {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

/** A row of pine silhouettes along a ridge, as one SVG path. */
function pineRow(count: number, baseY: number, minH: number, maxH: number, seed: number, width = 1440) {
  let d = "";
  for (let i = 0; i < count; i++) {
    const cx = (i + seeded(seed + i) * 0.8) * (width / count);
    const h = minH + seeded(seed + i * 3.1) * (maxH - minH);
    const w = h * (0.34 + seeded(seed + i * 7.7) * 0.1);
    const by = baseY + seeded(seed + i * 5.3) * 10;
    // three stacked triangles = a pine
    for (let k = 0; k < 3; k++) {
      const top = by - h + k * h * 0.26;
      const bot = by - h * 0.3 + k * h * 0.28;
      const half = (w / 2) * (0.55 + k * 0.25);
      d += `M${cx.toFixed(1)} ${top.toFixed(1)}L${(cx + half).toFixed(1)} ${bot.toFixed(1)}L${(cx - half).toFixed(1)} ${bot.toFixed(1)}Z`;
    }
    d += `M${(cx - w * 0.05).toFixed(1)} ${by.toFixed(1)}h${(w * 0.1).toFixed(1)}v-${(h * 0.06).toFixed(1)}h-${(w * 0.1).toFixed(1)}Z`;
  }
  return d;
}

const FAR_PINES = pineRow(46, 548, 38, 70, 11);
const NEAR_PINES = pineRow(22, 640, 80, 150, 97);

export default function WinterScene() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Sky */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#050c1f_0%,#0a1a3a_30%,#14315e_58%,#2a5486_76%,#5b7fac_88%)]" />

      {/* Aurora ribbons */}
      <div className="winter-aurora absolute -left-[10%] top-[6%] h-[38%] w-[75%] rounded-[50%] bg-[radial-gradient(60%_50%_at_50%_50%,rgba(52,211,153,0.28),rgba(45,212,191,0.12)_45%,transparent_70%)] rotate-[-8deg]" />
      <div className="winter-aurora winter-aurora--slow absolute right-[-15%] top-[2%] h-[34%] w-[70%] rounded-[50%] bg-[radial-gradient(60%_50%_at_50%_50%,rgba(139,92,246,0.22),rgba(56,189,248,0.12)_45%,transparent_70%)] rotate-[10deg]" />

      {/* Stars (two tiled layers, one twinkles) */}
      <div className="absolute inset-x-0 top-0 h-[70%] opacity-90 bg-[radial-gradient(1.2px_1.2px_at_20px_30px,#fff,transparent),radial-gradient(1px_1px_at_140px_80px,#fff,transparent),radial-gradient(1.5px_1.5px_at_230px_20px,#fff,transparent),radial-gradient(1px_1px_at_60px_150px,#dbeafe,transparent),radial-gradient(1.3px_1.3px_at_190px_190px,#fff,transparent),radial-gradient(1px_1px_at_280px_120px,#fef3c7,transparent)] bg-[length:300px_220px]" />
      <div className="winter-twinkle absolute inset-x-0 top-0 h-[60%] bg-[radial-gradient(1.6px_1.6px_at_90px_60px,#fff,transparent),radial-gradient(1.2px_1.2px_at_170px_140px,#e0f2fe,transparent),radial-gradient(2px_2px_at_40px_100px,#fff,transparent)] bg-[length:210px_170px]" />

      {/* Moon */}
      <div className="absolute hidden sm:block right-[8%] top-[9%] h-24 w-24 rounded-full bg-[radial-gradient(circle_at_38%_35%,#fffdf2,#f6ebc4_60%,#e9d9a3)] shadow-[0_0_60px_18px_rgba(255,236,179,0.28),0_0_140px_60px_rgba(160,190,255,0.12)]" />

      {/* snowy edge hanging down from the page above */}
      <svg className="absolute inset-x-0 top-0 h-10 sm:h-14 w-full" viewBox="0 0 1440 56" preserveAspectRatio="none">
        <path d="M0 0H1440V22C1320 40 1220 18 1100 30S880 50 760 34 540 16 420 32 180 46 0 26Z" fill="#FAF8F5" />
      </svg>
    </div>
  );
}

/**
 * Mountains, forest, cabin and snowfield. Rendered inside the tree stage and
 * stretched to the section's full width, so the tree always stands on the snow;
 * the snow then continues down to the end of the section.
 */
export function WinterLand() {
  const ref = useRef<HTMLDivElement>(null);

  // The stage sits in one grid column, so line the landscape up with the
  // whole section (edge to edge) instead of with the column.
  useEffect(() => {
    const el = ref.current;
    const host = el?.parentElement;
    const section = el?.closest("section");
    if (!el || !host || !section) return;
    const fit = () => {
      const s = section.getBoundingClientRect();
      const h = host.getBoundingClientRect();
      el.style.left = `${s.left - h.left}px`;
      el.style.width = `${s.width}px`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(section);
    ro.observe(host);
    window.addEventListener("resize", fit);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", fit);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute left-0 w-full bottom-0 h-[62%] lg:h-[82%]"
    >
        <svg
          className="absolute inset-x-0 bottom-0 w-full min-h-full aspect-[1440/520]"
          viewBox="0 280 1440 520"
          preserveAspectRatio="xMidYMax slice"
        >
          <defs>
            <linearGradient id="ws-mtn-far" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#5d7ea9" />
              <stop offset="1" stopColor="#2b4a74" />
            </linearGradient>
            <linearGradient id="ws-mtn-near" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#3a5d8a" />
              <stop offset="1" stopColor="#1a3357" />
            </linearGradient>
            <linearGradient id="ws-snow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#dfe9f6" />
              <stop offset="0.45" stopColor="#eef3fa" />
              <stop offset="1" stopColor="#FAF8F5" />
            </linearGradient>
            <linearGradient id="ws-snow-back" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#aac0dc" />
              <stop offset="1" stopColor="#d5e2f1" />
            </linearGradient>
            <radialGradient id="ws-window" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#ffd77a" stopOpacity="0.85" />
              <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* far mountains with snow caps */}
          <path
            d="M0 470 L120 380 L210 430 L330 300 L440 400 L560 330 L660 420 L780 280 L900 390 L1010 330 L1120 410 L1240 310 L1340 390 L1440 350 L1440 600 L0 600 Z"
            fill="url(#ws-mtn-far)"
          />
          <path
            d="M330 300 L372 337 L352 333 L338 350 L318 330 L300 333 Z M780 280 L828 324 L806 318 L790 338 L770 318 L748 322 Z M1240 310 L1282 346 L1262 342 L1248 358 L1230 340 L1210 344 Z M120 380 L150 404 L134 402 L122 414 L106 400 L94 403 Z"
            fill="#e8f0fa"
            opacity="0.9"
          />
          {/* near mountains */}
          <path
            d="M0 520 L150 450 L290 500 L430 430 L560 490 L720 420 L880 500 L1030 440 L1180 505 L1320 450 L1440 480 L1440 640 L0 640 Z"
            fill="url(#ws-mtn-near)"
          />
          {/* snowy back field + far pines */}
          <path d="M0 560 Q 360 520 720 552 T 1440 545 L1440 660 L0 660 Z" fill="url(#ws-snow-back)" />
          <path d={FAR_PINES} fill="#1d3a5f" opacity="0.85" />

          {/* cabin with a warm window */}
          <g transform="translate(1180 560)">
            <circle cx="22" cy="-14" r="46" fill="url(#ws-window)" className="winter-window" />
            <path d="M-8 0 L-8 -30 L52 -30 L52 0 Z" fill="#3b2a24" />
            <path d="M-16 -28 L22 -58 L60 -28 Z" fill="#2a1f1b" />
            <path d="M-18 -27 L22 -60 L62 -27 L56 -26 L22 -53 L-12 -26 Z" fill="#f1f6fd" />
            <rect x="12" y="-22" width="14" height="12" fill="#ffd77a" />
            <rect x="34" y="-50" width="7" height="14" fill="#2a1f1b" />
          </g>

          {/* near pines */}
          <path d={NEAR_PINES} fill="#0f2442" />

          {/* foreground snowfield melting into the page */}
          <path d="M0 640 Q 240 600 520 628 T 1000 622 T 1440 612 L1440 800 L0 800 Z" fill="url(#ws-snow)" />
          <path d="M0 650 Q 260 618 540 640 T 1060 636 T 1440 628" fill="none" stroke="#ffffff" strokeOpacity="0.7" strokeWidth="3" />
        </svg>

      {/* snow continues below the stage, fading into the page colour */}
      <div className="absolute inset-x-0 top-full h-[1400px] bg-[linear-gradient(180deg,#eef3fa_0%,#f3f5f8_160px,#FAF8F5_320px)]" />
    </div>
  );
}
