import { getApps, initializeApp } from 'firebase/app';
import {
  getAuth,
  inMemoryPersistence,
  initializeAuth,
  isSignInWithEmailLink,
  sendSignInLinkToEmail,
  signInWithEmailLink,
  signOut,
  type Auth
} from 'firebase/auth';

interface AuthLinkRequestResult {
  message: string;
}

interface FirebaseSignInResult {
  token: string;
  email: string;
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function isVitEmail(email: string): boolean {
  return normalizeEmail(email).endsWith('@vitstudent.ac.in');
}

function requiredEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(
      `Missing ${name}. Add it to your Expo env and restart the app.`
    );
  }
  return value;
}

function buildAuth(): Auth {
  const config = {
    apiKey: requiredEnv('EXPO_PUBLIC_FIREBASE_API_KEY'),
    authDomain: requiredEnv('EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN'),
    projectId: requiredEnv('EXPO_PUBLIC_FIREBASE_PROJECT_ID'),
    appId: requiredEnv('EXPO_PUBLIC_FIREBASE_APP_ID'),
    messagingSenderId:
      process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID?.trim(),
    storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET?.trim()
  };

  const app = getApps().length ? getApps()[0] : initializeApp(config);

  try {
    return initializeAuth(app, { persistence: inMemoryPersistence });
  } catch {
    // initializeAuth throws when already initialized; use existing instance.
    return getAuth(app);
  }
}

let cachedAuth: Auth | null = null;

function getAuthClient(): Auth {
  if (!cachedAuth) {
    cachedAuth = buildAuth();
  }
  return cachedAuth;
}

function getActionUrl(): string {
  return requiredEnv('EXPO_PUBLIC_FIREBASE_AUTH_REDIRECT_URL');
}

export async function requestFirebaseOtp(
  email: string
): Promise<AuthLinkRequestResult> {
  const normalizedEmail = normalizeEmail(email);

  if (!isVitEmail(normalizedEmail)) {
    throw new Error('Only @vitstudent.ac.in emails are allowed.');
  }

  const auth = getAuthClient();
  const actionCodeSettings = {
    url: getActionUrl(),
    handleCodeInApp: true
  };

  await sendSignInLinkToEmail(auth, normalizedEmail, actionCodeSettings);

  return {
    message: `Sign-in link sent to ${normalizedEmail}`
  };
}

export async function verifyFirebaseOtp(
  email: string,
  otpOrLink: string
): Promise<FirebaseSignInResult> {
  const normalizedEmail = normalizeEmail(email);
  const normalizedLink = otpOrLink.trim();

  if (!isVitEmail(normalizedEmail)) {
    throw new Error('Only @vitstudent.ac.in emails are allowed.');
  }

  if (!normalizedLink) {
    throw new Error('Paste the full sign-in link received on your email.');
  }

  const auth = getAuthClient();

  if (!isSignInWithEmailLink(auth, normalizedLink)) {
    throw new Error(
      'Invalid sign-in link. Please paste the exact link from your email.'
    );
  }

  const credential = await signInWithEmailLink(
    auth,
    normalizedEmail,
    normalizedLink
  );
  const token = await credential.user.getIdToken();

  return {
    token,
    email: normalizedEmail
  };
}

export async function logoutFirebaseAuth(): Promise<void> {
  const auth = getAuthClient();
  await signOut(auth);
}
