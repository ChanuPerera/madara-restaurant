import type { MetadataRoute } from "next";
import { MENU_ITEMS, CATERING_PACKAGES } from "@/data/restaurantData";
import { fetchMenuItemsFromFirebase } from "@/services/menuData";

export const dynamic = "force-static";

/**
 * Date the page content last really changed. Update it when you change page copy,
 * prices or menu items.
 *
 * Do NOT use `new Date()`: that stamps every URL with the deploy time on every build,
 * so Google learns the lastmod values are meaningless and stops using them to decide
 * what to recrawl (slowing down indexing of new/changed pages).
 */
const CONTENT_LAST_UPDATED = new Date("2026-12-11");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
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

  // Collect all unique dish & package IDs (Firebase live + static fallback)
  const allIds = new Set<string>();
  MENU_ITEMS.forEach((item) => allIds.add(item.id));
  CATERING_PACKAGES.forEach((pkg) => allIds.add(pkg.id));

  try {
    const liveItems = await fetchMenuItemsFromFirebase(true);
    if (liveItems && liveItems.length > 0) {
      liveItems.forEach((item) => allIds.add(item.id));
    }
  } catch (err) {
    console.warn("Sitemap: using static menu IDs fallback:", err);
  }

  const dynamicRoutes: MetadataRoute.Sitemap = Array.from(allIds).map((id) => ({
    url: `${baseUrl}/menu/${id}/`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.75,
  }));

  return [...staticRoutes, ...dynamicRoutes];
}
