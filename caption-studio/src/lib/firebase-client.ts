"use client";

import { getApp, getApps, initializeApp } from "firebase/app";
import {
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
} from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.trim() ?? "",
  authDomain:
    process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN?.trim() ||
    "interviewiq-7f34e.firebaseapp.com",
  projectId:
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim() ||
    "interviewiq-7f34e",
  storageBucket: "interviewiq-7f34e.firebasestorage.app",
  messagingSenderId: "659207075823",
  appId: "1:659207075823:web:de6fbaa980e29039b6a81a",
};

export function isFirebaseConfigured(): boolean {
  return Boolean(
    firebaseConfig.apiKey &&
      firebaseConfig.authDomain &&
      firebaseConfig.projectId
  );
}

export function getMissingFirebaseFields(): string[] {
  const missing: string[] = [];
  if (!firebaseConfig.apiKey) missing.push("NEXT_PUBLIC_FIREBASE_API_KEY");
  if (!firebaseConfig.authDomain) missing.push("NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN");
  if (!firebaseConfig.projectId) missing.push("NEXT_PUBLIC_FIREBASE_PROJECT_ID");
  return missing;
}

function getFirebaseAuthInstance() {
  const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  return { auth, provider };
}

function isMobileBrowser(): boolean {
  if (typeof navigator === "undefined") return false;
  return /Android|iPhone|iPad|iPod|webOS|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent
  );
}

/**
 * Completes a pending Firebase redirect sign-in (used on mobile browsers where popups are blocked).
 */
export async function getFirebaseRedirectIdToken(): Promise<string | null> {
  if (!isFirebaseConfigured() || typeof window === "undefined") return null;
  const { auth } = getFirebaseAuthInstance();
  const result = await getRedirectResult(auth);
  if (!result?.user) return null;
  return result.user.getIdToken();
}

/**
 * Signs in with Google via Firebase.
 * Uses redirect flow on mobile browsers (or when popup is blocked) and popup on desktop.
 * Returns `null` when a full-page redirect has been initiated.
 */
export async function signInWithFirebaseGoogle(): Promise<string | null> {
  if (!isFirebaseConfigured()) {
    const missing = getMissingFirebaseFields().join(", ");
    throw new Error(
      `Firebase Google Sign-In is missing: ${missing}. Add them to .env.local and restart the server.`
    );
  }

  const { auth, provider } = getFirebaseAuthInstance();

  if (isMobileBrowser()) {
    await signInWithRedirect(auth, provider);
    return null;
  }

  try {
    const credential = await signInWithPopup(auth, provider);
    return credential.user.getIdToken();
  } catch (err) {
    const code =
      typeof err === "object" && err !== null && "code" in err
        ? String((err as { code?: unknown }).code)
        : "";
    if (
      code === "auth/popup-blocked" ||
      code === "auth/operation-not-supported-in-this-environment" ||
      code === "auth/internal-error"
    ) {
      await signInWithRedirect(auth, provider);
      return null;
    }
    throw err;
  }
}
