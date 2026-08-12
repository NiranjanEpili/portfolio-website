"use client";

import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

// Firebase must only be initialized in the browser. During server-side
// prerendering/SSR, the env vars are unavailable and Firebase Auth requires
// browser APIs, so module-level initialization would crash the build with
// "auth/invalid-api-key" (e.g. during /_not-found prerendering on Vercel).
const isClient = typeof window !== "undefined";

let _app: ReturnType<typeof initializeApp> | undefined;
let _auth: ReturnType<typeof getAuth> | undefined;
let _db: ReturnType<typeof getFirestore> | undefined;
let _storage: ReturnType<typeof getStorage> | undefined;

if (isClient) {
  if (!getApps().length) {
    _app = initializeApp(firebaseConfig);
  } else {
    _app = getApps()[0];
  }

  _auth = getAuth(_app);
  _db = getFirestore(_app);
  _storage = getStorage(_app);
}

// These are only consumed by client components (after hydration), where they
// are guaranteed to be initialized. The assertions are safe because the
// initialization above always runs in the browser.
export const app = _app!;
export const auth = _auth!;
export const db = _db!;
export const storage = _storage!;