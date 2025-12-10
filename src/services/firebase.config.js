import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// TODO: Reemplazar con las credenciales reales provistas por el usuario
const firebaseConfig = {
  apiKey: "AIzaSyD7Zz4n5shYhGqfTqIyB1_dgBdBkXpKzy0",
  authDomain: "intelinow.firebaseapp.com",
  projectId: "intelinow",
  storageBucket: "intelinow.firebasestorage.app",
  messagingSenderId: "687525215736",
  appId: "1:687525215736:web:9c91c3a908f2ec9e7caa0d",
  measurementId: "G-HPLE1KCYN5"
};

import { getAnalytics } from "firebase/analytics";

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const analytics = getAnalytics(app);
