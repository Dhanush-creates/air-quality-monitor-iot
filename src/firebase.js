import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
    apiKey: "AIzaSyB2ryzOpqQ2yTowltjDFz5mrZwY8GnDYuw",
    authDomain: "air-quality-monitor-49022.firebaseapp.com",
    databaseURL: "https://air-quality-monitor-49022-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "air-quality-monitor-49022",
    storageBucket: "air-quality-monitor-49022.firebasestorage.app",
    messagingSenderId: "483839596595",
    appId: "1:483839596595:web:4d52e32e16d26c3ddbeb46"
};

const app = initializeApp(firebaseConfig);

export const db = getDatabase(app);