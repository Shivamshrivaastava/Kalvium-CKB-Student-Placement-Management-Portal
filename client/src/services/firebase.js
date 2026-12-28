import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getAnalytics, isSupported } from 'firebase/analytics';

// Firebase Web App configuration supplied for project full-stack-project-64671.
// These are public client configuration values; access control must be enforced
// through Firebase Authentication and the Express/Firebase Admin backend.
const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyBxbUCkLg_5WSlwQsrthSY1cCE6YWIZgbI',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'full-stack-project-64671.firebaseapp.com',
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL || 'https://full-stack-project-64671-default-rtdb.firebaseio.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'full-stack-project-64671',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'full-stack-project-64671.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '993735237450',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:993735237450:web:c5f1c24415261382c2abb3',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-MCFT51GM3T',
};

export const firebaseConfigured = Boolean(config.apiKey && config.projectId && config.appId);
const app = initializeApp(config);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Analytics is optional and supported only in compatible browser contexts.
export const analyticsReady = typeof window !== 'undefined'
  ? isSupported().then((supported) => supported ? getAnalytics(app) : null).catch(() => null)
  : Promise.resolve(null);
