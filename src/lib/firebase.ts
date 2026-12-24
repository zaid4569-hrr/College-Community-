import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getAnalytics, isSupported } from 'firebase/analytics';

export const ANALYTICS_CONSENT_KEY = 'it_consent_analytics_v1';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY as string | undefined,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined,
  appId: import.meta.env.VITE_FIREBASE_APP_ID as string | undefined,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID as string | undefined,
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    firebaseConfig.appId &&
    !firebaseConfig.apiKey.includes('YOUR_FIREBASE_API_KEY')
);

let firebaseApp: FirebaseApp | null = null;
let firebaseAuth: Auth | null = null;
let analyticsInitialized = false;

export function enableAnalyticsIfConsented(): void {
  if (
    analyticsInitialized ||
    typeof window === 'undefined' ||
    !firebaseApp ||
    !firebaseConfig.measurementId
  ) {
    return;
  }
  if (localStorage.getItem(ANALYTICS_CONSENT_KEY) !== 'granted') {
    return;
  }
  analyticsInitialized = true;
  void isSupported().then((supported) => {
    if (supported && firebaseApp) {
      getAnalytics(firebaseApp);
    }
  });
}

if (isFirebaseConfigured) {
  firebaseApp = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
  firebaseAuth = getAuth(firebaseApp);
  enableAnalyticsIfConsented();
}

export { firebaseApp, firebaseAuth };
