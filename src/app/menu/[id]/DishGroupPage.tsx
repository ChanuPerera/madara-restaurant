import React from "react";
import Link from "next/link";
import type { MenuItem } from "@/data/restaurantData";
import { RESTAURANT_INFO } from "@/data/restaurantData";
import { SITE_URL, dishGroupPath, type DishGroup } from "@/data/seoPages";
import HubPageShell, { breadcrumbJsonLd } from "@/components/seo/HubPageShell";

const lkr = (n: number) => `Rs. ${n.toLocaleString("en-LK")}`;

/** Group items by subCategory, keeping the admin's display order. */
function sectionsOf(items: MenuItem[]) {
  const sections = new Map<string, MenuItem[]>();
  for (const item of items) {
    const key = (item.subCategory || "More dishes").replace(/^Side Dishes\s*[—-]\s*/i, "");
    if (!sections.has(key)) sections.set(key, []);
    sections.get(key)!.push(item);
  }
  return Array.from(sections.entries());
}

function priceCells(item: MenuItem) {
  if (item.portions && item.portions.length > 0) {
    return item.portions.map((p) => `${p.size}: ${lkr(p.priceLKR)}`).join(" · ");
  }
  return lkr(item.priceLKR);
}

export function dishGroupJsonLd(group: DishGroup, items: MenuItem[]) {
  const url = `${SITE_URL}${dishGroupPath(group)}`;
  const crumbs = [
    { name: "Food Menu", href: "/menu/" },
    { name: group.h1, href: dishGroupPath(group) },
  ];
  return {
    "@context": "https://schema.org",
    "@graph": [
      breadcrumbJsonLd(crumbs),
      {
        "@type": "Menu",
        "@id": `${url}#menu`,
        name: `${group.h1} – Madara Restaurant`,
        url,
        inLanguage: "en",
        provider: { "@id": `${SITE_URL}/#restaurant` },
        hasMenuSection: sectionsOf(items).map(([name, sectionItems]) => ({
          "@type": "MenuSection",
          name,
          hasMenuItem: sectionItems.map((item) => {
            const prices = item.portions?.length
              ? item.portions.map((p) => p.priceLKR)
              : [item.priceLKR];
            return {
              "@type": "MenuItem",
              name: item.name,
              description: item.description || undefined,
              url: `${SITE_URL}/menu/${item.id}/`,
              suitableForDiet: item.isVegetarian ? "https://schema.org/VegetarianDiet" : undefined,
              offers:
                prices.length > 1
                  ? {
                      "@type": "AggregateOffer",
                      priceCurrency: "LKR",
                      lowPrice: Math.min(...prices),
                      highPrice: Math.max(...prices),
                      offerCount: prices.length,
                    }
                  : { "@type": "Offer", priceCurrency: "LKR", price: prices[0] },
            };
          }),
        })),
      },
    ],
  };
}

export default function DishGroupPage({ group, items }: { group: DishGroup; items: MenuItem[] }) {
  const sections = sectionsOf(items);
  const prices = items.flatMap((i) => (i.portions?.length ? i.portions.map((p) => p.priceLKR) : [i.priceLKR]));
  const from = prices.length ? Math.min(...prices) : null;

  return (
    <HubPageShell
      crumbs={[
        { name: "Food Menu", href: "/menu/" },
        { name: group.h1, href: dishGroupPath(group) },
      ]}
      h1={group.h1}
      h1Si={group.labelSi}
      intro={group.intro}
      currentPath={dishGroupPath(group)}
      whatsappText={`Hi Madara Restaurant, I'd like to order from your ${group.label} menu.`}
    >
      <section aria-labelledby="prices" className="space-y-8">
        <h2 id="prices" className="text-2xl font-serif font-bold text-stone-900">
          {group.label} menu &amp; prices
          {from !== null && (
            <span className="block text-sm font-sans font-semibold text-stone-500 mt-1">
              {items.length} dishes, from {lkr(from)}
            </span>
          )}
        </h2>

        {sections.map(([name, sectionItems]) => (
          <div key={name}>
            {sections.length > 1 && (
              <h3 className="text-lg font-bold text-stone-900 mb-3">{name}</h3>
            )}
            <ul className="divide-y divide-stone-200 rounded-2xl border border-stone-200 bg-white">
              {sectionItems.map((item) => (
                <li key={item.id} className="p-4 sm:flex sm:items-start sm:justify-between gap-6">
                  <div className="min-w-0">
                    <Link
                      href={`/menu/${item.id}/`}
                      className="font-bold text-stone-900 hover:text-amber-700"
                    >
                      {item.name}
                    </Link>
                    {item.sinhalaName && (
                      <span className="ml-2 text-xs text-stone-500">{item.sinhalaName}</span>
                    )}
                    {item.isVegetarian && (
                      <span className="ml-2 text-[10px] font-bold uppercase text-emerald-700">Veg</span>
                    )}
                    {item.description && (
                      <p className="text-sm text-stone-600 mt-1">{item.description}</p>
                    )}
                  </div>
                  <p className="mt-2 sm:mt-0 shrink-0 text-sm font-bold text-stone-900 sm:text-right">
                    {priceCells(item)}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <p className="text-xs text-stone-500">
          S, M and L are small, medium and large portions. Prices in Sri Lankan rupees and may
          change; call {RESTAURANT_INFO.phoneFormatted} to confirm.
        </p>
      </section>
    </HubPageShell>
  );
}
