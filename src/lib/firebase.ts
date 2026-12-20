/**
 * Conexão com o Firebase.
 *
 * As chaves vêm do arquivo `.env` (copie de `.env.example`).
 * No Expo, só variáveis que começam com EXPO_PUBLIC_ chegam ao app.
 *
 * Essas chaves NÃO são segredo: qualquer app web do Firebase as expõe.
 * Quem protege os dados são as regras em `firestore.rules`.
 */
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

/** false enquanto o `.env` não foi preenchido — o app mostra um aviso em vez de quebrar. */
export const isFirebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

const app = isFirebaseConfigured ? initializeApp(firebaseConfig) : null;

// Na web o login fica salvo no navegador automaticamente.
// Fase 2 (app nativo): trocar por initializeAuth(app, { persistence: getReactNativePersistence(...) }).
export const auth = app ? getAuth(app) : null;
export const db = app ? getFirestore(app) : null;
