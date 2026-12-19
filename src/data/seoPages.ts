import type { MenuItem } from "@/data/restaurantData";

/**
 * Indexable "hub" pages that replace the ~70 thin per-item pages in Google's index.
 *
 * Search Console (Dec 2026) showed 58 of 79 URLs as "Discovered – currently not indexed":
 * Google would not spend crawl budget on many near-identical pages (6 fried rice variants,
 * 7 kottu variants, single side dishes). These hubs bundle each dish family / catering event
 * into one page with every variant and price, matching what people actually search for
 * ("kottu homagama", "dane catering homagama").
 *
 * Per-item pages (/menu/<id>/) stay live for customers (portion picker, WhatsApp order,
 * sharing) but are `noindex, follow` and left out of the sitemap.
 *
 * Membership is derived from the item's `category` / `subCategory` (Firebase fields), so
 * items added in the admin later land on the right hub without code changes.
 */

export const SITE_URL = "https://madararestaurant.com";

export interface DishGroup {
  slug: string;
  /** Short label for nav/footer links. */
  label: string;
  labelSi: string;
  /** <title> (the layout template appends " | Madara Restaurant Homagama"). */
  title: string;
  description: string;
  h1: string;
  intro: string[];
  keywords: string[];
  matches: (item: MenuItem) => boolean;
}

const isSeafoodSide = (item: MenuItem) =>
  item.category === "other" && /Side Dishes\s*[—-]\s*(Fish|Seafood)/i.test(item.subCategory ?? "");

export const DISH_GROUPS: DishGroup[] = [
  {
    slug: "kottu",
    label: "Kottu & Cheese Kottu",
    labelSi: "කොත්තු",
    title: "Kottu & Cheese Kottu in Homagama – Menu & Prices",
    description:
      "Chicken, egg, seafood, dolphin and cheese kottu (koththu) made fresh to order at Madara Restaurant, Athurugiriya Rd, Homagama. Small, medium & large portions. Open daily 7am–10pm.",
    h1: "Kottu & Cheese Kottu in Homagama",
    intro: [
      "Koththu (kottu) is Sri Lanka's favourite street food: freshly made godamba roti chopped on a hot griddle with vegetables, spices and your choice of filling. At Madara Restaurant on Athurugiriya Road, Homagama, every kottu is made to order for dine-in or takeaway.",
      "Choose from vegetable, egg, chicken, seafood and dolphin kottu, or go for a rich cheese kottu with chicken or seafood. Every kottu comes in small, medium and large portions, so there is a size for one person or for sharing.",
    ],
    keywords: [
      "kottu homagama",
      "cheese kottu homagama",
      "koththu near me",
      "chicken kottu price",
      "dolphin kottu homagama",
    ],
    matches: (item) => item.category === "kottu",
  },
  {
    slug: "fried-rice",
    label: "Fried Rice & Chopsy Rice",
    labelSi: "ෆ්‍රයිඩ් රයිස්",
    title: "Fried Rice in Homagama – Basmathi, Kiri Samba, Chopsy & Nasi Goreng",
    description:
      "Chicken, egg, seafood, mix and vegetable fried rice with basmathi or kiri samba, nasi goreng, chopsy rice and the Madara Special Fried Rice. Prices for every portion. Athurugiriya Rd, Homagama.",
    h1: "Fried Rice & Chopsy Rice in Homagama",
    intro: [
      "Our rice dishes are wok-fried to order on a high flame at Madara Restaurant, Athurugiriya Road, Homagama. Pick basmathi or kiri samba rice, then your filling: vegetable, egg, chicken, seafood or mix. Nasi goreng, chopsy rice and our Madara Special Fried Rice complete the menu.",
      "Most fried rice comes in small, medium and large portions, which makes it easy to order for one person, a family table or a takeaway for the whole house.",
    ],
    keywords: [
      "fried rice homagama",
      "best fried rice homagama",
      "nasi goreng homagama",
      "chopsy rice homagama",
      "kiri samba fried rice",
    ],
    matches: (item) => item.category === "rice",
  },
  {
    slug: "seafood",
    label: "Seafood & Fish Dishes",
    labelSi: "මුහුදු ආහාර",
    title: "Seafood & Fish Dishes in Homagama – Prawns, Cuttlefish & Handallo",
    description:
      "Hot butter cuttlefish, devilled prawns, hot butter prawns, prawn stew, hot garlic fish, devilled fish and fried handallo at Madara Restaurant, Homagama. BYOB with zero corkage.",
    h1: "Seafood & Fish Dishes in Homagama",
    intro: [
      "Madara Restaurant's seafood dishes are cooked to order in our Homagama kitchen: hot butter cuttlefish, hot butter prawns, devilled prawns and prawn stew, plus fried, devilled and hot garlic fish and whole fried handallo.",
      "They are made for sharing, and a favourite with our BYOB guests: Madara welcomes you to bring your own bottle, with zero corkage.",
    ],
    keywords: [
      "seafood restaurant homagama",
      "hot butter cuttlefish homagama",
      "devilled prawns homagama",
      "fried handallo",
      "byob homagama",
    ],
    matches: isSeafoodSide,
  },
  {
    slug: "side-dishes",
    label: "Devilled Dishes & Sides",
    labelSi: "අතුරු පස",
    title: "Devilled Chicken, Pork, Mix Grill & Side Dishes in Homagama",
    description:
      "Chicken devel, devilled pork, black pork curry, mix grill platters, omelettes, hot butter mushroom, tempura and fries at Madara Restaurant, Homagama. Ideal BYOB bites, zero corkage.",
    h1: "Devilled Dishes, Mix Grill & Sides in Homagama",
    intro: [
      "Pair your rice or kottu with a side, or order a few to share: chicken devel, chilli chicken with cashew, devilled and fried pork, black pork curry, our loaded mix grill platters, omelettes and vegetable sides like hot butter mushroom, tempura and french fries.",
      "These are the dishes our BYOB guests order most. Madara Restaurant on Athurugiriya Road, Homagama welcomes you to bring your own bottle, with zero corkage.",
    ],
    keywords: [
      "chicken devel homagama",
      "devilled pork homagama",
      "mix grill homagama",
      "byob bites homagama",
      "hot butter mushroom",
    ],
    matches: (item) =>
      item.category !== "rice" && item.category !== "kottu" && !isSeafoodSide(item),
  },
];

