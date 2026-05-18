import { initializeApp, getApps } from "firebase/app";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyB2ryzOpqQ2yTowltjDFz5mrZwY8GnDYuw",
  authDomain: "air-quality-monitor-49022.firebaseapp.com",
  databaseURL: "https://air-quality-monitor-49022-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "air-quality-monitor-49022",
  storageBucket: "air-quality-monitor-49022.firebasestorage.app",
  messagingSenderId: "483839596595",
  appId: "1:483839596595:web:4d52e32e16d26c3ddbeb46",
};

// Root cause #3 fixed: guard against "Firebase App named '[DEFAULT]' already exists"
// This crash happens in React StrictMode (double-invoke effects) and on hot-reload,
// causing a blank screen in production if Firebase throws during module initialisation.
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const db = getDatabase(app);
export default app;