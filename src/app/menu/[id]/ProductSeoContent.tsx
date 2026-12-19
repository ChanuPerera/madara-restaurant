import React from "react";
import Link from "next/link";
import {
  RESTAURANT_INFO,
  MenuItem,
  CateringPackageDetail,
} from "@/data/restaurantData";
import type { UnifiedProduct } from "@/services/menuData";

/**
 * Server-rendered, crawlable text unique to each menu item / catering package.
 *
 * Search Console reported most /menu/<id>/ pages as "Discovered – currently not indexed":
 * apart from the shared navbar/footer they carried a single sentence of unique text.
 * This block gives each page its own descriptive copy, prices, ordering details and
 * internal links, all built from the item's real data (no invented claims).
 */
const lkr = (n: number) => `Rs. ${n.toLocaleString("en-LK")}`;

const CATEGORY_COPY: Record<string, string> = {
  kottu:
    "Koththu (kottu) is Sri Lanka's favourite street food: freshly made godamba roti chopped on a hot griddle with vegetables, spices and your choice of filling. Ours is made fresh to order.",
  rice:
    "Our rice dishes are wok-fried to order on a high flame, using basmathi or kiri samba rice, and pair well with a devilled side or a portion of chopsuey.",
};

function DishContent({ dish, categoryName }: { dish: MenuItem; categoryName: string }) {
  const portions = dish.portions && dish.portions.length > 0 ? dish.portions : null;
  const categoryCopy = CATEGORY_COPY[dish.category];

  return (
    <>
      <h2 className="text-xl font-serif font-bold text-stone-900 mb-3">
        {dish.name} at Madara Restaurant, Homagama
      </h2>
      <p className="mb-3">
        {dish.description} Order {dish.name}
        {dish.sinhalaName ? ` (${dish.sinhalaName})` : ""} at Madara Restaurant on
        Athurugiriya Road, Homagama, for dine-in or takeaway. It is part of our{" "}
        {categoryName.toLowerCase()} selection
        {dish.subCategory && dish.subCategory !== categoryName ? ` (${dish.subCategory})` : ""}
        {portions ? "" : `, priced at ${lkr(dish.priceLKR)}`}.
      </p>
      {categoryCopy && <p className="mb-3">{categoryCopy}</p>}
      {dish.isVegetarian && (
        <p className="mb-3">This dish is vegetarian.</p>
      )}
      {dish.isByobPairing && (
        <p className="mb-3">
          A popular choice with our BYOB guests: Madara welcomes you to bring your own
          bottle, with zero corkage.
        </p>
      )}

      {portions && (
        <>
          <h3 className="text-base font-bold text-stone-900 mt-5 mb-2">
            {dish.name} prices by portion
          </h3>
          <ul className="list-disc pl-5 mb-3">
            {portions.map((p) => (
              <li key={p.size}>
                {p.label}: {lkr(p.priceLKR)}
              </li>
            ))}
          </ul>
        </>
      )}

      {dish.allergens && dish.allergens.length > 0 && (
        <p className="mb-3">Contains: {dish.allergens.join(", ")}.</p>
      )}
    </>
  );
}

function CateringContent({ pkg }: { pkg: CateringPackageDetail }) {
  return (
    <>
      <h2 className="text-xl font-serif font-bold text-stone-900 mb-3">
        {pkg.packageName}: {pkg.categoryName} catering in Homagama
      </h2>
      <p className="mb-3">
        {pkg.tagline} {pkg.idealFor ? `Ideal for ${pkg.idealFor.replace(/\.$/, "")}.` : ""}{" "}
        Price: {pkg.priceDisplay}
        {pkg.minGuests ? `, for a minimum of ${pkg.minGuests} guests` : ""}. Madara
        Catering prepares every order fresh in our Homagama kitchen and serves events
        in Homagama, Colombo and surrounding areas.
      </p>
    </>
  );
}

export default function ProductSeoContent({
  product,
  hubLink,
}: {
  product: UnifiedProduct;
  /** The indexable hub page this item belongs to, e.g. /menu/kottu/. */
  hubLink?: { name: string; href: string } | null;
}) {
  const isRest = product.kind === "restaurant";
  const name = isRest
    ? (product.data as MenuItem).name
    : (product.data as CateringPackageDetail).packageName;

  return (
    <section
      aria-label={`About ${name}`}
      className="pt-10 pb-10 border-t border-stone-200 text-stone-700 leading-relaxed max-w-3xl"
    >
      {isRest ? (
        <DishContent dish={product.data as MenuItem} categoryName={product.categoryName} />
      ) : (
        <CateringContent pkg={product.data as CateringPackageDetail} />
      )}

      <h3 className="text-base font-bold text-stone-900 mt-5 mb-2">How to order</h3>
      <ul className="list-disc pl-5 mb-3">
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
          <a
            href={`https://wa.me/${RESTAURANT_INFO.whatsappNumber}`}
            className="underline"
            rel="noopener"
          >
            {RESTAURANT_INFO.whatsappFormatted}
          </a>
        </li>
        <li>
          Visit us at {RESTAURANT_INFO.address} (
          <a href={RESTAURANT_INFO.googleMapsUrl} className="underline" rel="noopener">
            directions
          </a>
          )
        </li>
      </ul>
      <p className="mb-3">
        Open daily, 7:00 AM to 10:00 PM. Closed on full moon Poya days.
      </p>
      {hubLink && (
        <p className="mb-3">
          Compare every option and price on our{" "}
          <Link href={hubLink.href} className="underline font-semibold">
            {hubLink.name}
          </Link>{" "}
          page.
        </p>
      )}
      <p>
        See the full{" "}
        <Link href="/menu/" className="underline">
          Madara food menu
        </Link>
        , our{" "}
        <Link href="/catering/" className="underline">
          event catering packages
        </Link>{" "}
        or{" "}
        <Link href="/about/" className="underline">
          more about Madara Restaurant
        </Link>
        .
      </p>
    </section>
  );
}
