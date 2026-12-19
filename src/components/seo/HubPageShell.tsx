import React from "react";
import Link from "next/link";
import ModernNavbar from "@/components/modern/ModernNavbar";
import ModernFooter from "@/components/modern/ModernFooter";
import MobileActionDock from "@/components/MobileActionDock";
import { RESTAURANT_INFO } from "@/data/restaurantData";
import {
  CATERING_EVENT_PAGES,
  DISH_GROUPS,
  cateringEventPath,
  dishGroupPath,
} from "@/data/seoPages";

interface Crumb {
  name: string;
  href: string;
}

interface HubPageShellProps {
  /** Breadcrumb trail after "Home"; the last entry is the current page. */
  crumbs: Crumb[];
  h1: string;
  h1Si?: string;
  intro: string[];
  /** Path of the current page, left out of the "explore more" links. */
  currentPath: string;
  whatsappText: string;
  children: React.ReactNode;
}

/**
 * Server-rendered layout for the indexable dish-family and catering-event hub pages.
 * Everything crawl-relevant (headings, prices, links) is in the static HTML.
 */
export default function HubPageShell({
  crumbs,
  h1,
  h1Si,
  intro,
  currentPath,
  whatsappText,
  children,
}: HubPageShellProps) {
  const whatsappHref = `https://wa.me/${RESTAURANT_INFO.whatsappNumber}?text=${encodeURIComponent(whatsappText)}`;

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-stone-900 font-sans flex flex-col justify-between">
      <ModernNavbar />

      <main className="flex-1 pt-24 sm:pt-28 pb-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="text-xs text-stone-500 mb-6">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li>
                <Link href="/" className="hover:text-amber-700">
                  Home
                </Link>
              </li>
              {crumbs.map((c, i) => (
                <li key={c.href} className="flex items-center gap-1.5">
                  <span className="text-stone-300">/</span>
                  {i === crumbs.length - 1 ? (
                    <span className="text-amber-700 font-semibold" aria-current="page">
                      {c.name}
                    </span>
                  ) : (
                    <Link href={c.href} className="hover:text-amber-700">
                      {c.name}
                    </Link>
                  )}
                </li>
              ))}
            </ol>
          </nav>

          <header className="mb-8">
            <h1 className="text-3xl sm:text-5xl font-serif font-bold tracking-tight text-stone-900 leading-tight">
              {h1}
            </h1>
            {h1Si && (
              <p className="mt-2 text-base sm:text-lg font-semibold text-amber-700">{h1Si}</p>
            )}
            <div className="mt-4 space-y-3 text-sm sm:text-base text-stone-600 leading-relaxed max-w-3xl">
              {intro.map((p) => (
                <p key={p.slice(0, 40)}>{p}</p>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={whatsappHref}
                rel="noopener"
                className="inline-flex items-center rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold px-5 py-2.5 transition-colors"
              >
                Order on WhatsApp
              </a>
              <a
                href={`tel:${RESTAURANT_INFO.phone}`}
                className="inline-flex items-center rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-sm font-bold px-5 py-2.5 transition-colors"
              >
                Call {RESTAURANT_INFO.phoneFormatted}
              </a>
            </div>
          </header>

          {children}

          <section aria-labelledby="how-to-order" className="mt-12 border-t border-stone-200 pt-8 text-sm sm:text-base text-stone-700 leading-relaxed">
            <h2 id="how-to-order" className="text-xl font-serif font-bold text-stone-900 mb-3">
              How to order from Madara, Homagama
            </h2>
            <ul className="list-disc pl-5 space-y-1 mb-3">
              <li>
                Call{" "}
                <a href={`tel:${RESTAURANT_INFO.phone}`} className="underline">
                  {RESTAURANT_INFO.phoneFormatted}
                </a>{" "}
                or{" "}
                <a href={`tel:${RESTAURANT_INFO.secondaryPhone}`} className="underline">
                  {RESTAURANT_INFO.secondaryPhoneFormatted}
                </a>
              </li>
              <li>
                WhatsApp{" "}
                <a href={whatsappHref} className="underline" rel="noopener">
                  {RESTAURANT_INFO.whatsappFormatted}
                </a>
              </li>
              <li>
                Visit us at {RESTAURANT_INFO.address} (
                <a href={RESTAURANT_INFO.googleMapsUrl} className="underline" rel="noopener">
                  get directions
                </a>
                ), on the road between Homagama town and Athurugiriya.
              </li>
            </ul>
            <p>Open daily, 7:00 AM to 10:00 PM. Closed on full moon Poya days.</p>
          </section>

          <nav aria-labelledby="explore-more" className="mt-10 border-t border-stone-200 pt-8">
            <h2 id="explore-more" className="text-xl font-serif font-bold text-stone-900 mb-4">
              More from Madara Restaurant &amp; Catering
            </h2>
            <div className="grid sm:grid-cols-2 gap-6 text-sm">
              <div>
                <h3 className="font-bold text-stone-900 mb-2">Restaurant menu</h3>
                <ul className="space-y-1.5">
                  {DISH_GROUPS.filter((g) => dishGroupPath(g) !== currentPath).map((g) => (
                    <li key={g.slug}>
                      <Link href={dishGroupPath(g)} className="text-amber-700 hover:underline">
                        {g.h1}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <Link href="/menu/" className="text-amber-700 hover:underline">
                      Full food menu &amp; prices
                    </Link>
                  </li>
                </ul>
              </div>
              <div>
                <h3 className="font-bold text-stone-900 mb-2">Event catering</h3>
                <ul className="space-y-1.5">
                  {CATERING_EVENT_PAGES.filter((p) => cateringEventPath(p) !== currentPath).map((p) => (
                    <li key={p.slug}>
                      <Link href={cateringEventPath(p)} className="text-amber-700 hover:underline">
                        {p.h1}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <Link href="/catering/" className="text-amber-700 hover:underline">
                      All catering packages &amp; custom menus
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </nav>
        </div>
      </main>

      <ModernFooter />
      <MobileActionDock />
    </div>
  );
}

export function breadcrumbJsonLd(crumbs: Crumb[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", href: "/" }, ...crumbs].map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: `https://madararestaurant.com${c.href}`,
    })),
  };
}
