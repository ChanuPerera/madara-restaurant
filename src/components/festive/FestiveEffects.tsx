"use client";

import { useEffect } from "react";
import {
  festiveNow,
  fireworksRequested,
  getFestiveState,
  prefersReducedMotion,
} from "@/lib/festive";

const FESTIVE_ICON = "/icon-festive.svg";
const DAY_MS = 86_400_000;
/** Visitors arriving within this long after midnight still get the burst. */
const LATE_ARRIVAL_MS = 15 * 60_000;

/**
 * Site-wide festive switches, mounted once in the root layout:
 * - adds `festive` to <html> (enables the gold-foil heading shimmer in globals.css)
 * - swaps the favicon for the festive one
 * - plays a fireworks burst at New Year midnight (Sri Lanka time)
 */
export default function FestiveEffects() {
  useEffect(() => {
    const state = getFestiveState();
    if (!state.active) return;

    const html = document.documentElement;
    html.classList.add("festive");

    const icons = Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]'));
    const originalHrefs = icons.map((l) => l.getAttribute("href"));
    icons.forEach((l) => {
      l.href = FESTIVE_ICON;
      l.type = "image/svg+xml";
    });

    let timer: number | undefined;
    if (!prefersReducedMotion()) {
      const play = () =>
        import("./fireworks").then(({ launchFireworks }) => launchFireworks());
      const untilMidnight = state.newYear - festiveNow();

      if (fireworksRequested()) {
        timer = window.setTimeout(play, 600);
      } else if (untilMidnight > 0 && untilMidnight < DAY_MS) {
        timer = window.setTimeout(play, untilMidnight);
      } else if (untilMidnight <= 0 && -untilMidnight < LATE_ARRIVAL_MS) {
        timer = window.setTimeout(play, 800);
      }
    }

    return () => {
      window.clearTimeout(timer);
      html.classList.remove("festive");
      icons.forEach((l, i) => {
        const href = originalHrefs[i];
        if (href) l.setAttribute("href", href);
      });
    };
  }, []);

  return null;
}
