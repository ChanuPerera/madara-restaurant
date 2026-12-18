"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Copy, Gift, Loader2, LogOut, MousePointerClick, RotateCcw, Sparkles, TreePine } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { festiveNow, prefersReducedMotion } from "@/lib/festive";
import {
  DECORATIONS,
  XMAS_PROMO_OFFER,
  XMAS_PROMO_TERMS,
  campaignPhase,
  type DecorationId,
  type TreeOrnament,
  type XmasPromo,
} from "@/lib/xmasTree";
import { useFestive } from "../useFestive";
import WinterScene, { WinterLand } from "./WinterScene";
import type { TreeScene as TreeSceneType } from "./TreeScene";
import type { TreeUser } from "./treeApi";

type Api = typeof import("./treeApi");
type SceneModule = typeof import("./TreeScene");
type Vec3 = [number, number, number];

type Step = "loading" | "signedOut" | "checking" | "choose" | "place" | "saving" | "done" | "closed";

/**
 * "Decorate our Christmas tree": sign in with Google, hang one decoration on
 * the shared 3D tree, get a Christmas Eve promo code. Rendered only during the
 * festive season; three.js and Firebase Auth load only when the section is
 * about to scroll into view.
 */
export default function ChristmasTreeSection() {
  const festive = useFestive();
  if (!festive) return null;
  return <TreeSectionInner />;
}

const T = {
  eyebrow: { en: "Christmas at Madara", si: "මඩාර නත්තල" },
  title: { en: "Decorate our Christmas tree", si: "අපේ නත්තල් ගස සරසන්න" },
  lead: {
    en: "Hang one decoration on the Madara tree and we'll send you a Christmas Eve treat.",
    si: "මඩාර නත්තල් ගසට එක් සැරසිල්ලක් එල්ලා නත්තල් පෙර දින තෑග්ගක් ලබා ගන්න.",
  },
  count: { en: "decorations so far", si: "සැරසිලි දැනටමත්" },
  steps: {
    en: ["Sign in with your Google account", "Pick one decoration", "Hang it on the tree and get your code"],
    si: ["ඔබගේ Google ගිණුමෙන් පිවිසෙන්න", "එක් සැරසිල්ලක් තෝරන්න", "ගසේ එල්ලා ඔබේ කේතය ලබා ගන්න"],
  },
  google: { en: "Continue with Google", si: "Google සමඟ ඉදිරියට" },
  oncePer: { en: "One decoration and one code per Google account.", si: "එක් Google ගිණුමකට එක් සැරසිල්ලක් සහ එක් කේතයක්." },
  // Required when the reCAPTCHA badge is hidden (globals.css).
  recaptcha: {
    en: "Protected by reCAPTCHA. Google's Privacy Policy and Terms apply.",
    si: "reCAPTCHA මගින් ආරක්ෂිතයි. Google හි රහස්‍යතා ප්‍රතිපත්තිය සහ නියම අදාළ වේ.",
  },
  hello: { en: "Hi", si: "ආයුබෝවන්" },
  pick: { en: "Pick your decoration", si: "ඔබේ සැරසිල්ල තෝරන්න" },
  onTree: { en: "On the tree", si: "ගසේ එල්ලන්න" },
  underTree: { en: "Under the tree", si: "ගස යට තබන්න" },
  showName: { en: "Show my first name on the tree", si: "මගේ මුල් නම ගසේ පෙන්වන්න" },
  tapTree: { en: "Tap a spot on the tree to hang it.", si: "එය එල්ලීමට ගසේ ස්ථානයක් තට්ටු කරන්න." },
  tapGround: { en: "Tap the snow under the tree to place it.", si: "එය තැබීමට ගස යට හිම මත තට්ටු කරන්න." },
  dragHint: { en: "Drag sideways to turn the tree.", si: "ගස කරකැවීමට පැත්තට අදින්න." },
  hangHere: { en: "Hang it here", si: "මෙහි එල්ලන්න" },
  placeHere: { en: "Place it here", si: "මෙහි තබන්න" },
  another: { en: "Choose another spot", si: "වෙනත් ස්ථානයක්" },
  change: { en: "Change decoration", si: "සැරසිල්ල වෙනස් කරන්න" },
  saving: { en: "Hanging your decoration…", si: "ඔබේ සැරසිල්ල එල්ලමින්…" },
  thanks: { en: "Thank you for decorating our tree!", si: "අපේ ගස සැරසීමට ස්තූතියි!" },
  yourCode: { en: "Your Christmas Eve code", si: "ඔබේ නත්තල් පෙර දින කේතය" },
  copy: { en: "Copy", si: "පිටපත්" },
  copied: { en: "Copied", si: "පිටපත් විය" },
  signOut: { en: "Sign out", si: "ඉවත් වන්න" },
  closed: {
    en: "Decorating has closed for this year. Thank you to everyone who hung a decoration!",
    si: "මෙම වසර සඳහා සැරසීම අවසන්. සැරසිලි එල්ලූ සැමට ස්තූතියි!",
  },
  noWebgl: {
    en: "Your browser can't show the 3D tree, so we'll hang your decoration in a lucky spot for you.",
    si: "ඔබගේ බ්‍රවුසරයට 3D ගස පෙන්විය නොහැක, එබැවින් ඔබේ සැරසිල්ල අපි වාසනාවන්ත ස්ථානයක එල්ලන්නෙමු.",
  },
  hangForMe: { en: "Hang it for me", si: "මා වෙනුවෙන් එල්ලන්න" },
  from: { en: "From", si: "එවූයේ" },
  errors: {
    cancelled: { en: "Sign-in was cancelled.", si: "පිවිසීම අවලංගු විය." },
    "popup-blocked": {
      en: "Your browser blocked the Google sign-in window. Please allow pop-ups and try again.",
      si: "ඔබගේ බ්‍රවුසරය Google පිවිසුම් කවුළුව අවහිර කළා. pop-ups වලට ඉඩ දී නැවත උත්සාහ කරන්න.",
    },
    "not-configured": {
      en: "Google sign-in isn't available right now. Please try again later.",
      si: "Google පිවිසුම දැනට ලබා ගත නොහැක. පසුව නැවත උත්සාහ කරන්න.",
    },
    network: { en: "You seem to be offline. Please check your connection.", si: "ඔබ offline බව පෙනේ. සම්බන්ධතාවය පරීක්ෂා කරන්න." },
    denied: {
      en: "We couldn't save that. This account may already have a code, or decorating has closed.",
      si: "එය සුරැකිය නොහැකි විය. මෙම ගිණුමට දැනටමත් කේතයක් තිබිය හැක, නැතහොත් සැරසීම අවසන්.",
    },
    unverified: {
      en: "Please use a Google account with a verified email address.",
      si: "කරුණාකර තහවුරු කළ ඊමේල් ලිපිනයක් සහිත Google ගිණුමක් භාවිතා කරන්න.",
    },
    generic: { en: "Something went wrong. Please try again.", si: "යමක් වැරදී ඇත. නැවත උත්සාහ කරන්න." },
  } as Record<string, { en: string; si: string }>,
};

