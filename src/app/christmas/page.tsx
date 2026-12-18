import type { Metadata } from "next";
import ChristmasPageClient from "./ChristmasPageClient";

const URL = "https://madararestaurant.com/christmas/";
const TITLE = "Christmas Eve Offer: 10% Off Your Food Bill";
const DESCRIPTION =
  "Christmas Eve at Madara Restaurant, Homagama. Decorate our online Christmas tree, get your personal code and save 10% on food on 24 December 2026. In store, cash payments only.";
const OG_IMAGE = "https://madararestaurant.com/og/christmas-2026.jpg";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "Christmas offer Homagama",
    "Christmas Eve restaurant Homagama",
    "Christmas food offer Sri Lanka",
    "Madara Restaurant Christmas",
    "restaurant discount Homagama",
    "Athurugiriya Road restaurant offer",
  ],
  alternates: { canonical: URL },
  openGraph: {
    title: "Christmas Eve at Madara: 10% off your food bill",
    description:
      "Hang one decoration on our Christmas tree, get your code and save 10% on food on 24 December. In store, cash only.",
    url: URL,
    siteName: "Madara Restaurant",
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "Madara Restaurant Christmas tree and Christmas Eve offer" }],
    locale: "en_LK",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Christmas Eve at Madara: 10% off your food bill",
    description: "Decorate our Christmas tree, get your code, save 10% on food on 24 December. In store, cash only.",
    images: [OG_IMAGE],
  },
};

export default function ChristmasPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://madararestaurant.com/" },
          { "@type": "ListItem", position: 2, name: "Christmas Eve Offer", item: URL },
        ],
      },
      {
        "@type": "WebPage",
        "@id": URL,
        url: URL,
        name: TITLE,
        description: DESCRIPTION,
        inLanguage: "en-LK",
        datePublished: "2026-12-18",
        primaryImageOfPage: OG_IMAGE,
        about: { "@id": "https://madararestaurant.com/#restaurant" },
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ChristmasPageClient />
    </>
  );
}
