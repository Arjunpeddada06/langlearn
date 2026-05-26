import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics, isSupported } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyC6rfm0V8TdrEEhKa6vzablhaXUPfvz9Sk",
  authDomain: "lingualearn-4d3e5.firebaseapp.com",
  projectId: "lingualearn-4d3e5",
  storageBucket: "lingualearn-4d3e5.firebasestorage.app",
  messagingSenderId: "416219445986",
  appId: "1:416219445986:web:21a63c2f83961952cc7cbb",
  measurementId: "G-8RY6G11J50"
};

// Initialize Firebase
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export const analytics = typeof window !== 'undefined' ? isSupported().then(yes => yes ? getAnalytics(app) : null) : null;

export { app, auth, db };
