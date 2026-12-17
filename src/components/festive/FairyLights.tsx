"use client";

import { useFestive } from "./useFestive";

const BULB_COLORS = ["#ef4444", "#facc15", "#22c55e", "#3b82f6", "#f97316"];
const BULB_COUNT = 36; // extra bulbs are clipped on narrow screens

/**
 * A string of twinkling fairy lights that hangs under the navbar.
 * Pure CSS (opacity keyframes only), no JS animation loop.
 */
export default function FairyLights({ className = "" }: { className?: string }) {
  const festive = useFestive();
  if (!festive) return null;

  return (
    <div aria-hidden="true" className={`festive-lights pointer-events-none ${className}`}>
      {Array.from({ length: BULB_COUNT }, (_, i) => (
        <span key={i} className="festive-lights__segment">
          <span
            className="festive-lights__bulb"
            style={
              {
                "--bulb": BULB_COLORS[i % BULB_COLORS.length],
                animationDelay: `${(i * 0.37) % 2.4}s`,
              } as React.CSSProperties
            }
          />
        </span>
      ))}
    </div>
  );
}
