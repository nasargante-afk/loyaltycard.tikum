import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import { getAuth, signInAnonymously } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";
import { APP_CONFIG } from "./config.js";

const FALLBACK_FIREBASE_CONFIG = {
  apiKey: "AIzaSyCUlMIoz4unUhhuulWOhad3BKKmJEf5nJ4",
  authDomain: "stemp-tikum.firebaseapp.com",
  projectId: "stemp-tikum",
  storageBucket: "stemp-tikum.firebasestorage.app",
  messagingSenderId: "340519727087",
  appId: "1:340519727087:web:fcbc0dccb0dbf1acd8d01a",
  measurementId: "G-7WQDB0CKX5"
};

const activeConfig = APP_CONFIG?.firebase?.apiKey
  ? APP_CONFIG.firebase
  : FALLBACK_FIREBASE_CONFIG;

export const app = initializeApp(activeConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

export async function ensureAuth() {
  if (auth.currentUser) return auth.currentUser;
  const cred = await signInAnonymously(auth);
  return cred.user;
}
