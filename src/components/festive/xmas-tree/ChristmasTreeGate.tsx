"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useFestive } from "../useFestive";

// The section's UI code is only downloaded during the festive season, and only
// when the tree is switched ON in the CMS (xmas_tree/{season}.enabled).
const ChristmasTreeSection = dynamic(() => import("./ChristmasTreeSection"), { ssr: false });

export default function ChristmasTreeGate() {
  const festive = useFestive();
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (!festive) return;
    let alive = true;
    import("./treeFlag")
      .then((m) => m.initialTreeDoc())
      .then((d) => alive && setEnabled(d.enabled))
      .catch(() => alive && setEnabled(false));
    return () => {
      alive = false;
    };
  }, [festive]);

  return festive && enabled ? <ChristmasTreeSection /> : null;
}
