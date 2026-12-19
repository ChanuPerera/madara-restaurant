"use client";

import React, { useState } from "react";
import Link from "next/link";
import ModernNavbar from "@/components/modern/ModernNavbar";
import ModernFooter from "@/components/modern/ModernFooter";
import CateringMenuBook from "@/components/modern/CateringMenuBook";
import OrLogo from "@/assets/orlogo-01.png";
import { RESTAURANT_INFO, CATERING_PACKAGES, CATERING_CATEGORIES } from "@/data/restaurantData";
import { useLanguage } from "@/context/LanguageContext";
import { CATERING_EVENT_PAGES, cateringEventPath } from "@/data/seoPages";
import { 
  BookOpen,
  Sparkles, 
  Flame, 
  MessageCircle, 
  Phone, 
  ArrowLeft,
  Users,
  ShieldCheck,
  Clock,
  GlassWater,
  IceCream,
  UtensilsCrossed,
  CheckCircle2,
  ArrowRight,
  ChevronRight,
  Utensils
} from "lucide-react";
import { useCateringEnhancements, CateringEnhancementItem } from "@/services/cateringService";

export default function ModernCateringView() {
  const { language } = useLanguage();
  const { enhancements } = useCateringEnhancements();
  const [selectedPackageCategory, setSelectedPackageCategory] = useState<string>("all");

  const filteredPackages =
    selectedPackageCategory === "all"
      ? CATERING_PACKAGES
      : CATERING_PACKAGES.filter((p) => p.categoryId === selectedPackageCategory);

  const generateGeneralCateringWhatsAppUrl = () => {
    const text =
      language === "si"
        ? "ආයුබෝවන් Madara Restaurant! මට මෙනු පොත බලා ඉදිරි උත්සවයක් සඳහා කේටරින් සේවාව පිළිබඳව සම්බන්ධ වීමට අවශ්‍යයි."
        : "Hi Madara Restaurant! I was reviewing your catering menu book and would like to contact you regarding event catering.";
    return `https://wa.me/${RESTAURANT_INFO.whatsappNumber}?text=${encodeURIComponent(text)}`;
  };

  const getEnhancementIcon = (category: string, iconName?: string) => {
    if (iconName) {
      switch (iconName) {
        case "UtensilsCrossed": return UtensilsCrossed;
        case "GlassWater": return GlassWater;
        case "IceCream": return IceCream;
        case "Flame": return Flame;
        default: break;
      }
    }
    switch (category) {
      case "buffet": return UtensilsCrossed;
      case "drinks": return GlassWater;
      case "desserts": return IceCream;
      case "live_stations": return Flame;
      default: return Sparkles;
    }
  };

  const renderItemContent = (
    item: string | { name: string; priceDisplay?: string; options?: string[] },
    idx: number
  ) => {
    if (typeof item === "string") {
      const colonIdx = item.indexOf(":");
      if (colonIdx > 0 && colonIdx < item.length - 2) {
        const title = item.substring(0, colonIdx).trim();
        const choices = item.substring(colonIdx + 1).split(",").map((s) => s.trim());
        return (
          <div key={idx} className="bg-amber-50/60 p-3 rounded-2xl border border-amber-100 space-y-1">
            <span className="text-xs font-bold text-stone-900 block">{title}</span>
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {choices.map((choice, cIdx) => (
                <span
                  key={cIdx}
                  className="text-[10.5px] text-stone-700 bg-white/90 px-2 py-0.5 rounded-md border border-amber-200/60 font-medium"
                >
                  {choice}
                </span>
              ))}
            </div>
          </div>
        );
      }

      return (
        <li key={idx} className="flex items-start gap-2 text-xs text-stone-700 font-medium">
          <CheckCircle2 className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
          <span>{item}</span>
        </li>
      );
    }

    return (
      <div key={idx} className="bg-amber-50/60 p-3 rounded-2xl border border-amber-100 space-y-1">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-stone-900">{item.name}</span>
          {item.priceDisplay && (
            <span className="text-xs font-extrabold text-amber-900 bg-white px-2.5 py-0.5 rounded-full border border-amber-200">
              {item.priceDisplay}
            </span>
          )}
        </div>
        {item.options && item.options.length > 0 && (
          <p className="text-[10.5px] text-stone-600">
            <span className="font-semibold text-stone-700">Choices:</span> {item.options.join(" | ")}
          </p>
        )}
      </div>
    );
  };

  return (
    <main className="min-h-screen bg-[#FAF8F5] text-stone-900 relative w-full max-w-full overflow-x-hidden">
      {/* Sleek Floating Capsule Navigation */}
      <ModernNavbar />

      {/* Breadcrumb & Hotline Sub-Bar */}
      <div className="pt-24 sm:pt-28 pb-4 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-xs text-stone-500">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-medium text-stone-600 hover:text-amber-600 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{language === "si" ? "මුල් පිටුවට" : "Home"}</span>
            <span className="text-stone-300">/</span>
            <span className="text-amber-700 font-semibold">
              {language === "si" ? "කේටරින් මෙනු" : "Catering Menus"}
            </span>
          </Link>

          <a
            href={`tel:${RESTAURANT_INFO.phone}`}
            className="hidden sm:inline-flex items-center gap-1.5 font-semibold text-stone-700 hover:text-amber-600 transition-colors"
          >
            <Phone className="w-3.5 h-3.5 text-amber-600" />
            <span>{RESTAURANT_INFO.phone}</span>
          </a>
        </div>
      </div>

      {/* Interactive 3D Catering Menu Flipbook */}
      <section id="menu-book" className="py-12 px-4 sm:px-6 lg:px-8 scroll-mt-20">
        <div className="max-w-7xl mx-auto space-y-3 text-center mb-6">
          <h1 className="text-2xl sm:text-4xl font-serif font-bold text-stone-900">
            {language === "si" ? (
              <>
                පිටු පෙරලා බලන්න: <span className="text-amber-600">කේටරින් මෙනුව</span>
              </>
            ) : (
              <>
                Catering Packages & <span className="text-amber-600">Event Menus</span>
              </>
            )}
          </h1>

          <p className="max-w-xl mx-auto text-xs sm:text-sm text-stone-500 leading-relaxed">
            {language === "si"
              ? "සැබෑ පොතක පිටු පෙරලනවා වගේම, අපගේ සියලුම කේටරින් පැකේජ, මිල ගණන් සහ විශේෂාංග පිටුවෙන් පිටුව පෙරළමින් පහසුවෙන් අධ්‍යයනය කරන්න."
              : "Turn pages just like a physical gourmet menu book to explore our full package selections, itemized curries, and live stations."}
          </p>

          {/* Crawlable links to the catering-event hub pages */}
          <nav aria-label="Catering by event" className="flex flex-wrap justify-center gap-2 pt-2">
            {CATERING_EVENT_PAGES.map((p) => (
              <Link
                key={p.slug}
                href={cateringEventPath(p)}
                className="px-3.5 py-1.5 rounded-xl border border-amber-300 bg-white text-xs font-bold text-amber-800 hover:bg-amber-50 transition-colors"
              >
                {language === "si" ? p.labelSi : p.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* 3D Interactive Flipbook */}
        <CateringMenuBook />
      </section>

      {/* Crawlable Catering Packages Directory with Direct Links */}
      <section id="catering-packages" className="py-16 bg-white border-t border-stone-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-extrabold text-amber-600 uppercase tracking-widest flex items-center justify-center gap-1.5">
              <Utensils className="w-4 h-4 text-amber-500" />
              <span>{language === "si" ? "සියලුම කේටරින් පැකේජ" : "All Catering Packages"}</span>
            </span>
            <h2 className="text-2xl sm:text-4xl font-serif font-bold text-stone-900">
              {language === "si" ? "පැකේජ විස්තර හා මෙනු ලැයිස්තුව" : "Explore Curated Event Packages"}
            </h2>
            <p className="text-xs sm:text-sm text-stone-500 max-w-lg mx-auto">
              {language === "si"
                ? "ඔබගේ උත්සවයට ගැළපෙන කේටරින් පැකේජය තෝරා සම්පූර්ණ ව්‍යංජන ලැයිස්තුව සහ මිල ගණන් පිරික්සන්න."
                : "Select a package below to view itemized curry selections, portion details, and custom event inquiries."}
            </p>

            {/* Category Filter Chips */}
            <div className="flex items-center gap-2 justify-center flex-wrap pt-4">
              <button
                type="button"
                onClick={() => setSelectedPackageCategory("all")}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                  selectedPackageCategory === "all"
                    ? "bg-amber-600 text-white border-amber-600 shadow-xs"
                    : "bg-white text-stone-700 border-stone-300 hover:bg-stone-50"
                }`}
              >
                {language === "si" ? "සියල්ල (All)" : "All Packages"}
                <span className="ml-1.5 text-[10px] opacity-80">({CATERING_PACKAGES.length})</span>
              </button>
              {CATERING_CATEGORIES.map((cat) => {
                const count = CATERING_PACKAGES.filter((p) => p.categoryId === cat.id).length;
                if (count === 0) return null;
                const isSelected = selectedPackageCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedPackageCategory(cat.id)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                      isSelected
                        ? "bg-amber-600 text-white border-amber-600 shadow-xs"
                        : "bg-white text-stone-700 border-stone-300 hover:bg-stone-50"
                    }`}
                  >
                    <span>{language === "si" && cat.sinhalaName ? cat.sinhalaName : cat.name}</span>
                    <span className="ml-1.5 text-[10px] opacity-80">({count})</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Package Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {filteredPackages.map((pkg) => {
              const displayName = language === "si" && pkg.sinhalaName ? pkg.sinhalaName : pkg.packageName;
              return (
                <div
                  key={pkg.id}
                  className="bg-[#FAF8F5] rounded-3xl p-6 sm:p-7 border border-stone-200/90 hover:border-amber-400 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-5 group"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="bg-amber-100 text-amber-900 border border-amber-200 text-[11px] font-bold px-3 py-0.5 rounded-full">
                        {pkg.categoryName}
                      </span>
                      {pkg.minGuests && (
                        <span className="text-[11px] text-stone-500 font-medium">
                          Min {pkg.minGuests} Guests
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="text-xl font-serif font-bold text-stone-900 group-hover:text-amber-700 transition-colors">
                        {displayName}
                      </h3>
                      <p className="text-xs text-stone-600 mt-1 line-clamp-2 leading-relaxed">
                        {pkg.tagline}
                      </p>
                    </div>

                    <div className="py-2 border-y border-stone-200/60 flex items-baseline justify-between">
                      <span className="text-xs text-stone-500 font-medium">
                        {language === "si" ? "මිල ගණන්" : "Price"}
                      </span>
                      <span className="text-lg font-serif font-bold text-amber-700">
                        {pkg.priceDisplay}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <span className="text-[11px] font-bold text-stone-800 uppercase tracking-wider block">
                        {language === "si" ? "විශේෂාංග:" : "Inclusions:"}
                      </span>
                      <ul className="space-y-1.5 text-xs text-stone-700">
                        {pkg.highlights.slice(0, 4).map((h, hIdx) => (
                          <li key={hIdx} className="flex items-start gap-2">
                            <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 flex-shrink-0 mt-0.5" />
                            <span className="line-clamp-1">{h}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-stone-200/70 flex items-center justify-between gap-3">
                    <Link
                      href={`/menu/${pkg.id}/`}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 hover:text-amber-800 hover:underline"
                    >
                      <span>{language === "si" ? "සම්පූර්ණ මෙනුව බලන්න" : "View Full Details"}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>

                    <a
                      href={`https://wa.me/${RESTAURANT_INFO.whatsappNumber}?text=${encodeURIComponent(
                        `Hi Madara Restaurant, I would like to inquire about ${pkg.packageName} (${pkg.priceDisplay}).`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-bold text-stone-600 hover:text-green-600 flex items-center gap-1 transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-green-600" />
                      <span>Inquire</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Visual Add-Ons Section: Mapped dynamically from Firestore 'catering_enhancements' */}
      <section className="py-16 bg-stone-50/80 border-t border-b border-stone-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-extrabold text-amber-600 uppercase tracking-widest flex items-center justify-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>{language === "si" ? "අමතර එක්කිරීම්" : "Optional Add-Ons"}</span>
            </span>
            <h2 className="text-2xl sm:text-4xl font-serif font-bold text-stone-900">
              {language === "si" ? "කේටරින් අතිරේක සේවාවන් හා මිල ගණන්" : "Enhance Your Catering Package"}
            </h2>
            <p className="text-xs sm:text-sm text-stone-500 max-w-lg mx-auto">
              {language === "si"
                ? "ඔබ තෝරාගත් මෙනු පැකේජයට අවශ්‍ය පරිදි බුෆේ උපකරණ, පිළිගැනීමේ බීම හා අතුරුපස එකතු කර ගන්න."
                : "Customize your event with full buffet setups, refreshing welcome drinks, artisanal desserts, and live action cooking."}
            </p>
          </div>

          <div
            className={`grid grid-cols-1 md:grid-cols-2 ${
              enhancements.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"
            } gap-6 items-stretch`}
          >
            {enhancements.map((enhancement, index) => {
              const Icon = getEnhancementIcon(enhancement.category, enhancement.icon);
              const hasStructuredItems =
                enhancement.items.some(
                  (it) => typeof it === "object" || (typeof it === "string" && it.includes(":"))
                );

              return (
                <div
                  key={enhancement.id || index}
                  className="bg-white rounded-3xl p-6 sm:p-7 border border-stone-200/90 shadow-sm hover:shadow-lg transition-all flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center shadow-xs">
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="bg-amber-100 text-amber-900 border border-amber-300 font-extrabold text-xs px-3 py-1 rounded-full">
                        {language === "si"
                          ? `විකල්ප 0${index + 1}`
                          : `Option 0${index + 1}`}
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 block">
                        {enhancement.category.toUpperCase().replace("_", " ")}
                      </span>
                      <h3 className="text-xl font-serif font-bold text-stone-900">
                        {language === "si" && enhancement.titleSi
                          ? enhancement.titleSi
                          : enhancement.title}
                      </h3>
                      <p className="text-xs text-stone-500 mt-0.5">
                        {language === "si" && enhancement.subtitleSi
                          ? enhancement.subtitleSi
                          : enhancement.subtitle}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-stone-100 space-y-2">
                      <span className="text-[11px] font-bold text-stone-800 uppercase tracking-wider block">
                        {language === "si" ? "ඇතුළත් දෑ:" : "Includes:"}
                      </span>

                      {hasStructuredItems ? (
                        <div className="space-y-2">
                          {enhancement.items.map((item, itIdx) =>
                            renderItemContent(item, itIdx)
                          )}
                        </div>
                      ) : (
                        <ul className="space-y-2 text-xs text-stone-700 font-medium">
                          {enhancement.items.map((item, itIdx) =>
                            renderItemContent(item, itIdx)
                          )}
                        </ul>
                      )}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-stone-100 text-[11px] text-stone-400 flex items-center justify-between">
                    <span>{language === "si" ? "අවශ්‍ය පරිදි වෙනස් කළ හැක" : "Fully customizable"}</span>
                    <span className="text-amber-700 font-bold">{language === "si" ? "අමතර සේවාවක්" : "Add-On"}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Effortless 3-Step Process (Minimal & Visual) */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold text-amber-600 uppercase tracking-widest">
              {language === "si" ? "සරල පියවර 3" : "How It Works"}
            </span>
            <h2 className="text-2xl sm:text-4xl font-serif font-bold text-stone-900">
              {language === "si" ? "කේටරින් වෙන්කරවා ගැනීම" : "Effortless Catering in 3 Steps"}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {/* Step 1 */}
            <div className="bg-white rounded-2xl p-6 border border-stone-200/80 shadow-2xs text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 font-serif font-bold text-lg flex items-center justify-center mx-auto">
                01
              </div>
              <h4 className="text-base font-bold text-stone-900">
                {language === "si" ? "පැකේජය තෝරන්න" : "Choose Occasion & Pax"}
              </h4>
              <p className="text-xs text-stone-500 leading-relaxed">
                {language === "si"
                  ? "ඔබේ උත්සව දිනය, අමුත්තන් ගණන සහ කැමති මෙනු කාණ්ඩය තෝරන්න."
                  : "Select your event type, approximate guest count, and preferred base menu."}
              </p>
            </div>

            {/* Step 2 */}
            <div className="bg-white rounded-2xl p-6 border border-stone-200/80 shadow-2xs text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 font-serif font-bold text-lg flex items-center justify-center mx-auto">
                02
              </div>
              <h4 className="text-base font-bold text-stone-900">
                {language === "si" ? "මෙනුව රස බලන්න" : "Customize & Taste"}
              </h4>
              <p className="text-xs text-stone-500 leading-relaxed">
                {language === "si"
                  ? "අපගේ ප්‍රධාන චෙෆ් සමඟ ව්‍යංජන සකසා ගන්න; අවශ්‍ය නම් සාම්පල් රස බැලීම් ලබාගන්න."
                  : "Tailor curries with our Head Chef and request menu tasting if desired."}
              </p>
            </div>

            {/* Step 3 */}
            <div className="bg-white rounded-2xl p-6 border border-stone-200/80 shadow-2xs text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 font-serif font-bold text-lg flex items-center justify-center mx-auto">
                03
              </div>
              <h4 className="text-base font-bold text-stone-900">
                {language === "si" ? "අප සූදානම් කර පිළිගන්වමු" : "We Setup & Serve Hot"}
              </h4>
              <p className="text-xs text-stone-500 leading-relaxed">
                {language === "si"
                  ? "නියමිත වේලාවට පෙර පැමිණ උණුසුම් බුෆේ එක සකසා වෘත්තීය ලෙස සංග්‍රහ කරමු."
                  : "Our team arrives early, powers the warmers, and stewards manage the buffet."}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Direct WhatsApp Consultation Capsule */}
      <section className="pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto rounded-3xl bg-gradient-to-r from-stone-950 via-[#1c140d] to-stone-950 text-white p-8 sm:p-12 shadow-2xl text-center space-y-6 border border-amber-500/30 relative overflow-hidden group">
          {/* Subtle Ambient Radial Glow & Dot Matrix */}
          <div className="absolute inset-0 bg-[radial-gradient(#f59e0b_1px,transparent_1px)] [background-size:20px_20px] opacity-10 pointer-events-none" />
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-amber-600/10 rounded-full blur-3xl pointer-events-none" />

          {/* Luxury Logo Badge */}
          <div className="w-14 h-14 rounded-2xl bg-stone-900/90 border border-amber-500/40 p-2.5 flex items-center justify-center mx-auto shadow-xl ring-4 ring-amber-500/20 relative z-10 transition-transform group-hover:scale-105">
            <img
              src={OrLogo.src}
              alt="Madara Logo"
              className="w-full h-full object-contain"
            />
          </div>

          {/* Minimal Text Heading */}
          <div className="space-y-1.5 max-w-lg mx-auto relative z-10">
            <h3 className="text-2xl sm:text-4xl font-serif font-bold text-amber-50 tracking-tight leading-tight">
              {language === "si"
                ? "විශේෂිත මෙනුවක් අවශ්‍යද?"
                : "Need a Custom Catering Menu?"}
            </h3>
          </div>

          {/* Enhanced Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2 relative z-10">
            <a
              href={generateGeneralCateringWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 bg-[#25D366] hover:bg-[#20ba59] text-white px-7 py-3 rounded-2xl text-xs sm:text-sm font-bold shadow-lg shadow-[#25D366]/20 transition-all hover:scale-105 active:scale-95"
            >
              <MessageCircle className="w-4 h-4 fill-white/20" />
              <span>{language === "si" ? "WhatsApp සංවාදය" : "Chat on WhatsApp"}</span>
            </a>

            <a
              href={`tel:${RESTAURANT_INFO.phone}`}
              className="inline-flex items-center gap-2.5 bg-stone-900/90 hover:bg-stone-850 text-amber-300 border border-amber-500/40 px-7 py-3 rounded-2xl text-xs sm:text-sm font-bold shadow-md transition-all hover:scale-105 active:scale-95 hover:border-amber-400"
            >
              <Phone className="w-4 h-4 text-amber-400" />
              <span>{RESTAURANT_INFO.phone}</span>
            </a>
          </div>
        </div>
      </section>

      {/* Modern Footer */}
      <ModernFooter />
    </main>
  );
}
