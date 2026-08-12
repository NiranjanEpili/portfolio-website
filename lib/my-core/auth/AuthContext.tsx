"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  User,
  signInWithPopup,
  GoogleAuthProvider,
  signOut as firebaseSignOut,
  onAuthStateChanged,
} from "firebase/auth";
import { auth } from "@/lib/firebase";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { logActivity } from "@/lib/my-core/services/firestore";

// ─── Authorized UIDs ──────────────────────────────────────
// Only this Firebase UID can access My Core.
// Set NEXT_PUBLIC_MY_CORE_ALLOWED_UID in .env
// Find your UID in Firebase Console > Authentication > Users
const ALLOWED_UID = process.env.NEXT_PUBLIC_MY_CORE_ALLOWED_UID || "";

// Warn early if the allowed UID isn't configured — this is the #1 cause of
// "This account is not authorized to access My Core."
if (typeof window !== "undefined" && !ALLOWED_UID) {
  console.warn(
    "[My Core] NEXT_PUBLIC_MY_CORE_ALLOWED_UID is not set in .env. " +
    "Add your Firebase UID (Firebase Console > Authentication > Users) to allow access."
  );
}

export function isAuthorizedUser(uid: string | undefined): boolean {
  if (!uid) return false;
  return ALLOWED_UID === uid;
}

interface MyCoreAuthContextType {
  user: User | null;
  loading: boolean;
  authorized: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
}

const MyCoreAuthContext = createContext<MyCoreAuthContextType | undefined>(undefined);

export function MyCoreAuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      setAuthorized(isAuthorizedUser(firebaseUser?.uid));
      setLoading(false);

      if (firebaseUser && isAuthorizedUser(firebaseUser.uid)) {
        // Ensure user profile exists
        try {
          const profileRef = doc(db, "users", firebaseUser.uid, "profile", "main");
          const profileSnap = await getDoc(profileRef);
          if (!profileSnap.exists()) {
            await setDoc(profileRef, {
              displayName: firebaseUser.displayName || "",
              email: firebaseUser.email || "",
              photoURL: firebaseUser.photoURL || "",
              timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Calcutta",
              defaultCurrency: "INR",
              theme: "dark",
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
          await logActivity(firebaseUser.uid, "login");
        } catch (error) {
          console.error("Profile setup error:", error);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  const signInWithGoogle = useCallback(async () => {
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      const result = await signInWithPopup(auth, provider);
      const uid = result.user.uid;

      if (!isAuthorizedUser(uid)) {
        // Sign out immediately if not authorized
        await firebaseSignOut(auth);
        const detail = ALLOWED_UID
          ? `This account is not authorized to access My Core. Your UID is "${uid}".`
          : `My Core is not configured yet: set NEXT_PUBLIC_MY_CORE_ALLOWED_UID in .env to your Firebase UID ("${uid}").`;
        throw new Error(detail);
      }
    } catch (error: any) {
      console.error("Sign in error:", error);
      throw error;
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      if (user) {
        await logActivity(user.uid, "logout");
      }
      await firebaseSignOut(auth);
    } catch (error) {
      console.error("Sign out error:", error);
    }
  }, [user]);

  return (
    <MyCoreAuthContext.Provider value={{ user, loading, authorized, signInWithGoogle, signOut }}>
      {children}
    </MyCoreAuthContext.Provider>
  );
}

export function useMyCoreAuth() {
  const context = useContext(MyCoreAuthContext);
  if (context === undefined) {
    throw new Error("useMyCoreAuth must be used within MyCoreAuthProvider");
  }
  return context;
}