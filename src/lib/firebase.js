'use client';

import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBjGdvL2iTZCg9TRInCSLeUJoa07evJq-A",
  authDomain: "petvet-99.firebaseapp.com",
  projectId: "petvet-99",
  storageBucket: "petvet-99.firebasestorage.app",
  messagingSenderId: "992853199555",
  appId: "1:992853199555:web:a8ec7572a24dc2589e3076",
  measurementId: "G-REFZJ3SV6H"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Initialize Cloud Firestore
export const db = getFirestore(app);

export default app;