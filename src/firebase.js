import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyC5XjPr8iClTClHODeR4tsnw8TqGlr607c",
  authDomain: "zenovita-eb751.firebaseapp.com",
  projectId: "zenovita-eb751",
  storageBucket: "zenovita-eb751.firebasestorage.app",
  messagingSenderId: "624278078984",
  appId: "1:624278078984:web:96a8d6701561894c05b3bd",
  measurementId: "G-8XPREBFJGM",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);