import { getApps, initializeApp } from 'firebase/app';
import { connectAuthEmulator, getAuth } from 'firebase/auth';
import {
  connectFirestoreEmulator,
  getFirestore,
} from 'firebase/firestore';

/**
 * Configuración pública de Firebase tomada de variables de entorno.
 * Nunca se incluyen claves privadas ni service accounts en el cliente.
 */
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const requiredKeys = ['apiKey', 'authDomain', 'projectId', 'appId'];

export const isFirebaseConfigured = requiredKeys.every((key) => Boolean(firebaseConfig[key]));

let app = null;

if (isFirebaseConfigured) {
  app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
}

export const firebaseApp = app;
export const auth = app ? getAuth(app) : null;
export const db = app ? getFirestore(app) : null;

// Modo opcional de desarrollo con Firebase Emulator Suite.
// Se activa solo con VITE_USE_FIREBASE_EMULATORS=true en .env.emulator.
export const usingEmulators =
  Boolean(app) && import.meta.env.VITE_USE_FIREBASE_EMULATORS === 'true';

if (usingEmulators) {
  const emulatorFlag = '__comandaCafeEmulatorsConnected';
  const globalState = globalThis;

  if (!globalState[emulatorFlag]) {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
    connectFirestoreEmulator(db, '127.0.0.1', 8080);
    globalState[emulatorFlag] = true;
  }
}

