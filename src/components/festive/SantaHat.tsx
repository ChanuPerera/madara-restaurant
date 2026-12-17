"use client";

import { useFestive } from "./useFestive";

/** Small Santa hat that perches on the logo during the festive season. */
export default function SantaHat({ className = "" }: { className?: string }) {
  const festive = useFestive();
  if (!festive) return null;

  return (
    <svg
      viewBox="0 0 48 40"
      aria-hidden="true"
      className={`festive-hat pointer-events-none select-none ${className}`}
    >
      {/* Hat body */}
      <path
        d="M5 31C8 17 18 5 31 5c7 0 12 5 13 13-3-4-8-5-12-3-5 3-8 9-9 16z"
        fill="#dc2626"
      />
      {/* Shading on the fold */}
      <path d="M32 15c4-2 9-1 12 3-1-5-4-9-8-10-1 3-2 5-4 7z" fill="#991b1b" opacity="0.55" />
      {/* Fur trim */}
      <rect x="1.5" y="27" width="27" height="9.5" rx="4.75" fill="#ffffff" stroke="#e7e5e4" strokeWidth="1" />
      {/* Pom-pom */}
      <circle cx="43.5" cy="20" r="4.5" fill="#ffffff" stroke="#e7e5e4" strokeWidth="1" />
    </svg>
  );
}
