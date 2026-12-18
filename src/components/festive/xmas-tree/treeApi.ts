/**
 * Firebase Auth + Firestore calls for the Christmas tree campaign.
 * Imported dynamically by ChristmasTreeSection, so firebase/auth is only
 * downloaded when a visitor scrolls to the tree.
 */
import {
  connectAuthEmulator,
  getAuth,
  GoogleAuthProvider,
  signInWithCredential,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import {
  arrayUnion,
  doc,
  getDoc,
  serverTimestamp,
  Timestamp,
  writeBatch,
} from "firebase/firestore/lite";
import { initializeAppCheck, ReCaptchaV3Provider } from "firebase/app-check";
import { app, db } from "@/lib/firebase";
import { initialTreeDoc, readTreeDoc } from "./treeFlag";
import {
  XMAS_PROMO_EXPIRES_AT,
  XMAS_SEASON,
  firstNameOf,
  generateOrnamentKey,
  generatePromoCode,
  type DecorationId,
  type TreeOrnament,
  type XmasPromo,
} from "@/lib/xmasTree";

// Firebase App Check: Google sign-in and promo writes must come from this website in a real
// browser (reCAPTCHA v3, invisible), not from a script. Loaded only with the tree, so the rest of
// the site doesn't download reCAPTCHA. Turned on by NEXT_PUBLIC_RECAPTCHA_SITE_KEY; see
// docs/security.md for the Firebase console steps (register the key, watch metrics, then enforce).
const APP_CHECK_SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || "";
if (APP_CHECK_SITE_KEY && process.env.FIREBASE_EMULATORS !== "1") {
  if (["localhost", "127.0.0.1"].includes(window.location.hostname)) {
    // Prints a debug token in the console; register it in Firebase → App Check to test locally.
    (self as unknown as Record<string, unknown>).FIREBASE_APPCHECK_DEBUG_TOKEN = true;
  }
  try {
    initializeAppCheck(app, { provider: new ReCaptchaV3Provider(APP_CHECK_SITE_KEY), isTokenAutoRefreshEnabled: true });
  } catch {
    /* already initialised (hot reload) */
  }
}

const auth = getAuth(app);

// Local QA only: `NEXT_PUBLIC_FIREBASE_EMULATORS=1 npm run build` points the tree at the
// Firebase emulators and exposes a fake Google sign-in. The flag is inlined at build
// time, so this whole block is removed from normal (production) builds.
if (process.env.FIREBASE_EMULATORS === "1") {
  connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  (window as unknown as Record<string, unknown>).__xmasTreeQA = {
    signIn: (email: string, name = "Test Customer") =>
      signInWithCredential(
        auth,
        GoogleAuthProvider.credential(JSON.stringify({ sub: email, email, email_verified: true, name })),
      ),
  };
}

export interface TreeUser {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string | null;
  emailVerified: boolean;
}

function toTreeUser(u: User): TreeUser {
  return {
    uid: u.uid,
    email: u.email || "",
    displayName: u.displayName || "",
    photoURL: u.photoURL,
    emailVerified: u.emailVerified,
  };
}

export function watchUser(cb: (u: TreeUser | null) => void): () => void {
  return onAuthStateChanged(auth, (u) => cb(u ? toTreeUser(u) : null));
}

export async function signInWithGoogle(): Promise<TreeUser> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  const cred = await signInWithPopup(auth, provider);
  return toTreeUser(cred.user);
}

export function signOutUser(): Promise<void> {
  return signOut(auth);
}

let usedInitial = false;
/** Fresh read of the tree (decorations + on/off switch), for background refreshes. */
export function refreshTree(): Promise<{ enabled: boolean; ornaments: TreeOrnament[] }> {
  return readTreeDoc();
}

export async function loadTree(): Promise<TreeOrnament[]> {
  const d = usedInitial ? await readTreeDoc() : await initialTreeDoc();
  usedInitial = true;
  return d.ornaments;
}

function promoFromData(d: Record<string, unknown>): XmasPromo {
  const ts = (v: unknown) => (v instanceof Timestamp ? v.toMillis() : null);
  return {
    uid: String(d.uid),
    email: String(d.email),
    name: String(d.name ?? ""),
    code: String(d.code),
    decoration: d.decoration as DecorationId,
    ornamentKey: String(d.ornamentKey ?? ""),
    season: String(d.season),
    status: "active",
    createdAt: ts(d.createdAt),
    expiresAt: ts(d.expiresAt) ?? XMAS_PROMO_EXPIRES_AT,
  };
}

export async function loadMyPromo(uid: string): Promise<XmasPromo | null> {
  const snap = await getDoc(doc(db, "xmas_promos", uid));
  return snap.exists() ? promoFromData(snap.data()) : null;
}

export interface DecorateResult {
  promo: XmasPromo;
  ornament: TreeOrnament;
}

/**
 * Hangs the visitor's decoration and issues their promo code in ONE atomic
 * batch. The security rules only accept the tree append when the promo
 * document is created in the same write, so each Google account can do this
 * exactly once.
 */
export async function decorateTree(
  decoration: DecorationId,
  position: [number, number, number],
  showName: boolean,
): Promise<DecorateResult> {
  const user = auth.currentUser;
  if (!user || !user.email) throw new Error("not-signed-in");

  const ornament: TreeOrnament = {
    k: generateOrnamentKey(),
    t: decoration,
    p: position.map((v) => Math.round(v * 1000) / 1000) as [number, number, number],
    n: showName ? firstNameOf(user.displayName) : "",
  };

  const promoData = {
    uid: user.uid,
    email: user.email,
    name: (user.displayName || "").slice(0, 80),
    code: generatePromoCode(),
    decoration,
    ornamentKey: ornament.k,
    season: XMAS_SEASON,
    status: "active",
    createdAt: serverTimestamp(),
    expiresAt: Timestamp.fromMillis(XMAS_PROMO_EXPIRES_AT),
  };

  const batch = writeBatch(db);
  batch.set(doc(db, "xmas_promos", user.uid), promoData);
  batch.set(doc(db, "xmas_tree", XMAS_SEASON), { ornaments: arrayUnion(ornament) }, { merge: true });
  await batch.commit();

  return {
    ornament,
    promo: {
      ...promoData,
      status: "active",
      createdAt: Date.now(),
      expiresAt: XMAS_PROMO_EXPIRES_AT,
    },
  };
}

/** Maps Firebase errors to a short key the UI can translate. */
export function errorKey(err: unknown): string {
  const code = (err as { code?: string })?.code || "";
  if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") return "cancelled";
  if (code === "auth/popup-blocked") return "popup-blocked";
  if (code === "auth/unauthorized-domain" || code === "auth/operation-not-allowed") return "not-configured";
  if (code === "auth/network-request-failed" || code === "unavailable") return "network";
  if (code === "permission-denied") return "denied";
  return "generic";
}
