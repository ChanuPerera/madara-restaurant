"use client";

import React from "react";
import dynamic from "next/dynamic";
import { useTheme } from "@/context/ThemeContext";
import ModernThemeHome from "@/themes/modern/ModernThemeHome";

// Loaded only when the classic theme is selected, so its code is no longer shipped
// to every visitor of the (default) modern homepage.
const ClassicThemeHome = dynamic(() => import("@/themes/classic/ClassicThemeHome"));

/**
 * HomePage
 * Selects theme layout based on environment configuration:
 * 1. "modern-light" (New ultra-clean light theme with Catering3DCarousel) [Default]
 * 2. "classic-dark" (Preserved original dark theme)
 * Controlled strictly via NEXT_PUBLIC_THEME in .env and built.
 */
export default function HomePage() {
  const { theme } = useTheme();

  if (theme === "classic-dark") {
    return <ClassicThemeHome />;
  }

  return <ModernThemeHome />;
}