function DecorationIcon({ id, className = "" }: { id: DecorationId; className?: string }) {
  const common = { className, viewBox: "0 0 40 40", "aria-hidden": true } as const;
  switch (id) {
    case "bauble_red":
    case "bauble_gold": {
      const fill = id === "bauble_red" ? "#c81e1e" : "#d4a017";
      return (
        <svg {...common}>
          <rect x="17" y="5" width="6" height="5" rx="1" fill={id === "bauble_red" ? "#d4a017" : "#cbd5e1"} />
          <circle cx="20" cy="22" r="12" fill={fill} />
          <ellipse cx="15.5" cy="17.5" rx="3.5" ry="2.2" fill="#fff" opacity="0.45" />
        </svg>
      );
    }
    case "star":
      return (
        <svg {...common}>
          <path d="M20 4l4.7 10 10.8 1.2-8 7.4 2.2 10.7L20 27.9 10.3 33.3l2.2-10.7-8-7.4L15.3 14z" fill="#f6c445" stroke="#d99a00" strokeWidth="1.2" />
        </svg>
      );
    case "bell":
      return (
        <svg {...common}>
          <path d="M20 6c-5.5 0-9 4.4-9 10v6.5L7.5 29h25L29 22.5V16c0-5.6-3.5-10-9-10z" fill="#c9a227" />
          <circle cx="20" cy="31.5" r="3" fill="#94a3b8" />
          <path d="M14 13.5c1-2.5 3-4 5-4.2" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" opacity="0.5" fill="none" />
        </svg>
      );
    case "candy_cane":
      return (
        <svg {...common}>
          <path d="M16 36V14a6 6 0 0112 0v2" stroke="#fff" strokeWidth="6" strokeLinecap="round" fill="none" />
          <path d="M16 36V14a6 6 0 0112 0v2" stroke="#e11d48" strokeWidth="6" strokeLinecap="round" strokeDasharray="3.2 3.2" fill="none" />
        </svg>
      );
    case "gift":
      return (
        <svg {...common}>
          <rect x="7" y="16" width="26" height="19" rx="2" fill="#b91c1c" />
          <rect x="5.5" y="12" width="29" height="6" rx="1.5" fill="#dc2626" />
          <rect x="18" y="12" width="4" height="23" fill="#f4c542" />
          <path d="M20 12c-3-6-9-6-8-2s8 2 8 2zm0 0c3-6 9-6 8-2s-8 2-8 2z" fill="#f4c542" />
        </svg>
      );
    case "snowflake":
      return (
        <svg {...common}>
          <g stroke="#60a5fa" strokeWidth="2.6" strokeLinecap="round">
            {[0, 60, 120].map((r) => (
              <g key={r} transform={`rotate(${r} 20 20)`}>
                <path d="M20 5v30M20 10l-4-3M20 10l4-3M20 30l-4 3M20 30l4 3" />
              </g>
            ))}
          </g>
          <circle cx="20" cy="20" r="2.6" fill="#bfdbfe" />
        </svg>
      );
    case "heart":
      return (
        <svg {...common}>
          <rect x="18" y="4" width="4" height="4" rx="1" fill="#d4a017" />
          <path d="M20 34S6 25.5 6 16.5C6 12 9.4 9 13 9c3 0 5.4 1.8 7 4.2C21.6 10.8 24 9 27 9c3.6 0 7 3 7 7.5C34 25.5 20 34 20 34z" fill="#d1123f" />
          <ellipse cx="13.5" cy="15" rx="3" ry="2" fill="#fff" opacity="0.4" />
        </svg>
      );
    case "teardrop":
      return (
        <svg {...common}>
          <rect x="17" y="4" width="6" height="5" rx="1" fill="#d4a017" />
          <path d="M20 37c-5-4-9-10-9-16 0-6 4-11 9-12 5 1 9 6 9 12 0 6-4 12-9 16z" fill="#7c3aed" />
          <ellipse cx="16.5" cy="19" rx="2.2" ry="4" fill="#fff" opacity="0.35" />
        </svg>
      );
    case "gingerbread":
      return (
        <svg {...common}>
          <path
            d="M20 4a6 6 0 016 6 6 6 0 01-2 4.4h5.5a3 3 0 010 6H26v3.6l4 7.5a3 3 0 01-5.3 2.8L20 30.5l-4.7 3.8a3 3 0 01-5.3-2.8l4-7.5v-3.6h-3.5a3 3 0 010-6H16A6 6 0 0114 10a6 6 0 016-6z"
            fill="#a0612b"
          />
          <circle cx="17.8" cy="9.5" r="1.1" fill="#fff" />
          <circle cx="22.2" cy="9.5" r="1.1" fill="#fff" />
          <circle cx="20" cy="19" r="1.3" fill="#fff" />
          <circle cx="20" cy="23.5" r="1.3" fill="#fff" />
        </svg>
      );
    case "gift_tall":
      return (
        <svg {...common}>
          <rect x="12" y="10" width="16" height="26" rx="1.5" fill="#0f766e" />
          <rect x="18.2" y="10" width="3.6" height="26" fill="#e5e7eb" />
          <path d="M20 10c-3-5-8-5-7-1.5S20 10 20 10zm0 0c3-5 8-5 7-1.5S20 10 20 10z" fill="#e5e7eb" />
        </svg>
      );
    case "gift_round":
      return (
        <svg {...common}>
          <path d="M8 17v12c0 2.8 5.4 5 12 5s12-2.2 12-5V17" fill="#be185d" />
          <path d="M8 23.5c0 2.8 5.4 5 12 5s12-2.2 12-5v3c0 2.8-5.4 5-12 5s-12-2.2-12-5z" fill="#f4c542" />
          <ellipse cx="20" cy="16" rx="13" ry="5" fill="#f4c542" />
          <path d="M20 14c-3-5-8-5-7-1.5S20 14 20 14zm0 0c3-5 8-5 7-1.5S20 14 20 14z" fill="#eab308" />
        </svg>
      );
    case "snowman":
      return (
        <svg {...common}>
          <circle cx="20" cy="29" r="8" fill="#f8fafc" stroke="#cbd5e1" />
          <circle cx="20" cy="17" r="5.5" fill="#f8fafc" stroke="#cbd5e1" />
          <rect x="14" y="10" width="12" height="2" rx="1" fill="#1f2937" />
          <rect x="16.5" y="4" width="7" height="7" rx="1" fill="#1f2937" />
          <path d="M20 17.5l5 1.2-5 .8z" fill="#f97316" />
          <circle cx="18" cy="15.8" r="0.9" fill="#1f2937" />
          <circle cx="22" cy="15.8" r="0.9" fill="#1f2937" />
          <path d="M14.8 21.5h10.4" stroke="#dc2626" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
  }
}

function GoogleG() {
  return (
    <svg viewBox="0 0 48 48" className="w-5 h-5" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

function TreeSectionInner() {
  const { language } = useLanguage();
  const lang: "en" | "si" = language === "si" ? "si" : "en";
  const t = (k: { en: string; si: string }) => k[lang];

  const sectionRef = useRef<HTMLElement>(null);

  // Shareable link: madararestaurant.com/#christmas-tree. The section mounts after
  // the page loads, so the browser's own jump to the #hash misses it; scroll here
  // once it exists, and again after late layout shifts above it (images, fonts).
  useEffect(() => {
    if (window.location.hash !== "#christmas-tree") return;
    const go = () =>
      sectionRef.current?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
    let cancelled = false;
    const stop = () => (cancelled = true);
    window.addEventListener("wheel", stop, { once: true, passive: true });
    window.addEventListener("touchstart", stop, { once: true, passive: true });
    const timers = [80, 700, 1600].map((ms) => window.setTimeout(() => !cancelled && go(), ms));
    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
    };
  }, []);
  const stageRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<TreeSceneType | null>(null);
  const apiRef = useRef<Api | null>(null);
  const sceneModRef = useRef<SceneModule | null>(null);

  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const [switchedOff, setSwitchedOff] = useState(false);
  const [webgl, setWebgl] = useState(true);
  const [ornaments, setOrnaments] = useState<TreeOrnament[]>([]);
  const [user, setUser] = useState<TreeUser | null>(null);
  const [promo, setPromo] = useState<XmasPromo | null>(null);
  const [step, setStep] = useState<Step>("loading");
  const [choice, setChoice] = useState<DecorationId | null>(null);
  const [spot, setSpot] = useState<Vec3 | null>(null);
  const [showName, setShowName] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [tip, setTip] = useState<{ name: string; x: number; y: number } | null>(null);

  const closed = campaignPhase(festiveNow()) === "closed";

  // 1. Start loading the heavy parts shortly before the section is on screen.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // 2. Load three.js scene + Firebase in parallel.
  useEffect(() => {
    if (!near) return;
    let cancelled = false;
    let unwatch: (() => void) | undefined;

    Promise.all([import("./TreeScene"), import("./treeApi")])
      .then(([sceneMod, api]) => {
        if (cancelled) return;
        sceneModRef.current = sceneMod;
        apiRef.current = api;

        if (stageRef.current) {
          try {
            sceneRef.current = new sceneMod.TreeScene(stageRef.current, {
              mobile: window.matchMedia("(max-width: 767px)").matches,
              reducedMotion: prefersReducedMotion(),
              onPick: (pos) => setSpot(pos),
              onHover: (name, x, y) => {
                const r = stageRef.current?.getBoundingClientRect();
                setTip(name && r ? { name, x: x - r.left, y: y - r.top } : null);
              },
            });
          } catch (err) {
            console.warn("3D tree unavailable:", err);
            setWebgl(false);
          }
        }

        api
          .loadTree()
          .then((list) => !cancelled && setOrnaments(list))
          .catch((err) => console.warn("Could not load the tree:", err));

        unwatch = api.watchUser((u) => {
          if (cancelled) return;
          setUser(u);
        });
        setReady(true);
      })
      .catch((err) => {
        console.warn("Christmas tree failed to load:", err);
        setWebgl(false);
        setReady(true);
      });

    return () => {
      cancelled = true;
      unwatch?.();
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, [near]);

  // 2b. Quietly pick up other visitors' decorations (and the CMS switch) without a reload:
  // re-read the tree every 20 s while the section is on screen and the tab is visible.
  useEffect(() => {
    if (!ready) return;
    const section = sectionRef.current;
    let onScreen = false;
    let busy = false;
    const sameList = (a: TreeOrnament[], b: TreeOrnament[]) =>
      a.length === b.length && a.every((o, i) => o.k === b[i]?.k && o.n === b[i]?.n);
    const refresh = async () => {
      if (busy || !onScreen || document.visibilityState !== "visible" || !apiRef.current) return;
      busy = true;
      try {
        const d = await apiRef.current.refreshTree();
        if (!d.enabled) setSwitchedOff(true);
        setOrnaments((cur) => (sameList(cur, d.ornaments) ? cur : d.ornaments));
      } catch {
        /* offline or blocked: try again next tick */
      } finally {
        busy = false;
      }
    };
    const io = new IntersectionObserver(([e]) => {
      const was = onScreen;
      onScreen = e.isIntersecting;
      if (onScreen && !was) void refresh();
    });
    if (section) io.observe(section);
    const onVis = () => void refresh();
    document.addEventListener("visibilitychange", onVis);
    const timer = window.setInterval(refresh, 20000);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.clearInterval(timer);
    };
  }, [ready]);

  // 3. Keep the 3D tree in sync with the decorations list.
  useEffect(() => {
    sceneRef.current?.setOrnaments(ornaments, promo?.ornamentKey ?? null);
  }, [ornaments, promo, ready]);

  // 4. Work out which step to show.
  useEffect(() => {
    if (!ready) return;
    if (!user) {
      setPromo(null);
      setStep(closed ? "closed" : "signedOut");
      return;
    }
    let cancelled = false;
    setStep("checking");
    apiRef.current
      ?.loadMyPromo(user.uid)
      .then((p) => {
        if (cancelled) return;
        setPromo(p);
        setStep(p ? "done" : closed ? "closed" : "choose");
      })
      .catch((err) => {
        if (cancelled) return;
        console.warn("Could not load promo:", err);
        setError(apiRef.current?.errorKey(err) ?? "generic");
        setStep(closed ? "closed" : "choose");
      });
    return () => {
      cancelled = true;
    };
  }, [user, ready, closed]);

  // Placement mode follows the chosen decoration.
  useEffect(() => {
    sceneRef.current?.setPlacing(step === "place" ? choice : null);
    setSpot(null);
  }, [step, choice]);

  const signIn = useCallback(async () => {
    const api = apiRef.current;
    if (!api) return;
    setError(null);
    setBusy(true);
    try {
      const u = await api.signInWithGoogle();
      if (!u.emailVerified) {
        setError("unverified");
        await api.signOutUser();
      }
    } catch (err) {
      const key = api.errorKey(err);
      if (key !== "cancelled") setError(key);
    } finally {
      setBusy(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    setError(null);
    setChoice(null);
    await apiRef.current?.signOutUser();
  }, []);

  const pickDecoration = (id: DecorationId) => {
    setError(null);
    setChoice(id);
    setStep("place");
    // On phones/tablets the panel sits below the tree: bring the tree into view so the
    // visitor can tap where to hang the decoration.
    const stage = stageRef.current?.parentElement;
    if (stage && window.matchMedia("(max-width: 1023px)").matches) {
      const rect = stage.getBoundingClientRect();
      const navOffset = 72; // fixed navbar
      const free = window.innerHeight - navOffset - rect.height;
      const top = rect.top + window.scrollY - navOffset - Math.max(0, free / 2);
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: Math.max(0, top), behavior: reduce ? "auto" : "smooth" });
    }
  };

  const confirm = useCallback(
    async (pos: Vec3) => {
      const api = apiRef.current;
      if (!api || !choice) return;
      setError(null);
      setStep("saving");
      try {
        const { promo: p, ornament } = await api.decorateTree(choice, pos, showName);
        setPromo(p);
        setOrnaments((list) => [...list, ornament]);
        setStep("done");
      } catch (err) {
        console.warn("Decorating failed:", err);
        const key = api.errorKey(err);
        setError(key);
        // Maybe this account already has a code (e.g. from another tab).
        const existing = user ? await api.loadMyPromo(user.uid).catch(() => null) : null;
        if (existing) {
          setPromo(existing);
          setError(null);
          setStep("done");
          api.loadTree().then(setOrnaments).catch(() => undefined);
        } else {
          setStep("place");
        }
      }
    },
    [choice, showName, user],
  );

  const copyCode = async () => {
    if (!promo) return;
    try {
      await navigator.clipboard.writeText(promo.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked – the code is still visible */
    }
  };

  const chosen = DECORATIONS.find((d) => d.id === choice);
  const count = ornaments.length;

  // Turned OFF in the CMS while this page was open: remove the section quietly.
  if (switchedOff) return null;

  return (
    <section
      ref={sectionRef}
      id="christmas-tree"
      className="relative isolate overflow-hidden scroll-mt-20 pt-20 pb-16 sm:pt-28 sm:pb-20 px-4 sm:px-6 bg-[#0a1a3a]"
      aria-labelledby="xmas-tree-title"
    >
      <WinterScene />
      <div className="relative max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
          <p className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-bold tracking-[0.25em] uppercase text-amber-200">
            <TreePine className="w-4 h-4" aria-hidden /> {t(T.eyebrow)}
          </p>
          <h2
            id="xmas-tree-title"
            className="mt-3 text-3xl sm:text-5xl font-black font-serif tracking-tight text-amber-100 drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)]"
          >
            <span className="festive-foil">{t(T.title)}</span>
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-200/90">{t(T.lead)}</p>
        </div>

        <div className="grid lg:grid-cols-[1.35fr_1fr] gap-4 lg:gap-8 items-center">
          {/* 3D stage */}
          <div className="relative h-[460px] sm:h-[560px] lg:h-[640px] -mx-4 sm:mx-0">
            <WinterLand />
            {/* warm glow behind the tree */}
            <div aria-hidden className="absolute left-1/2 top-[18%] h-[70%] w-[80%] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(255,214,120,0.22),rgba(255,180,90,0.08)_55%,transparent)]" />
            <div ref={stageRef} className="absolute inset-0 z-[1]" />
            {!ready && (
              <div className="absolute inset-0 flex items-center justify-center text-white/70">
                <Loader2 className="w-7 h-7 animate-spin" aria-label="Loading" />
              </div>
            )}
            {!webgl && (
              <div className="absolute inset-0 flex items-center justify-center p-8 text-center text-white/85 text-sm">
                <div>
                  <TreePine className="w-16 h-16 mx-auto text-emerald-400 mb-3" aria-hidden />
                  {t(T.noWebgl)}
                </div>
              </div>
            )}
            <div className="absolute top-3 left-3 rounded-full bg-slate-900/60 text-white text-xs font-semibold px-3 py-1.5 ring-1 ring-white/20 shadow-lg shadow-black/20">
              <Sparkles className="inline w-3.5 h-3.5 mr-1 -mt-0.5 text-amber-300" aria-hidden />
              {count} {count === 1 && lang === "en" ? "decoration so far" : t(T.count)}
            </div>
            {step === "place" && webgl && !spot && (
              <div className="absolute bottom-3 inset-x-3 flex justify-center pointer-events-none">
                <p className="rounded-full bg-black/55 text-white text-xs sm:text-sm px-4 py-2 text-center">
                  <MousePointerClick className="inline w-4 h-4 mr-1.5 -mt-0.5" aria-hidden />
                  {chosen?.placement === "ground" ? t(T.tapGround) : t(T.tapTree)}
                </p>
              </div>
            )}
            {/* Phones/tablets: confirm right on the tree, the panel is further down the page. */}
            {step === "place" && webgl && spot && (
              <div className="lg:hidden absolute bottom-3 inset-x-3 z-10 flex gap-2 justify-center">
                <button
                  type="button"
                  onClick={() => {
                    setSpot(null);
                    sceneRef.current?.clearCandidate();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-4 py-2.5 text-xs font-semibold text-stone-700 shadow-lg"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden /> {t(T.another)}
                </button>
                <button
                  type="button"
                  onClick={() => confirm(spot)}
                  className="rounded-full bg-red-700 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-black/30"
                >
                  {chosen?.placement === "ground" ? t(T.placeHere) : t(T.hangHere)}
                </button>
              </div>
            )}
            {step !== "place" && ready && webgl && (
              <div className="absolute bottom-3 inset-x-0 flex justify-center pointer-events-none">
                <p className="rounded-full bg-slate-900/45 px-3 py-1 text-[11px] text-white/85">{t(T.dragHint)}</p>
              </div>
            )}
            {tip && (
              <div
                className="absolute z-30 pointer-events-none whitespace-nowrap -translate-x-1/2 -translate-y-full rounded-md bg-white text-stone-800 text-xs font-semibold px-2 py-1 shadow-lg ring-1 ring-black/5"
                style={{ left: tip.x, top: tip.y - 10 }}
              >
                {t(T.from)} {tip.name}
              </div>
            )}
          </div>

          {/* Panel */}
          <div className="relative z-10 rounded-3xl bg-white/95 shadow-2xl shadow-black/30 ring-1 ring-white/60 p-5 sm:p-7 flex flex-col lg:min-h-[520px]">
            {(step === "loading" || step === "checking") && (
              <div className="flex-1 flex items-center justify-center py-16 text-stone-400">
                <Loader2 className="w-6 h-6 animate-spin" aria-label="Loading" />
              </div>
            )}

            {step === "closed" && (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-10">
                <TreePine className="w-10 h-10 text-emerald-700 mb-3" aria-hidden />
                <p className="text-stone-700">{t(T.closed)}</p>
              </div>
            )}

            {step === "signedOut" && (
              <div className="flex-1 flex flex-col">
                <ol className="space-y-4">
                  {T.steps[lang].map((s, i) => (
                    <li key={s} className="flex items-start gap-3">
                      <span className="shrink-0 w-7 h-7 rounded-full bg-red-700 text-white text-sm font-bold flex items-center justify-center">
                        {i + 1}
                      </span>
                      <span className="pt-0.5 text-stone-700">{s}</span>
                    </li>
                  ))}
                </ol>
                <div className="mt-6 rounded-2xl bg-amber-50 ring-1 ring-amber-200 p-4">
                  <p className="text-sm font-bold text-amber-900 flex items-center gap-2">
                    <Gift className="w-4 h-4" aria-hidden /> {t(XMAS_PROMO_OFFER)}
                  </p>
                  <p className="mt-1 text-xs text-amber-900/80">{XMAS_PROMO_TERMS[lang][0]}</p>
                </div>
                <div className="mt-auto pt-6">
                  <button
                    type="button"
                    onClick={signIn}
                    disabled={busy}
                    className="w-full inline-flex items-center justify-center gap-3 rounded-full border border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-stone-800 shadow-sm hover:bg-stone-50 disabled:opacity-60"
                  >
                    {busy ? <Loader2 className="w-5 h-5 animate-spin" aria-hidden /> : <GoogleG />}
                    {t(T.google)}
                  </button>
                  <p className="mt-2 text-center text-xs text-stone-500">{t(T.oncePer)}</p>
                  {process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY && (
                    <p className="mt-1 text-center text-[10px] text-stone-400">
                      <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="hover:underline">
                        {t(T.recaptcha)}
                      </a>
                    </p>
                  )}
                </div>
              </div>
            )}

            {(step === "choose" || step === "place" || step === "saving") && user && (
              <div className="flex-1 flex flex-col">
                <UserRow user={user} lang={lang} onSignOut={signOut} label={t(T.hello)} signOutLabel={t(T.signOut)} />
                <h3 className="mt-5 text-lg font-bold text-stone-900">{t(T.pick)}</h3>
                {(["hang", "ground"] as const).map((group) => (
                  <div key={group} className="mt-3">
                    <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-stone-400">
                      {t(group === "hang" ? T.onTree : T.underTree)}
                    </p>
                    <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4 gap-2" role="radiogroup" aria-label={t(group === "hang" ? T.onTree : T.underTree)}>
                      {DECORATIONS.filter((d) => d.placement === group).map((d) => {
                        const active = choice === d.id && step !== "choose";
                        return (
                          <button
                            key={d.id}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            disabled={step === "saving"}
                            onClick={() => pickDecoration(d.id)}
                            className={`flex flex-col items-center gap-1 rounded-2xl border px-1.5 py-2.5 text-[11px] leading-tight font-semibold text-center transition-colors ${
                              active
                                ? "border-red-600 bg-red-50 text-red-800 ring-2 ring-red-600/20"
                                : "border-stone-200 text-stone-700 hover:border-stone-300 hover:bg-stone-50"
                            }`}
                          >
                            <DecorationIcon id={d.id} className="w-8 h-8" />
                            {d[lang]}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
                <label className="mt-4 flex items-center gap-2 text-sm text-stone-600 select-none">
                  <input
                    type="checkbox"
                    checked={showName}
                    onChange={(e) => setShowName(e.target.checked)}
                    className="w-4 h-4 accent-red-700"
                  />
                  {t(T.showName)}
                </label>

                <div className="mt-auto pt-6 space-y-2">
                  {step === "place" && !webgl && choice && (
                    <button
                      type="button"
                      onClick={() => sceneModRef.current && confirm(sceneModRef.current.randomSpot(choice))}
                      className="w-full rounded-full bg-red-700 px-5 py-3 text-sm font-bold text-white hover:bg-red-800"
                    >
                      {t(T.hangForMe)}
                    </button>
                  )}
                  {step === "place" && webgl && !spot && (
                    <p className="text-sm text-stone-600 flex items-center gap-2">
                      <MousePointerClick className="w-4 h-4 text-red-700" aria-hidden />
                      {chosen?.placement === "ground" ? t(T.tapGround) : t(T.tapTree)}
                    </p>
                  )}
                  {step === "place" && spot && (
                    <>
                      <button
                        type="button"
                        onClick={() => confirm(spot)}
                        className="w-full rounded-full bg-red-700 px-5 py-3 text-sm font-bold text-white hover:bg-red-800"
                      >
                        {chosen?.placement === "ground" ? t(T.placeHere) : t(T.hangHere)}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSpot(null);
                          sceneRef.current?.clearCandidate();
                        }}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-stone-300 px-5 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-50"
                      >
                        <RotateCcw className="w-4 h-4" aria-hidden /> {t(T.another)}
                      </button>
                    </>
                  )}
                  {step === "saving" && (
                    <p className="text-sm text-stone-600 flex items-center justify-center gap-2 py-3">
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden /> {t(T.saving)}
                    </p>
                  )}
                </div>
              </div>
            )}

            {step === "done" && promo && user && (
              <div className="flex-1 flex flex-col">
                <UserRow user={user} lang={lang} onSignOut={signOut} label={t(T.hello)} signOutLabel={t(T.signOut)} />
                <p className="mt-5 text-lg font-bold text-stone-900 flex items-center gap-2">
                  <DecorationIcon id={promo.decoration} className="w-7 h-7" /> {t(T.thanks)}
                </p>
                <div className="xmas-ticket mt-4 rounded-2xl bg-gradient-to-br from-red-700 to-red-900 text-white p-5 shadow-lg">
                  <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-red-100">{t(T.yourCode)}</p>
                  <div className="mt-2 flex items-center justify-between gap-3">
                    <code className="text-2xl sm:text-3xl font-black tracking-[0.12em] select-all">{promo.code}</code>
                    <button
                      type="button"
                      onClick={copyCode}
                      className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 px-3 py-1.5 text-xs font-semibold"
                    >
                      {copied ? <Check className="w-3.5 h-3.5" aria-hidden /> : <Copy className="w-3.5 h-3.5" aria-hidden />}
                      {copied ? t(T.copied) : t(T.copy)}
                    </button>
                  </div>
                  <p className="mt-3 text-sm font-semibold text-amber-200">{t(XMAS_PROMO_OFFER)}</p>
                </div>
                <ul className="mt-4 space-y-1.5 text-xs text-stone-600 list-disc pl-4">
                  {XMAS_PROMO_TERMS[lang].map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
            )}

            {error && T.errors[error] && (
              <p role="alert" className="mt-4 rounded-xl bg-red-50 ring-1 ring-red-200 px-3 py-2 text-sm text-red-800">
                {t(T.errors[error])}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function UserRow({
  user,
  onSignOut,
  label,
  signOutLabel,
}: {
  user: TreeUser;
  lang: "en" | "si";
  onSignOut: () => void;
  label: string;
  signOutLabel: string;
}) {
  const first = (user.displayName || user.email).split(/\s+/)[0];
  return (
    <div className="flex items-center gap-3">
      {user.photoURL ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={user.photoURL} alt="" width={36} height={36} className="w-9 h-9 rounded-full" referrerPolicy="no-referrer" />
      ) : (
        <span className="w-9 h-9 rounded-full bg-stone-200 flex items-center justify-center font-bold text-stone-600">
          {first.charAt(0).toUpperCase()}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-stone-900 truncate">
          {label}, {first}
        </p>
        <p className="text-xs text-stone-500 truncate">{user.email}</p>
      </div>
      <button
        type="button"
        onClick={onSignOut}
        className="shrink-0 inline-flex items-center gap-1 text-xs font-semibold text-stone-500 hover:text-stone-800"
      >
        <LogOut className="w-3.5 h-3.5" aria-hidden /> {signOutLabel}
      </button>
    </div>
  );
}
