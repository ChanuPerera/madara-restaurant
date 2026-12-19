import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  MENU_ITEMS,
  CATERING_PACKAGES,
  MENU_CATEGORIES,
  CATERING_CATEGORIES,
  RESTAURANT_INFO,
  MenuItem,
  CateringPackageDetail,
} from "@/data/restaurantData";
import {
  fetchMenuItemsFromFirebase,
  getProductByIdFromSources,
  getRelatedProductsFromSources,
  UnifiedProduct,
} from "@/services/menuData";
import { getDishFallbackImage, MENU_FALLBACK_IMAGE } from "@/utils/menuUtils";
import ProductDetailClient from "./ProductDetailClient";
import ProductSeoContent from "./ProductSeoContent";
import DishGroupPage, { dishGroupJsonLd } from "./DishGroupPage";
import {
  DISH_GROUPS,
  SITE_URL,
  dishGroupPath,
  getDishGroup,
  getDishGroupForItem,
  getCateringEventPageForCategory,
  cateringEventPath,
} from "@/data/seoPages";

// Short, search-friendly labels for <title> (category display names are too long for SERPs).
const CATERING_SEARCH_LABELS: Record<string, string> = {
  birthday_party: "Party & Corporate Catering",
  bana_alms: "Bana & Dane Catering",
  funeral: "Funeral Catering",
  mala_batha: "Mala Batha Catering",
  custom: "Custom Event Catering",
};

interface PageProps {
  params: Promise<{ id: string }>;
}

// Generate static HTML paths for all food items (from Firebase + static) & catering packages
export async function generateStaticParams() {
  const menuIdsSet = new Set<string>();

  // 1. Add static fallback IDs
  MENU_ITEMS.forEach((item) => menuIdsSet.add(item.id));

  // 2. Add all actual menu items from Firebase
  try {
    const liveItems = await fetchMenuItemsFromFirebase(true);
    if (liveItems && liveItems.length > 0) {
      liveItems.forEach((item) => menuIdsSet.add(item.id));
    }
  } catch (err) {
    console.warn(
      "Could not fetch Firebase items during generateStaticParams:",
      err,
    );
  }

  // 3. Add catering package IDs
  const cateringIds = CATERING_PACKAGES.map((pkg) => pkg.id);
  cateringIds.forEach((id) => menuIdsSet.add(id));

  // 4. Dish-family hub pages (/menu/kottu/ etc.). A hub slug wins over an item id.
  DISH_GROUPS.forEach((g) => menuIdsSet.add(g.slug));

  return Array.from(menuIdsSet).map((id) => ({ id }));
}

async function itemsForGroup(slug: string) {
  const group = getDishGroup(slug);
  if (!group) return null;
  const items = (await fetchMenuItemsFromFirebase()).filter(group.matches);
  return { group, items };
}

