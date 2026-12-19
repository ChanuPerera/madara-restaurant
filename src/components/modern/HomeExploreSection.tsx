"use client";

import React from "react";
import Link from "next/link";
import { MapPin, ArrowRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { RESTAURANT_INFO } from "@/data/restaurantData";
import {
  CATERING_EVENT_PAGES,
  DISH_GROUPS,
  cateringEventPath,
  dishGroupPath,
} from "@/data/seoPages";

/**
 * Homepage block with crawlable links to every dish-family and catering hub page, plus the
 * location copy for "restaurant homagama" / "restaurants near athurugiriya" searches.
 * Links from the homepage are the strongest internal signal Google gets about which pages
 * matter, so this is how the hub pages get crawled and indexed quickly.
 */
export default function HomeExploreSection() {
  const { language } = useLanguage();
  const si = language === "si";

  return (
    <section
      id="explore"
      aria-labelledby="explore-heading"
      className="py-16 sm:py-20 bg-[#FAF8F5] border-b border-stone-200/80 scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <span className="text-xs font-bold text-amber-600 uppercase tracking-widest block mb-2">
            {si ? "හෝමාගම, අතුරුගිරිය පාර" : "Athurugiriya Road, Homagama"}
          </span>
          <h2
            id="explore-heading"
            className="text-3xl sm:text-4xl font-bold text-stone-900 font-serif tracking-tight"
          >
            {si ? "හෝමාගම ආපනශාලාව සහ කේටරින්" : "Restaurant & Catering in Homagama"}
          </h2>
          <p className="mt-3 text-sm sm:text-base text-stone-600 leading-relaxed">
            {si
              ? "මදාරා ආපනශාලාව හෝමාගම අතුරුගිරිය පාරේ පිහිටා ඇත. කොත්තු, ෆ්‍රයිඩ් රයිස්, මුහුදු ආහාර සහ අතුරු පස, dine-in හෝ takeaway සඳහා. BYOB, corkage ගාස්තුවක් නැත."
              : "Madara Restaurant is on Athurugiriya Road in Homagama, the main road between Homagama town and Athurugiriya, so it's an easy stop from either side. Come in for kottu, fried rice, seafood and devilled dishes, take away, or bring your own bottle with zero corkage. We also cater dane, funerals, mala batha and parties across Homagama, Athurugiriya and Colombo."}
          </p>
          <p className="mt-3 flex items-start gap-2 text-sm text-stone-700">
            <MapPin className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              {RESTAURANT_INFO.address} ·{" "}
              <a
                href={RESTAURANT_INFO.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-amber-700 underline"
              >
                {si ? "මාර්ග සිතියම" : "Get directions"}
              </a>{" "}
              · {si ? "දිනපතා උදේ 7 සිට රාත්‍රී 10 දක්වා" : "Open daily 7am–10pm"}
            </span>
          </p>
        </div>

        <div className="mt-10 grid md:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-white border border-stone-200 p-6">
            <h3 className="text-lg font-bold text-stone-900 font-serif mb-4">
              {si ? "ජනප්‍රිය කෑම" : "Popular dishes"}
            </h3>
            <ul className="divide-y divide-stone-100">
              {DISH_GROUPS.map((g) => (
                <li key={g.slug}>
                  <Link
                    href={dishGroupPath(g)}
                    className="flex items-center justify-between py-3 text-sm font-semibold text-stone-800 hover:text-amber-700 group"
                  >
                    <span>{si ? `${g.labelSi} (${g.label})` : g.h1}</span>
                    <ArrowRight className="w-4 h-4 text-stone-400 group-hover:text-amber-600 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl bg-white border border-stone-200 p-6">
            <h3 className="text-lg font-bold text-stone-900 font-serif mb-4">
              {si ? "සෑම අවස්ථාවකටම කේටරින්" : "Catering for every occasion"}
            </h3>
            <ul className="divide-y divide-stone-100">
              {CATERING_EVENT_PAGES.map((p) => (
                <li key={p.slug}>
                  <Link
                    href={cateringEventPath(p)}
                    className="flex items-center justify-between py-3 text-sm font-semibold text-stone-800 hover:text-amber-700 group"
                  >
                    <span>{si ? `${p.labelSi} (${p.label})` : p.h1}</span>
                    <ArrowRight className="w-4 h-4 text-stone-400 group-hover:text-amber-600 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
