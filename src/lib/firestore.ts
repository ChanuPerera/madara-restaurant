/**
 * Firestore entry point for the public site — backed by `firebase/firestore/lite`.
 *
 * Why lite: the full Firestore SDK (realtime listeners, offline cache, gRPC/WebChannel
 * streaming) added ~450 KB of JavaScript to every page and kept a long-lived streaming
 * connection open, which is notably slow on iOS Safari. Visitors don't need menu prices
 * to update live while a page is open; a fresh read on each page load is enough.
 *
 * `onSnapshot` below keeps the realtime API shape the services already use, but reads
 * the data ONCE (getDoc/getDocs) and calls `next` a single time. The returned function
 * cancels the pending callback, so existing `useEffect` cleanups keep working.
 *
 * Import Firestore helpers from "@/lib/firestore", not "firebase/firestore", or the full
 * SDK gets bundled again.
 */
import {
  getDoc,
  getDocs,
  type DocumentReference,
  type DocumentSnapshot,
  type FirestoreError,
  type Query,
  type QuerySnapshot,
} from "firebase/firestore/lite";

export * from "firebase/firestore/lite";

type Unsubscribe = () => void;

export function onSnapshot<T>(
  ref: DocumentReference<T>,
  next: (snapshot: DocumentSnapshot<T>) => void,
  error?: (err: FirestoreError) => void,
): Unsubscribe;
export function onSnapshot<T>(
  ref: Query<T>,
  next: (snapshot: QuerySnapshot<T>) => void,
  error?: (err: FirestoreError) => void,
): Unsubscribe;
export function onSnapshot<T>(
  ref: DocumentReference<T> | Query<T>,
  next: (snapshot: any) => void,
  error?: (err: FirestoreError) => void,
): Unsubscribe {
  let cancelled = false;
  const read: Promise<unknown> =
    ref.type === "document"
      ? getDoc(ref as DocumentReference<T>)
      : getDocs(ref as Query<T>);

  read.then(
    (snapshot) => {
      if (!cancelled) next(snapshot);
    },
    (err: FirestoreError) => {
      if (cancelled) return;
      if (error) error(err);
      else console.warn("Firestore read failed:", err);
    },
  );

  return () => {
    cancelled = true;
  };
}
