"use client";

import { useEffect, useState } from "react";
import { festiveNow, getFestiveState, type FestiveState } from "@/lib/festive";
import { useLanguage } from "@/context/LanguageContext";
import { useFestive } from "./useFestive";

interface CountdownProps {
  variant?: "light" | "dark";
  className?: string;
}

const UNITS = [
  { key: "d", en: "Days", si: "දින" },
  { key: "h", en: "Hrs", si: "පැය" },
  { key: "m", en: "Min", si: "මිනි" },
  { key: "s", en: "Sec", si: "තත්" },
] as const;

/**
 * Countdown to Christmas Eve, then to New Year's Eve midnight.
 * On 24–25 Dec and 1–6 Jan it shows a greeting instead.
 */
export default function FestiveCountdown(props: CountdownProps) {
  const festive = useFestive();
  if (!festive) return null;
  return <CountdownInner {...props} />;
}

function CountdownInner({ variant = "light", className = "" }: CountdownProps) {
  const { language } = useLanguage();
  const si = language === "si";
  const [now, setNow] = useState(festiveNow);

  useEffect(() => {
    const id = window.setInterval(() => setNow(festiveNow()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const state: FestiveState = getFestiveState(now);
  const dark = variant === "dark";

  const shell = `inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-2 rounded-2xl px-4 py-2.5 border shadow-sm ${
    dark
      ? "bg-black/40 border-amber-400/25 text-white"
      : "bg-white/80 border-red-200/70 text-stone-900"
  } ${className}`;

  if (state.target === null) {
    const isChristmas = state.phase === "christmas";
    const greeting = isChristmas
      ? si
        ? "මඩර වෙතින් සුබ නත්තලක් වේවා!"
        : "Merry Christmas from Madara!"
      : si
        ? `සුබ නව වසරක් වේවා ${state.newYearLabel}!`
        : `Happy New Year ${state.newYearLabel}!`;
    return (
      <div className={shell} role="status">
        {/* Emoji kept outside the foil span: background-clip:text would paint it gold */}
        <span aria-hidden="true">{isChristmas ? "🎄" : "🎆"}</span>
        <span className="festive-foil font-serif font-black text-sm sm:text-base tracking-wide">
          {greeting}
        </span>
      </div>
    );
  }

  const remaining = Math.max(0, state.target - now);
  const totalSec = Math.floor(remaining / 1000);
  const values: Record<(typeof UNITS)[number]["key"], number> = {
    d: Math.floor(totalSec / 86400),
    h: Math.floor((totalSec % 86400) / 3600),
    m: Math.floor((totalSec % 3600) / 60),
    s: totalSec % 60,
  };

  const label =
    state.phase === "pre-christmas"
      ? si
        ? "🎄 නත්තල් පෙර දිනයට තව"
        : "🎄 Christmas Eve in"
      : si
        ? `🎆 නව වසර ${state.newYearLabel} ට තව`
        : `🎆 New Year ${state.newYearLabel} in`;

  return (
    <div
      className={shell}
      role="timer"
      aria-label={`${label} ${values.d} days ${values.h} hours ${values.m} minutes`}
    >
      <span
        className={`text-[11px] font-extrabold uppercase tracking-wider ${
          dark ? "text-amber-300" : "text-red-700"
        }`}
      >
        {label}
      </span>
      <span className="flex items-center gap-1.5" aria-hidden="true">
        {UNITS.map((u) => (
          <span
            key={u.key}
            className={`flex flex-col items-center min-w-[2.6rem] rounded-lg px-1.5 py-1 ${
              dark ? "bg-white/10" : "bg-stone-900 text-white"
            }`}
          >
            <span className="relative h-5 overflow-hidden text-base font-black tabular-nums leading-5">
              <span key={values[u.key]} className="festive-digit block">
                {String(values[u.key]).padStart(2, "0")}
              </span>
            </span>
            <span className="text-[9px] font-bold uppercase tracking-wider opacity-70">
              {si ? u.si : u.en}
            </span>
          </span>
        ))}
      </span>
    </div>
  );
}
