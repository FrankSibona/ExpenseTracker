// Configuración e inicialización de Firebase y la base de datos Cloud Firestore
import { initializeApp, getApps, getApp } from 'firebase/app'; // funciones para iniciar o reutilizar la app de Firebase
import { getFirestore } from 'firebase/firestore'; // obtiene la instancia de Cloud Firestore

// Credenciales del proyecto leídas desde las variables de entorno (.env)
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || '',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || '',
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || '',
};

// Inicializa Firebase una sola vez (o reutiliza la instancia si ya existe)
export const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
// Exporta la base de datos Firestore para usarla en toda la app
export const db = getFirestore(app);
