/**
 * "Decorate the Madara Christmas Tree" campaign – shared constants and types.
 *
 * Flow: a visitor signs in with Google, hangs ONE decoration on the 3D tree,
 * and receives ONE promo code (one per Google account, enforced by Firestore
 * security rules – see Madara-CMS/firestore.rules).
 *
 * Firestore layout
 *   xmas_tree/{season}      public  { ornaments: TreeOrnament[] }   (1 read per visitor)
 *   xmas_promos/{uid}       private { code, email, ... }            (owner + CMS staff only)
 *
 * The rules hard-code the same season id, expiry and code format as below:
 * change them together.
 */

export const XMAS_SEASON = "2026";

/** Promo codes expire at 25 Dec 2026 00:01 Sri Lanka time (UTC+05:30). */
export const XMAS_PROMO_EXPIRES_AT = Date.parse("2026-12-25T00:01:00+05:30"); // 1798137060000

/** Codes can only be used on Christmas Eve, from 24 Dec 00:00 Sri Lanka time. */
export const XMAS_PROMO_VALID_FROM = Date.parse("2026-12-24T00:00:00+05:30");

/** The offer shown on the promo card. Keep in sync with what the counter honours. */
export const XMAS_PROMO_OFFER = {
  en: "10% off your food bill",
  si: "ආහාර බිල්පතෙන් 10% ක වට්ටමක්",
};

export const XMAS_PROMO_TERMS = {
  en: [
    "Valid on 24 December 2026 only, for food purchased when you visit our store and pay in cash.",
    "Cash payments only. Not valid for card or online payments.",
    "Show this code at the counter before you pay.",
    "One code per Google account. Cannot be exchanged for cash.",
    "Expires 25 December 2026, 00:01.",
  ],
  si: [
    "2026 දෙසැම්බර් 24 දින පමණක්, අපගේ අවන්හලට පැමිණ මුදලින් ගෙවා මිලදී ගන්නා ආහාර සඳහා වලංගුයි.",
    "මුදලින් ගෙවීම් සඳහා පමණි. කාඩ්පත් හෝ ඔන්ලයින් ගෙවීම් සඳහා වලංගු නොවේ.",
    "මුදල් ගෙවීමට පෙර කවුන්ටරයේදී මෙම කේතය පෙන්වන්න.",
    "එක් Google ගිණුමකට එක් කේතයක් පමණි. මුදල් සඳහා හුවමාරු කළ නොහැක.",
    "2026 දෙසැම්බර් 25, 00:01 ට කල් ඉකුත් වේ.",
  ],
};

export type DecorationId =
  | "bauble_red"
  | "bauble_gold"
  | "star"
  | "bell"
  | "candy_cane"
  | "snowflake"
  | "heart"
  | "teardrop"
  | "gingerbread"
  | "gift"
  | "gift_tall"
  | "gift_round"
  | "snowman";

export interface DecorationDef {
  id: DecorationId;
  en: string;
  si: string;
  /** "hang" goes on the branches; "ground" sits under the tree. */
  placement: "hang" | "ground";
  /** Swatch colour for the picker. */
  swatch: string;
}

export const DECORATIONS: DecorationDef[] = [
  { id: "bauble_red", en: "Red bauble", si: "රතු බෝලය", placement: "hang", swatch: "#c81e1e" },
  { id: "bauble_gold", en: "Gold bauble", si: "රන් බෝලය", placement: "hang", swatch: "#d4a017" },
  { id: "star", en: "Star", si: "තරුව", placement: "hang", swatch: "#f6c445" },
  { id: "bell", en: "Bell", si: "සීනුව", placement: "hang", swatch: "#c9a227" },
  { id: "candy_cane", en: "Candy cane", si: "කැන්ඩි කේන්", placement: "hang", swatch: "#e11d48" },
  { id: "snowflake", en: "Snowflake", si: "හිම පියල්ල", placement: "hang", swatch: "#bfdbfe" },
  { id: "heart", en: "Heart", si: "හදවත", placement: "hang", swatch: "#d1123f" },
  { id: "teardrop", en: "Glass drop", si: "වීදුරු බිංදුව", placement: "hang", swatch: "#7c3aed" },
  { id: "gingerbread", en: "Gingerbread", si: "ජින්ජර්බ්‍රෙඩ් මිනිසා", placement: "hang", swatch: "#a0612b" },
  { id: "gift", en: "Gift box", si: "තෑගි පෙට්ටිය", placement: "ground", swatch: "#b91c1c" },
  { id: "gift_tall", en: "Tall gift", si: "උස තෑගි පෙට්ටිය", placement: "ground", swatch: "#0f766e" },
  { id: "gift_round", en: "Round gift", si: "වටකුරු තෑග්ග", placement: "ground", swatch: "#be185d" },
  { id: "snowman", en: "Snowman", si: "හිම මිනිසා", placement: "ground", swatch: "#e2e8f0" },
];

export const DECORATION_IDS = DECORATIONS.map((d) => d.id);

/** One decoration on the shared tree (public – no email, no promo code). */
export interface TreeOrnament {
  /** Random id so two identical decorations are still distinct array entries. */
  k: string;
  t: DecorationId;
  /** Tree-local position [x, y, z]. */
  p: [number, number, number];
  /** First name, or "" if the visitor chose not to show it. */
  n: string;
}

/** Bounds the security rules accept for p (tree-local units). */
export const TREE_BOUNDS = { xz: 3, yMin: 0, yMax: 4.5 };

export interface XmasPromo {
  uid: string;
  email: string;
  name: string;
  code: string;
  decoration: DecorationId;
  ornamentKey: string;
  season: string;
  status: "active";
  createdAt: number | null;
  expiresAt: number;
}

// No 0/O, 1/I/L – easy to read out at the counter.
const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

function randomFrom(alphabet: string, length: number): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let out = "";
  for (let i = 0; i < length; i++) out += alphabet[bytes[i] % alphabet.length];
  return out;
}

/** e.g. XMAS26-7KQ4PZ – the rules check this exact format. */
export function generatePromoCode(): string {
  return `XMAS26-${randomFrom(CODE_ALPHABET, 6)}`;
}

export function generateOrnamentKey(): string {
  return randomFrom("abcdefghijkmnpqrstuvwxyz23456789", 10);
}

/** First word of a Google display name, trimmed to what the rules allow. */
export function firstNameOf(displayName: string | null | undefined): string {
  const first = (displayName || "").trim().split(/\s+/)[0] || "";
  return first.slice(0, 16);
}

export type CampaignPhase = "open" | "closed";

/** Decorating (and issuing codes) stops when the codes expire. */
export function campaignPhase(now: number): CampaignPhase {
  return now < XMAS_PROMO_EXPIRES_AT ? "open" : "closed";
}
