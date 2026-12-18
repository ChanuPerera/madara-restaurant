"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";
import { RESTAURANT_INFO } from "@/data/restaurantData";
import OrLogo from "@/assets/orlogo-01.png";
import SantaHat from "@/components/festive/SantaHat";
import { festiveNow, getFestiveState } from "@/lib/festive";
import { XMAS_PROMO_EXPIRES_AT } from "@/lib/xmasTree";
import {
  Phone,
  MessageCircle,
  Menu as MenuIcon,
  X,
  Globe,
  User,
} from "lucide-react";

/** `solid`: always use the white bar (for pages whose hero is dark). */
export default function ModernNavbar({ solid = false }: { solid?: boolean } = {}) {
  const { language, setLanguage } = useLanguage();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Christmas offer link: only during the festive season and until the codes expire.
  const [showXmas, setShowXmas] = useState(false);
  useEffect(() => {
    setShowXmas(getFestiveState().active && festiveNow() < XMAS_PROMO_EXPIRES_AT);
  }, []);

  const navLinks: { href: string; labelEn: string; labelSi: string; isCareer?: boolean; isXmas?: boolean }[] = [
    ...(showXmas ? [{ href: "/christmas/", labelEn: "Christmas Offer", labelSi: "නත්තල් දීමනාව", isXmas: true }] : []),
    { href: "/menu/", labelEn: "Menu", labelSi: "මෙනුව" },
    { href: "/catering/", labelEn: "Catering Menu", labelSi: "කේටරින් මෙනුව" },
    { href: "/careers/", labelEn: "Careers", labelSi: "රැකියා", isCareer: true },
    { href: "/about/", labelEn: "About Us", labelSi: "අප ගැන" },
  ];

  const isActive = (href: string) => {
    if (!pathname) return false;
    if (href === "/") return pathname === "/";
    if (href.startsWith("/#")) return false;
    return pathname.startsWith(href);
  };

  const getWhatsAppUrl = () => {
    const text =
      language === "si"
        ? "ආයුබෝවන් Madara Restaurant! මට කේටරින් සහ ආපනශාලා තොරතුරු පිළිබඳව දැනගැනීමට අවශ්‍යයි."
        : "Hi Madara Restaurant! I would like to contact you regarding catering & dine-in services.";
    return `https://wa.me/${RESTAURANT_INFO.whatsappNumber}?text=${encodeURIComponent(text)}`;
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 transition-all duration-300 px-4 sm:px-6 lg:px-8 py-3">
      <div
        className={`max-w-7xl mx-auto rounded-2xl transition-all duration-300 ${
          mobileMenuOpen
            ? "bg-white shadow-xl border border-stone-200 py-2.5 px-4 sm:px-6 text-stone-900"
            : scrolled || solid
              ? "bg-white/90 backdrop-blur-md shadow-md border border-stone-200/80 py-2 px-4 sm:px-6 text-stone-900"
              : "bg-transparent border border-transparent py-2.5 px-4 sm:px-6 text-stone-900 shadow-none"
        }`}
      >
        <div className="flex items-center justify-between">
          {/* Brand Logo with orlogo-01.png */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="relative h-10 w-auto flex items-center justify-center">
              <Image
                src={OrLogo}
                alt="Madara Logo"
                className="h-10 w-auto object-contain transition-transform group-hover:scale-105"
                priority
              />
              <SantaHat className="absolute -top-2 -left-2 w-7 h-auto" />
            </div>
            <div className="flex flex-col">
              <span className="font-serif font-bold tracking-wider text-base sm:text-lg leading-tight text-stone-900">
                MADARA
              </span>
              <span className="text-[10px] tracking-widest uppercase font-bold text-[#f37b20]">
                Restaurant & Catering
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-6">
            {navLinks.map((link) => {
              const active = isActive(link.href);
              if (link.isXmas) {
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="text-xs font-extrabold uppercase tracking-wider text-red-700 hover:text-[#f37b20] transition-colors"
                  >
                    {language === "si" ? link.labelSi : link.labelEn}
                  </Link>
                );
              }
              if (link.isCareer) {
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`relative text-xs font-bold transition-colors uppercase tracking-wider ${
                      active
                        ? "text-[#f37b20] font-extrabold"
                        : "text-stone-800 hover:text-[#f37b20]"
                    }`}
                  >
                    <span>{language === "si" ? link.labelSi : link.labelEn}</span>
                    <span className="absolute -top-1 -right-2 flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#f37b20] opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-[#f37b20]"></span>
                    </span>
                  </Link>
                );
              }

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-xs font-bold transition-colors uppercase tracking-wider ${
                    active
                      ? "text-[#f37b20] font-extrabold"
                      : "text-stone-800 hover:text-[#f37b20]"
                  }`}
                >
                  {language === "si" ? link.labelSi : link.labelEn}
                </Link>
              );
            })}
          </nav>

          {/* Right Utilities: Language, WhatsApp CTA */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Language Switcher */}
            <button
              onClick={() => setLanguage(language === "en" ? "si" : "en")}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors text-stone-800 hover:bg-stone-200/60 border border-stone-300/80 bg-white/50"
              title="Change Language"
            >
              <Globe className="w-3.5 h-3.5 text-[#f37b20]" />
              <span>{language === "en" ? "සිංහල" : "English"}</span>
            </button>

            {/* Phone Call (Hidden on Mobile) */}
            <a
              href={`tel:${RESTAURANT_INFO.phone}`}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-stone-800 hover:bg-stone-100 border border-stone-200 bg-white/50 transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-amber-600" />
              <span>{RESTAURANT_INFO.phoneFormatted}</span>
            </a>

            {/* WhatsApp Direct - Iconic #25D366 Green Pill Button */}
            <a
              href={getWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold bg-[#25D366] hover:bg-[#20ba59] text-white transition-all shadow-md hover:scale-105"
            >
              <MessageCircle className="w-4 h-4 fill-white" />
              <span className="hidden sm:inline">
                {language === "si" ? "සම්බන්ධ වන්න" : "Contact"}
              </span>
            </a>

            {/* Mobile Hamburger Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-1.5 rounded-lg transition-colors text-stone-800 hover:bg-stone-200/60"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <MenuIcon className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden pt-4 pb-3 border-t border-stone-200/30 mt-3 space-y-3">
            <nav className="flex flex-col space-y-2">
              {navLinks.map((link) => {
                const active = isActive(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`relative inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-bold transition-colors uppercase tracking-wider ${
                      active
                        ? "text-amber-700 font-extrabold"
                        : "text-stone-800 hover:bg-amber-50 hover:text-amber-700"
                    }`}
                  >
                    <span>{language === "si" ? link.labelSi : link.labelEn}</span>
                    {link.isCareer && (
                      <span className="flex h-2 w-2 relative">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#f37b20] opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-[#f37b20]"></span>
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
