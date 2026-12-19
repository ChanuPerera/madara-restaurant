"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import OrLogo from "@/assets/orlogo-01.png";
import { useLanguage } from "@/context/LanguageContext";
import { RESTAURANT_INFO } from "@/data/restaurantData";
import SitemapDrawer from "@/components/SitemapDrawer";
import {
  CATERING_EVENT_PAGES,
  DISH_GROUPS,
  cateringEventPath,
  dishGroupPath,
} from "@/data/seoPages";
import { 
  Phone, 
  MapPin, 
  Clock, 
  Mail, 
  MessageCircle, 
  ArrowUpRight,
  Compass
} from "lucide-react";

export default function ModernFooter() {
  const { language } = useLanguage();
  const [isSitemapOpen, setIsSitemapOpen] = useState(false);

  return (
    <footer id="contact" className="bg-stone-900 text-stone-300 pt-16 pb-12 border-t border-stone-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-stone-800">
          
          {/* Brand Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-auto flex items-center justify-center">
                <Image 
                  src={OrLogo} 
                  alt="Madara Logo" 
                  className="h-10 w-auto object-contain"
                />
              </div>
              <div>
                <span className="font-serif font-bold text-white tracking-wider text-xl leading-tight block">
                  MADARA
                </span>
                <span className="text-[10px] tracking-widest text-amber-400 uppercase font-semibold">
                  Restaurant & Catering
                </span>
              </div>
            </div>

            <p className="text-xs text-stone-400 leading-relaxed">
              {language === "si"
                ? "හෝමාගම අග්‍රගන්‍ය කේටරින් සත්කාරය සහ ප්‍රණීත ආපනශාලාව."
                : "Homagama's premier destination for bespoke event catering and fine dining."}
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-widest">
              {language === "si" ? "ප්‍රධාන සබැඳි" : "Explore"}
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/catering/" className="hover:text-amber-400 transition-colors">
                  {language === "si" ? "කේටරින් මෙනුව" : "Catering Menu"}
                </Link>
              </li>
              <li>
                <Link href="/menu/" className="hover:text-amber-400 transition-colors">
                  {language === "si" ? "ආපනශාලා මෙනුව" : "Food Menu"}
                </Link>
              </li>
              <li>
                <Link href="/about/" className="hover:text-amber-400 transition-colors">
                  {language === "si" ? "අප ගැන (About Us)" : "About Us"}
                </Link>
              </li>
              <li>
                <Link href="/careers/" className="hover:text-amber-400 transition-colors">
                  {language === "si" ? "රැකියා අවස්ථා" : "Careers"}
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setIsSitemapOpen(true)}
                  className="hover:text-amber-400 text-amber-400/90 font-medium transition-colors flex items-center gap-1.5 cursor-pointer text-left"
                >
                  <Compass className="w-3.5 h-3.5 text-amber-500" />
                  <span>{language === "si" ? "අඩවි සිතියම (Site Map)" : "Site Map & Directory"}</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-widest">
              {language === "si" ? "සම්බන්ධ වන්න" : "Contact & Orders"}
            </h4>
            <ul className="space-y-2 text-xs text-stone-400">
              <li className="flex items-start gap-2">
                <Phone className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                <span>{RESTAURANT_INFO.phone} / {RESTAURANT_INFO.secondaryPhone}</span>
              </li>
              <li className="flex items-start gap-2">
                <MessageCircle className="w-3.5 h-3.5 text-green-500 shrink-0 mt-0.5" />
                <a
                  href={`https://wa.me/${RESTAURANT_INFO.whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  WhatsApp: +94 70 453 5815
                </a>
              </li>
              <li className="flex items-start gap-2">
                <Mail className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                <span>{RESTAURANT_INFO.email}</span>
              </li>
              <li className="flex items-start gap-2">
                <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                <span>7:00 AM - 10:00 PM (Daily)</span>
              </li>
            </ul>
          </div>

          {/* Location & Map Link */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-widest">
              {language === "si" ? "ලිපිනය හා ස්ථානය" : "Find Us"}
            </h4>
            <div className="flex items-start gap-2 text-xs text-stone-400">
              <MapPin className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
              <span>{RESTAURANT_INFO.address}</span>
            </div>

            <div className="pt-2">
              <a
                href={RESTAURANT_INFO.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-white text-xs font-semibold border border-stone-700 transition-colors group"
              >
                <span>Google Maps Direction</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-amber-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </a>
            </div>
          </div>

        </div>

        {/* Site-wide links to the indexable dish & catering hub pages */}
        <nav
          aria-label={language === "si" ? "මෙනු සහ කේටරින්" : "Menu and catering"}
          className="py-8 border-b border-stone-800 grid sm:grid-cols-2 gap-6 text-xs"
        >
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-widest mb-3">
              {language === "si" ? "ආපනශාලා මෙනුව" : "Popular Dishes in Homagama"}
            </h4>
            <ul className="flex flex-wrap gap-x-4 gap-y-2">
              {DISH_GROUPS.map((g) => (
                <li key={g.slug}>
                  <Link href={dishGroupPath(g)} className="hover:text-amber-400 transition-colors">
                    {language === "si" ? g.labelSi : g.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-widest mb-3">
              {language === "si" ? "කේටරින් සේවා" : "Catering in Homagama"}
            </h4>
            <ul className="flex flex-wrap gap-x-4 gap-y-2">
              {CATERING_EVENT_PAGES.map((p) => (
                <li key={p.slug}>
                  <Link href={cateringEventPath(p)} className="hover:text-amber-400 transition-colors">
                    {language === "si" ? p.labelSi : p.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <p>© {new Date().getFullYear()} Madara Restaurant & Catering. All rights reserved.</p>
          <div className="flex items-center gap-3 text-stone-400">
            <span>Homagama, Western Province, Sri Lanka</span>
            <span>•</span>
            <button
              type="button"
              onClick={() => setIsSitemapOpen(true)}
              className="text-amber-400/90 hover:text-amber-300 underline underline-offset-4 decoration-amber-500/40 hover:decoration-amber-300 transition-colors cursor-pointer"
            >
              {language === "si" ? "අඩවි සිතියම (Site Map)" : "Site Map"}
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Bottom Sheet Sitemap Drawer */}
      <SitemapDrawer
        isOpen={isSitemapOpen}
        onClose={() => setIsSitemapOpen(false)}
      />
    </footer>
  );
}

