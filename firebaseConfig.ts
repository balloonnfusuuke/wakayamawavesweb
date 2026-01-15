import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics, isSupported } from "firebase/analytics";

// Wakayama Waves Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyD007po1fnv2g3euUOywpSMZ_4YD7oca7o",
  authDomain: "wakayama-waves.firebaseapp.com",
  projectId: "wakayama-waves",
  storageBucket: "wakayama-waves.firebasestorage.app",
  messagingSenderId: "1049798834702",
  appId: "1:1049798834702:web:df90f1085800643a3ada5f",
  measurementId: "G-GV8FH2EB72"
};

// Initialize Firebase
// Fix: Use named export initializeApp
const app = initializeApp(firebaseConfig);

// Initialize Auth
const auth = getAuth(app);

// Initialize Firestore
const db = getFirestore(app);

// Analytics (Optional)
// isSupported is async and returns a promise
const analytics = isSupported().then(yes => yes ? getAnalytics(app) : null);

export { auth, db, analytics };