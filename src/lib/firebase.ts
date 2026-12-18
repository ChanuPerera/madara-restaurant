import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import { connectFirestoreEmulator, getFirestore, type Firestore } from "firebase/firestore/lite";

// On the live site, Google sign-in runs through madararestaurant.com itself (vercel.json proxies
// /__/auth/* to Firebase), so Google's account picker says "continue to madararestaurant.com"
// instead of the Firebase project domain. Everywhere else (localhost, previews) use Firebase's own.
const SITE_AUTH_HOST = "madararestaurant.com";
// Google's OAuth client must list https://madararestaurant.com/__/auth/handler (it does).
const USE_SITE_AUTH_HOST = true;
const onLiveSite =
  USE_SITE_AUTH_HOST && typeof window !== "undefined" && window.location.hostname === SITE_AUTH_HOST;

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyCyUMqWbUy7YxD4Vvcej0YaajPmOdnAtYU",
  authDomain: onLiveSite
    ? SITE_AUTH_HOST
    : process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "madara-40289.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "madara-40289",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "madara-40289.firebasestorage.app",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "234358327780",
  // Needed by App Check (same registered web app as the CMS).
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:234358327780:web:cadcf1edfb428b9d16dff1",
};

let app: FirebaseApp;
let db: Firestore;

if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApp();
}

db = getFirestore(app);

// Local QA only (see components/festive/xmas-tree/treeApi.ts). Removed from normal builds.
if (process.env.FIREBASE_EMULATORS === "1") {
  connectFirestoreEmulator(db, "127.0.0.1", 8089);
}

export { app, db, firebaseConfig };
