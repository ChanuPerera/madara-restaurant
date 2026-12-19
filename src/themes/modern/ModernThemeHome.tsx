"use client";

import React from "react";
import ModernNavbar from "@/components/modern/ModernNavbar";
import ModernHero from "@/components/modern/ModernHero";
import Catering3DCarousel from "@/components/Catering3DCarousel";
import ModernCateringGrid from "@/components/modern/ModernCateringGrid";
import ModernMenuSection from "@/components/modern/ModernMenuSection";
import ModernFooter from "@/components/modern/ModernFooter";
import HomeExploreSection from "@/components/modern/HomeExploreSection";
import MobileActionDock from "@/components/MobileActionDock";
import ChristmasTreeSection from "@/components/festive/xmas-tree/ChristmasTreeGate";

/**
 * ModernThemeHome
 * The clean, light gourmet theme for Madara Restaurant.
 */
export default function ModernThemeHome() {
  return (
    <main className="min-h-screen bg-[#FAF8F5] text-stone-900 relative w-full max-w-full overflow-x-hidden pb-16 md:pb-0">
      {/* Sleek Floating Capsule Navigation */}
      <ModernNavbar />

      {/* Modern Minimal Hero Section */}
      <ModernHero />

      {/* Festive season only: decorate the 3D Christmas tree, get a Christmas Eve promo code */}
      <ChristmasTreeSection />

      {/* Showstopper: Interactive 3D Food Carousel */}
      <section id="signatures" className="scroll-mt-20">
        <Catering3DCarousel forceTheme="light" />
      </section>

      {/* 4 Core Catering Pillars (Weddings, Dane, Celebrations, Corporate) */}
      <ModernCateringGrid />

      {/* Culinary Highlights & Menu Explorer */}
      <ModernMenuSection />

      {/* Location copy + links to every dish & catering hub page (SEO internal linking) */}
      <HomeExploreSection />

      {/* Clean Minimal Footer */}
      <ModernFooter />

      {/* Mobile Sticky Action Dock */}
      <MobileActionDock />
    </main>
  );
}
