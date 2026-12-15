import { doc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { MENU_SETTINGS_DEFAULTS } from '../../data/seedProducts';
import { db } from '../firebase/config';

function requireDb() {
  if (!db) {
    throw new Error('Firebase no está configurado. Revisa el archivo .env y la documentación.');
  }

  return db;
}

export function subscribeMenuSettings(onData, onError) {
  if (!db) {
    onError?.(new Error('Firebase no está configurado.'));
    return () => {};
  }

  return onSnapshot(
    doc(db, 'settings', 'menu'),
    (snapshot) => {
      const data = snapshot.exists() ? snapshot.data() : {};
      onData({
        ...MENU_SETTINGS_DEFAULTS,
        ...data,
        christmasEnabled:
          typeof data.christmasEnabled === 'boolean'
            ? data.christmasEnabled
            : MENU_SETTINGS_DEFAULTS.christmasEnabled,
      });
    },
    (error) => onError?.(error),
  );
}

export async function setChristmasEnabled(enabled) {
  const firestore = requireDb();

  await setDoc(
    doc(firestore, 'settings', 'menu'),
    {
      christmasEnabled: Boolean(enabled),
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );
}