// Dynamic SEO Metadata Generation using Firebase actual item data
export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;

  const hub = await itemsForGroup(id);
  if (hub) {
    const url = `${SITE_URL}${dishGroupPath(hub.group)}`;
    return {
      title: hub.group.title,
      description: hub.group.description,
      keywords: hub.group.keywords,
      alternates: { canonical: url },
      openGraph: {
        title: `${hub.group.title} | Madara Restaurant`,
        description: hub.group.description,
        url,
        siteName: "Madara Restaurant & Catering",
        locale: "en_LK",
        type: "website",
      },
      twitter: {
        card: "summary_large_image",
        title: `${hub.group.title} | Madara Restaurant`,
        description: hub.group.description,
      },
    };
  }

  const product = await getProductByIdFromSources(id);

  if (!product) {
    return {
      title: "Menu Item Not Found",
      description:
        "The requested food item or catering package was not found in our menu.",
    };
  }

  const isRest = product.kind === "restaurant";
  const item = product.data;
  const title = isRest
    ? (item as MenuItem).name
    : (item as CateringPackageDetail).packageName;
  const description = isRest
    ? (item as MenuItem).description
    : (item as CateringPackageDetail).tagline;
  const priceText = isRest
    ? `Rs. ${(item as MenuItem).priceLKR.toLocaleString()}/=`
    : (item as CateringPackageDetail).priceDisplay;

  let imageUrl = MENU_FALLBACK_IMAGE;
  if (isRest) {
    const dish = item as MenuItem;
    imageUrl =
      dish.image?.trim() ||
      getDishFallbackImage(dish.category, dish.subCategory);
  } else {
    const cat = CATERING_CATEGORIES.find(
      (c) => c.id === (item as CateringPackageDetail).categoryId,
    );
    if (cat) imageUrl = cat.image;
  }

  // The layout template appends " | Madara Restaurant Homagama" to the <title>.
  const seoTitle = isRest
    ? `${title} – ${priceText.replace("/=", "")} in Homagama`
    : `${title.replace(/^Menu \d+\s*[–-]\s*/, "")} – ${
        CATERING_SEARCH_LABELS[(item as CateringPackageDetail).categoryId] ??
        "Event Catering"
      } Homagama`;
  const ogTitle = `${seoTitle} | Madara Restaurant`;
  const seoDescription = isRest
    ? `${description} ${priceText.replace("/=", "")} at Madara Restaurant, Athurugiriya Rd, Homagama. Dine-in or takeaway, open daily 7am–10pm. Call ${RESTAURANT_INFO.phoneFormatted}.`
    : `${description} ${priceText}. Event catering across Homagama & Colombo. Call or WhatsApp ${RESTAURANT_INFO.phoneFormatted} for a quote.`;

  return {
    title: seoTitle,
    description: seoDescription,
    keywords: [
      title,
      `${title} Homagama`,
      `${product.categoryName} Homagama`,
      "Madara Restaurant Menu",
      "Madara Catering Homagama",
      "Sri Lanka Food Delivery",
    ],
    alternates: {
      canonical: `https://madararestaurant.com/menu/${id}/`,
    },
    // Item pages stay for customers (portion picker, WhatsApp order, share links) but are
    // kept out of Google's index: the dish-family and catering-event hubs rank instead.
    // "follow" keeps the links to those hubs counting.
    robots: { index: false, follow: true },
    openGraph: {
      title: ogTitle,
      description: seoDescription,
      url: `https://madararestaurant.com/menu/${id}/`,
      siteName: "Madara Restaurant & Catering",
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
      locale: "en_LK",
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description: seoDescription,
      images: [imageUrl],
    },
  };
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { id } = await params;

  const hub = await itemsForGroup(id);
  if (hub) {
    return (
      <>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(dishGroupJsonLd(hub.group, hub.items)),
          }}
        />
        <DishGroupPage group={hub.group} items={hub.items} />
      </>
    );
  }

  const product = await getProductByIdFromSources(id);

  if (!product) {
    notFound();
  }

  const isRest = product.kind === "restaurant";
  const item = product.data;
  const title = isRest
    ? (item as MenuItem).name
    : (item as CateringPackageDetail).packageName;
  const description = isRest
    ? (item as MenuItem).description
    : (item as CateringPackageDetail).tagline;
  const priceValue = isRest
    ? (item as MenuItem).priceLKR
    : (item as CateringPackageDetail).pricePerPersonLKR || 0;

  let imageUrl = MENU_FALLBACK_IMAGE;
  if (isRest) {
    imageUrl =
      (item as MenuItem).image?.trim() ||
      getDishFallbackImage(
        (item as MenuItem).category,
        (item as MenuItem).subCategory,
      );
  } else {
    const cat = CATERING_CATEGORIES.find(
      (c) => c.id === (item as CateringPackageDetail).categoryId,
    );
    if (cat) imageUrl = cat.image;
  }

  // The indexable hub page this item belongs to (/menu/kottu/, /catering/dane/, ...).
  const hubLink = (() => {
    if (isRest) {
      const g = getDishGroupForItem(item as MenuItem);
      return g ? { name: g.h1, href: dishGroupPath(g) } : null;
    }
    const e = getCateringEventPageForCategory((item as CateringPackageDetail).categoryId);
    return e ? { name: e.h1, href: cateringEventPath(e) } : null;
  })();

  // Schema.org JSON-LD Structured Data with BreadcrumbList
  const jsonLdGraph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: "https://madararestaurant.com/",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: isRest ? "Food Menu" : "Catering Packages",
            item: isRest
              ? "https://madararestaurant.com/menu/"
              : "https://madararestaurant.com/catering/",
          },
          ...(hubLink
            ? [
                {
                  "@type": "ListItem",
                  position: 3,
                  name: hubLink.name,
                  item: `${SITE_URL}${hubLink.href}`,
                },
              ]
            : []),
          {
            "@type": "ListItem",
            position: hubLink ? 4 : 3,
            name: title,
            item: `https://madararestaurant.com/menu/${id}/`,
          },
        ],
      },
      isRest
        ? {
            "@type": "MenuItem",
            name: title,
            description: description,
            image: imageUrl,
            offers: {
              "@type": "Offer",
              price: priceValue,
              priceCurrency: "LKR",
              availability:
                (item as MenuItem).isAvailable !== false
                  ? "https://schema.org/InStock"
                  : "https://schema.org/OutOfStock",
              url: `https://madararestaurant.com/menu/${id}/`,
            },
            suitableForDiet: (item as MenuItem).isVegetarian
              ? "https://schema.org/VegetarianDiet"
              : undefined,
          }
        : {
            "@type": "Product",
            name: title,
            description: description,
            image: imageUrl,
            brand: {
              "@type": "Brand",
              name: "Madara Catering Services",
            },
            offers: {
              "@type": "Offer",
              price: priceValue,
              priceCurrency: "LKR",
              availability: "https://schema.org/InStock",
              url: `https://madararestaurant.com/menu/${id}/`,
            },
          },
    ],
  };

  // Find related products in the same category (powered by live Firebase menu data)
  const categoryId = isRest
    ? (item as MenuItem).category
    : (item as CateringPackageDetail).categoryId;
  const relatedProducts = await getRelatedProductsFromSources(
    id,
    categoryId,
    product.kind,
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdGraph) }}
      />
      <ProductDetailClient
        product={product}
        relatedProducts={relatedProducts}
      >
        <ProductSeoContent product={product} hubLink={hubLink} />
      </ProductDetailClient>
    </>
  );
}
