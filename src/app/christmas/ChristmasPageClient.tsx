"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarDays, Banknote, MapPin, Gift, TreePine, MessageCircle, Navigation, Info } from "lucide-react";
import ModernNavbar from "@/components/modern/ModernNavbar";
import ModernFooter from "@/components/modern/ModernFooter";
import MobileActionDock from "@/components/MobileActionDock";
import ChristmasTreeGate from "@/components/festive/xmas-tree/ChristmasTreeGate";
import { useLanguage } from "@/context/LanguageContext";
import { RESTAURANT_INFO } from "@/data/restaurantData";
import { festiveNow } from "@/lib/festive";
import { XMAS_PROMO_EXPIRES_AT, XMAS_PROMO_OFFER, XMAS_PROMO_TERMS } from "@/lib/xmasTree";

type L = { en: string; si: string };

const T = {
  eyebrow: { en: "Christmas Eve at Madara · 24 December 2026", si: "මදාරේ නත්තල් පෙරදින · 2026 දෙසැම්බර් 24" },
  title: { en: "A Christmas Eve treat:", si: "නත්තල් පෙරදින තෑග්ගක්:" },
  intro: {
    en: "Hang one decoration on our Christmas tree, get your personal code, and show it at the counter on 24 December. Pay in cash and save 10% on your food.",
    si: "අපගේ නත්තල් ගසේ එක් සැරසිල්ලක් එල්ලා ඔබේ කේතය ලබාගෙන දෙසැම්බර් 24 දින කවුන්ටරයේදී පෙන්වන්න. මුදලින් ගෙවා ඔබේ ආහාර බිල්පතෙන් 10% ක් ඉතිරි කරගන්න.",
  },
  decorate: { en: "Decorate the tree", si: "ගස සරසන්න" },
  directions: { en: "Get directions", si: "මාර්ගය" },
  whatsapp: { en: "Ask on WhatsApp", si: "WhatsApp හරහා අසන්න" },
  whenT: { en: "When", si: "කවදාද" },
  whenD: {
    en: "Thursday 24 December 2026, during our usual hours (7:00 AM – 10:00 PM).",
    si: "2026 දෙසැම්බර් 24 බ්‍රහස්පතින්දා, සාමාන්‍ය වේලාවන් තුළ (පෙ.ව. 7:00 – ප.ව. 10:00).",
  },
  poya: {
    en: "We're closed on Wednesday 23 December for Unduvap Poya.",
    si: "උඳුවප් පොහොය නිසා දෙසැම්බර් 23 බදාදා අප වසා ඇත.",
  },
  whereT: { en: "Where", si: "කොහේද" },
  payT: { en: "How to pay", si: "ගෙවන ආකාරය" },
  payD: {
    en: "Cash only. The discount isn't available on card or online payments.",
    si: "මුදලින් පමණි. කාඩ්පත් හෝ ඔන්ලයින් ගෙවීම් සඳහා වට්ටම නොලැබේ.",
  },
  stepsT: { en: "How it works", si: "කරන ආකාරය" },
  steps: {
    en: [
      "Sign in below with your Google account.",
      "Pick one decoration and hang it on our tree.",
      "Your code appears straight away. Keep it on your phone.",
      "Visit us on 24 December, show the code before you pay, and pay in cash.",
    ],
    si: [
      "පහතින් ඔබගේ Google ගිණුමෙන් පිවිසෙන්න.",
      "එක් සැරසිල්ලක් තෝරා අපගේ ගසේ එල්ලන්න.",
      "ඔබේ කේතය වහාම ලැබේ. එය ඔබේ දුරකථනයේ තබාගන්න.",
      "දෙසැම්බර් 24 දින පැමිණ, ගෙවීමට පෙර කේතය පෙන්වා, මුදලින් ගෙවන්න.",
    ],
  },
  termsT: { en: "Good to know", si: "දැනගත යුතු දේ" },
  ended: {
    en: "This Christmas Eve offer has ended. Thank you to everyone who decorated our tree. Merry Christmas from Madara!",
    si: "මෙම නත්තල් දීමනාව අවසන් විය. අපගේ ගස සැරසූ සැමට ස්තූතියි. මදාරෙන් සුබ නත්තලක්!",
  },
  menuLink: { en: "See our menu", si: "අපගේ මෙනුව බලන්න" },
} satisfies Record<string, L | { en: string[]; si: string[] }>;

