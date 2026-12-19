import type { MetadataRoute } from "next";
import {
  CATERING_EVENT_PAGES,
  DISH_GROUPS,
  cateringEventPath,
  dishGroupPath,
} from "@/data/seoPages";

export const dynamic = "force-static";

/**
 * Date the page content last really changed. Update it when you change page copy,
 * prices or menu items.
 *
 * Do NOT use `new Date()`: that stamps every URL with the deploy time on every build,
 * so Google learns the lastmod values are meaningless and stops using them to decide
 * what to recrawl (slowing down indexing of new/changed pages).
 */
const CONTENT_LAST_UPDATED = new Date("2026-12-19");

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://madararestaurant.com";
  const now = CONTENT_LAST_UPDATED;

  // Core Landing and Pillar Pages
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/catering/`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${baseUrl}/menu/`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      // Seasonal: remove after the Christmas offer (or redirect /christmas/ to /).
      url: `${baseUrl}/christmas/`,
      lastModified: new Date("2026-12-18"),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/careers/`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/about/`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];

  // Dish-family and catering-event hubs. Per-item pages (/menu/<id>/) are deliberately
  // left out: they are `noindex` (see src/data/seoPages.ts for why).
  const hubRoutes: MetadataRoute.Sitemap = [
    ...DISH_GROUPS.map((g) => ({
      url: `${baseUrl}${dishGroupPath(g)}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
    ...CATERING_EVENT_PAGES.map((p) => ({
      url: `${baseUrl}${cateringEventPath(p)}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.9,
    })),
  ];

  return [...staticRoutes, ...hubRoutes];
}
