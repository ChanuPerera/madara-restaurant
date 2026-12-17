"use client";

import dynamic from "next/dynamic";
import { useFestive } from "../useFestive";

// The section's UI code is only downloaded during the festive season.
const ChristmasTreeSection = dynamic(() => import("./ChristmasTreeSection"), { ssr: false });

export default function ChristmasTreeGate() {
  const festive = useFestive();
  return festive ? <ChristmasTreeSection /> : null;
}
