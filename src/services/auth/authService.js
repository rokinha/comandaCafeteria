import {
  browserLocalPersistence,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { auth } from '../firebase/config';

function requireAuth() {
  if (!auth) {
    throw new Error('Firebase no está configurado. Revisa el archivo .env y la documentación.');
  }

  return auth;
}

export async function loginWithEmail(email, password) {
  const authInstance = requireAuth();

  // La sesión se mantiene en el dispositivo para no pedir credenciales
  // en cada apertura de la app.
  try {
    await setPersistence(authInstance, browserLocalPersistence);
  } catch {
    // Algunos navegadores restringen la persistencia; el login sigue siendo válido.
  }

  const credential = await signInWithEmailAndPassword(
    authInstance,
    String(email).trim(),
    String(password),
  );

  return credential.user;
}

export async function logout() {
  if (!auth) return;
  await signOut(auth);
}
