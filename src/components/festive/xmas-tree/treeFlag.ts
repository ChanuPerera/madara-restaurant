import { doc, getDoc } from "firebase/firestore/lite";
import { db } from "@/lib/firebase";
import { XMAS_SEASON, type TreeOrnament } from "@/lib/xmasTree";

/**
 * The tree document `xmas_tree/{season}` holds the decorations and the CMS
 * on/off switch (`enabled`). The section is only shown when `enabled` is true;
 * a missing document, a missing flag or a failed read all count as OFF.
 */
export interface TreeDoc {
  enabled: boolean;
  ornaments: TreeOrnament[];
}

export async function readTreeDoc(): Promise<TreeDoc> {
  const snap = await getDoc(doc(db, "xmas_tree", XMAS_SEASON));
  const data = snap.exists() ? snap.data() : {};
  return {
    enabled: data.enabled === true,
    ornaments: Array.isArray(data.ornaments) ? (data.ornaments as TreeOrnament[]) : [],
  };
}

// The gate's read is reused for the section's first load, so a visitor still
// costs a single document read.
let first: Promise<TreeDoc> | null = null;
export function initialTreeDoc(): Promise<TreeDoc> {
  first ??= readTreeDoc().catch((err) => {
    first = null;
    throw err;
  });
  return first;
}
