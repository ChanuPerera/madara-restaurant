"use client";

import { useEffect, useState } from "react";
import { getFestiveState, type FestiveState } from "@/lib/festive";

/**
 * Returns the festive state when the season is active, otherwise null.
 * Resolved after mount only (static export: the build has no idea of "today"),
 * so festive decorations never cause a hydration mismatch.
 */
export function useFestive(): FestiveState | null {
  const [state, setState] = useState<FestiveState | null>(null);

  useEffect(() => {
    const s = getFestiveState();
    if (s.active) setState(s);
  }, []);

  return state;
}
