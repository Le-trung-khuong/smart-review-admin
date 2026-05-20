import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

// Cấu hình Firebase của bạn
const firebaseConfig = {
  apiKey: "AIzaSyCAUvTRR3uWoufkrRxOwTnFIrNYw3bqT4U",
  authDomain: "ptbac2-907c3977.firebaseapp.com",
  projectId: "ptbac2-907c3977",
  storageBucket: "ptbac2-907c3977.firebasestorage.app",
  messagingSenderId: "246405695626",
  appId: "1:246405695626:web:868311fccb7b2682bfc573"
};

// Khởi tạo Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const db = getFirestore(app);
const auth = getAuth(app);
const storage = getStorage(app);

export { app, analytics, db, auth, storage };