export interface CateringEventPage {
  slug: string;
  /** CATERING_CATEGORIES id. */
  categoryId: string;
  label: string;
  labelSi: string;
  title: string;
  description: string;
  h1: string;
  intro: string[];
  keywords: string[];
}

export const CATERING_EVENT_PAGES: CateringEventPage[] = [
  {
    slug: "dane",
    categoryId: "bana_alms",
    label: "Dane & Bana Catering",
    labelSi: "දාන / බණ කේටරින්",
    title: "Dane & Bana Catering in Homagama – Alms Giving Menus & Prices",
    description:
      "Dane and bana catering (දානමය පිංකම්) for alms givings, Sanghika dane and bana sermons, from Rs. 700 per person. Full menus and prices. Madara Catering, Homagama. Call 070 453 5815.",
    h1: "Dane & Bana Catering in Homagama",
    intro: [
      "Madara Catering prepares dane and bana meals (දානමය පිංකම්) for alms givings, Sanghika dane, evening bana sermons, and 3-month and 1-year memorial dane, cooked fresh in our Homagama kitchen with care and cleanliness.",
      "Choose a set menu below, priced per person, or ask us to build a custom dane menu around your guest count and budget. Pre-booked dane orders can be arranged for Poya days.",
    ],
    keywords: [
      "dane catering homagama",
      "alms giving catering",
      "bana catering homagama",
      "dane menu price sri lanka",
      "sanghika dane catering",
    ],
  },
  {
    slug: "funeral",
    categoryId: "funeral",
    label: "Funeral Catering",
    labelSi: "අවමංගල්‍ය කේටරින්",
    title: "Funeral Catering in Homagama – Menus & Prices per Person",
    description:
      "Funeral and memorial catering in Homagama from Rs. 550 per person: traditional and chicken menus for funeral houses and wakes. Punctual, dignified service. Call 070 453 5815.",
    h1: "Funeral Catering in Homagama",
    intro: [
      "When a family is grieving, meals for visitors should be one less thing to worry about. Madara Catering provides comforting, punctual catering for funeral houses, wakes and memorial gatherings in Homagama and nearby areas.",
      "Pick one of our set funeral menus below, priced per person, or call us and we will plan the food around the number of guests and days.",
    ],
    keywords: [
      "funeral catering homagama",
      "funeral house food catering",
      "funeral menu price per person",
      "memorial catering sri lanka",
    ],
  },
  {
    slug: "mala-batha",
    categoryId: "mala_batha",
    label: "Mala Batha Catering",
    labelSi: "මල බත කේටරින්",
    title: "Mala Batha Catering in Homagama – Menus & Prices",
    description:
      "Traditional mala batha (මල බත) catering in Homagama from Rs. 490 per person, with katta karawala, wattakka and rice. Basic and special menus. Call 070 453 5815.",
    h1: "Mala Batha Catering in Homagama",
    intro: [
      "Mala batha (මල බත) is the traditional meal served to family and helpers after a funeral. Madara Catering prepares it respectfully in our Homagama kitchen, with dishes like katta karawala and wattakka curry.",
      "Choose the basic or special menu below, priced per person, or contact us for a custom menu.",
    ],
    keywords: [
      "mala batha catering",
      "mala batha menu",
      "mala batha homagama",
      "post funeral catering sri lanka",
    ],
  },
  {
    slug: "party",
    categoryId: "birthday_party",
    label: "Birthday & Party Catering",
    labelSi: "උපන්දින / සාද කේටරින්",
    title: "Birthday, Party & Corporate Catering in Homagama – Menus & Prices",
    description:
      "Birthday party, office and small party catering in Homagama from Rs. 800 per person: classic, special and Sri Lankan menus with fried rice, chicken devel and more. Call 070 453 5815.",
    h1: "Birthday, Party & Corporate Catering in Homagama",
    intro: [
      "From a birthday at home to an office get-together, Madara Catering delivers party food cooked fresh in our Homagama kitchen: fried rice, chicken devel, fish cutlets, chopsy and traditional Sri Lankan dishes.",
      "Pick a set party menu below, priced per person, and add a buffet setup, welcome drinks or desserts if you need them.",
    ],
    keywords: [
      "birthday catering homagama",
      "party catering packages homagama",
      "corporate catering homagama",
      "party food catering sri lanka",
    ],
  },
];

export const getDishGroup = (slug: string) => DISH_GROUPS.find((g) => g.slug === slug);
export const getDishGroupForItem = (item: MenuItem) => DISH_GROUPS.find((g) => g.matches(item));
export const getCateringEventPage = (slug: string) =>
  CATERING_EVENT_PAGES.find((p) => p.slug === slug);
export const getCateringEventPageForCategory = (categoryId: string) =>
  CATERING_EVENT_PAGES.find((p) => p.categoryId === categoryId);

export const dishGroupPath = (g: { slug: string }) => `/menu/${g.slug}/`;
export const cateringEventPath = (p: { slug: string }) => `/catering/${p.slug}/`;
