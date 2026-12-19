import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CATERING_ADDONS,
  CATERING_CATEGORIES,
  CATERING_PACKAGES,
  RESTAURANT_INFO,
} from "@/data/restaurantData";
import {
  CATERING_EVENT_PAGES,
  SITE_URL,
  cateringEventPath,
  getCateringEventPage,
} from "@/data/seoPages";
import HubPageShell, { breadcrumbJsonLd } from "@/components/seo/HubPageShell";

interface PageProps {
  params: Promise<{ event: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return CATERING_EVENT_PAGES.map((p) => ({ event: p.slug }));
}

function load(slug: string) {
  const page = getCateringEventPage(slug);
  if (!page) return null;
  const category = CATERING_CATEGORIES.find((c) => c.id === page.categoryId);
  const packages = CATERING_PACKAGES.filter((p) => p.categoryId === page.categoryId);
  return { page, category, packages };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { event } = await params;
  const data = load(event);
  if (!data) return {};
  const { page, category } = data;
  const url = `${SITE_URL}${cateringEventPath(page)}`;
  return {
    title: page.title,
    description: page.description,
    keywords: page.keywords,
    alternates: { canonical: url },
    openGraph: {
      title: `${page.title} | Madara Catering`,
      description: page.description,
      url,
      siteName: "Madara Restaurant & Catering",
      images: category ? [{ url: category.image, width: 800, alt: page.h1 }] : undefined,
      locale: "en_LK",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${page.title} | Madara Catering`,
      description: page.description,
      images: category ? [category.image] : undefined,
    },
  };
}

export default async function CateringEventPage({ params }: PageProps) {
  const { event } = await params;
  const data = load(event);
  if (!data) notFound();
  const { page, category, packages } = data;
  const path = cateringEventPath(page);
  const url = `${SITE_URL}${path}`;
  const crumbs = [
    { name: "Catering", href: "/catering/" },
    { name: page.h1, href: path },
  ];
  const minGuests = Math.min(...packages.map((p) => p.minGuests));

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      breadcrumbJsonLd(crumbs),
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name: page.h1,
        serviceType: page.label,
        description: page.description,
        url,
        provider: { "@id": `${SITE_URL}/#restaurant` },
        areaServed: ["Homagama", "Athurugiriya", "Colombo"].map((name) => ({
          "@type": "Place",
          name,
        })),
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: `${page.label} menus`,
          itemListElement: packages.map((pkg) => ({
            "@type": "Offer",
            name: pkg.packageName,
            description: pkg.tagline,
            url: `${SITE_URL}/menu/${pkg.id}/`,
            ...(pkg.pricePerPersonLKR
              ? {
                  priceSpecification: {
                    "@type": "UnitPriceSpecification",
                    price: pkg.pricePerPersonLKR,
                    priceCurrency: "LKR",
                    unitText: "per person",
                  },
                }
              : {}),
            eligibleQuantity: {
              "@type": "QuantitativeValue",
              minValue: pkg.minGuests,
              unitText: "guests",
            },
          })),
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HubPageShell
        crumbs={crumbs}
        h1={page.h1}
        h1Si={category?.sinhalaName ?? page.labelSi}
        intro={page.intro}
        currentPath={path}
        whatsappText={`Hi Madara Catering, I'd like a quote for ${page.label.toLowerCase()}. Date: , Guests: `}
      >
        <section aria-labelledby="menus" className="space-y-6">
          <h2 id="menus" className="text-2xl font-serif font-bold text-stone-900">
            {page.label} menus &amp; prices per person
            <span className="block text-sm font-sans font-semibold text-stone-500 mt-1">
              {packages.length} set menus, minimum {minGuests} guests
            </span>
          </h2>

          {packages.map((pkg) => (
            <article
              key={pkg.id}
              className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6"
            >
              <div className="sm:flex sm:items-start sm:justify-between gap-6">
                <div>
                  <h3 className="text-lg font-bold text-stone-900">
                    <Link href={`/menu/${pkg.id}/`} className="hover:text-amber-700">
                      {pkg.packageName}
                    </Link>
                  </h3>
                  {pkg.sinhalaName && (
                    <p className="text-xs text-stone-500">{pkg.sinhalaName}</p>
                  )}
                  <p className="text-sm text-stone-600 mt-1">{pkg.tagline}</p>
                </div>
                <p className="mt-2 sm:mt-0 shrink-0 text-base font-extrabold text-amber-700 sm:text-right">
                  {pkg.priceDisplay}
                </p>
              </div>

              {pkg.menuSections.map((sec) => (
                <div key={sec.title} className="mt-4">
                  <h4 className="text-xs font-bold uppercase tracking-wide text-stone-500 mb-1.5">
                    {sec.title}
                  </h4>
                  <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-1 text-sm text-stone-700 list-disc pl-5">
                    {sec.items.map((it) => (
                      <li key={it}>{it}</li>
                    ))}
                  </ul>
                </div>
              ))}

              <p className="mt-4 text-xs text-stone-500">
                Ideal for: {pkg.idealFor}. Minimum {pkg.minGuests} guests.
              </p>
            </article>
          ))}
        </section>

        <section aria-labelledby="addons" className="mt-10">
          <h2 id="addons" className="text-xl font-serif font-bold text-stone-900 mb-3">
            Optional add-ons
          </h2>
          <div className="grid sm:grid-cols-3 gap-4 text-sm">
            {CATERING_ADDONS.map((addon) => (
              <div key={addon.id} className="rounded-xl border border-stone-200 bg-white p-4">
                <h3 className="font-bold text-stone-900 mb-2">
                  {addon.title.replace(/^\d+\.\s*/, "")}
                </h3>
                <ul className="space-y-1 text-stone-700">
                  {addon.items.map((it) => (
                    <li key={it.name}>
                      {it.name}: <span className="font-semibold">{it.priceDisplay}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm text-stone-600">
            Need something different? We also build{" "}
            <Link href="/menu/custom-package/" className="text-amber-700 underline">
              fully custom catering menus
            </Link>{" "}
            with no fixed price, around your guest count and budget. Call{" "}
            {RESTAURANT_INFO.phoneFormatted} for a quote.
          </p>
        </section>
      </HubPageShell>
    </>
  );
}