export default function ChristmasPageClient() {
  const { language } = useLanguage();
  const lang = language === "si" ? "si" : "en";
  const t = (v: L) => v[lang];

  // Resolved after mount (static export): show "offer ended" once the codes have expired.
  const [ended, setEnded] = useState(false);
  useEffect(() => setEnded(festiveNow() >= XMAS_PROMO_EXPIRES_AT), []);

  const whatsappUrl = `https://wa.me/${RESTAURANT_INFO.whatsappNumber}?text=${encodeURIComponent(
    "Hi Madara! I have a question about the Christmas Eve offer.",
  )}`;

  return (
    <main className="min-h-screen bg-[#FAF8F5] text-stone-900 relative w-full max-w-full overflow-x-hidden pb-16 md:pb-0">
      <ModernNavbar solid />

      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-gradient-to-b from-[#071530] via-[#0b1f45] to-[#0a1a3a] px-4 sm:px-6 pt-32 sm:pt-40 pb-16 sm:pb-20 text-center">
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-70 [background:radial-gradient(1px_1px_at_12%_20%,#fff,transparent),radial-gradient(1px_1px_at_30%_65%,#fff,transparent),radial-gradient(1.5px_1.5px_at_55%_25%,#fff,transparent),radial-gradient(1px_1px_at_78%_50%,#fff,transparent),radial-gradient(1.5px_1.5px_at_90%_15%,#fff,transparent),radial-gradient(1px_1px_at_65%_80%,#fff,transparent)]" />
        <div aria-hidden className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-72 w-[42rem] rounded-full bg-emerald-400/10 blur-3xl" />
        <div className="relative max-w-3xl mx-auto">
          <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11px] sm:text-xs font-bold tracking-[0.2em] sm:tracking-[0.25em] uppercase text-amber-200">
            <TreePine className="w-4 h-4 shrink-0" aria-hidden /> <span>{t(T.eyebrow)}</span>
          </p>
          <h1 className="mt-4 text-3xl sm:text-5xl font-extrabold leading-tight text-white">
            {t(T.title)}{" "}
            <span className="bg-gradient-to-r from-amber-200 via-amber-400 to-orange-400 bg-clip-text text-transparent">
              {XMAS_PROMO_OFFER[lang]}
            </span>
          </h1>
          <p className="mt-5 text-base sm:text-lg text-blue-100/90 leading-relaxed">{t(T.intro)}</p>

          {ended ? (
            <p className="mt-8 mx-auto max-w-xl rounded-2xl bg-white/10 border border-white/20 px-5 py-4 text-sm text-white">
              {t(T.ended)}
            </p>
          ) : (
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <a
                href="#christmas-tree"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-6 py-3 text-sm font-bold text-stone-900 shadow-lg shadow-orange-500/30 hover:brightness-105"
              >
                <Gift className="w-4 h-4" aria-hidden /> {t(T.decorate)}
              </a>
              <a
                href={RESTAURANT_INFO.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white hover:bg-white/15"
              >
                <Navigation className="w-4 h-4" aria-hidden /> {t(T.directions)}
              </a>
            </div>
          )}
        </div>
      </section>

      {/* Key facts */}
      <section className="px-4 sm:px-6 -mt-8 relative z-10">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-4">
          <Fact icon={<CalendarDays className="w-5 h-5" />} title={t(T.whenT)}>
            <p>{t(T.whenD)}</p>
            <p className="mt-2 text-xs text-stone-500">{t(T.poya)}</p>
          </Fact>
          <Fact icon={<MapPin className="w-5 h-5" />} title={t(T.whereT)}>
            <p>{RESTAURANT_INFO.address}</p>
            <a
              href={RESTAURANT_INFO.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-block text-xs font-semibold text-[#f37b20] hover:underline"
            >
              {t(T.directions)} →
            </a>
          </Fact>
          <Fact icon={<Banknote className="w-5 h-5" />} title={t(T.payT)}>
            <p>{t(T.payD)}</p>
          </Fact>
        </div>
      </section>

      {/* How it works */}
      <section className="px-4 sm:px-6 py-14 sm:py-16">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-stone-900 text-center">{t(T.stepsT)}</h2>
          <ol className="mt-8 space-y-4">
            {T.steps[lang].map((step, i) => (
              <li key={i} className="flex items-start gap-4 rounded-2xl bg-white border border-stone-200 p-4 shadow-sm">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-700 text-sm font-bold text-white">
                  {i + 1}
                </span>
                <span className="pt-1 text-stone-700">{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* The tree itself (only while the season is on and the CMS switch is ON) */}
      {!ended && <ChristmasTreeGate />}

      {/* Terms */}
      <section className="px-4 sm:px-6 py-14 sm:py-16">
        <div className="max-w-3xl mx-auto rounded-3xl bg-amber-50 border border-amber-200 p-6 sm:p-8">
          <h2 className="flex items-center gap-2 text-xl font-extrabold text-amber-950">
            <Info className="w-5 h-5 text-amber-700" aria-hidden /> {t(T.termsT)}
          </h2>
          <ul className="mt-4 space-y-2 list-disc pl-5 text-sm text-amber-950/90">
            {XMAS_PROMO_TERMS[lang].map((term) => (
              <li key={term}>{term}</li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-bold text-white hover:brightness-105"
            >
              <MessageCircle className="w-4 h-4" aria-hidden /> {t(T.whatsapp)}
            </a>
            <Link
              href="/menu/"
              className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-stone-800 hover:bg-stone-50"
            >
              {t(T.menuLink)}
            </Link>
          </div>
        </div>
      </section>

      <ModernFooter />
      <MobileActionDock />
    </main>
  );
}

function Fact({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-white border border-stone-200 p-5 shadow-md text-sm text-stone-700">
      <div className="flex items-center gap-2 text-red-700">
        {icon}
        <h2 className="text-xs font-bold uppercase tracking-wider">{title}</h2>
      </div>
      <div className="mt-2">{children}</div>
    </div>
  );
}
