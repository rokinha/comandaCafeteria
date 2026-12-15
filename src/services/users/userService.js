import { doc, getDoc } from 'firebase/firestore';
import { isValidRole } from '../../constants/roles';
import { db } from '../firebase/config';

export async function fetchUserProfile(uid) {
  if (!db) {
    throw new Error('Firebase no está configurado. Revisa el archivo .env y la documentación.');
  }

  const snapshot = await getDoc(doc(db, 'users', uid));

  if (!snapshot.exists()) return null;

  return { id: snapshot.id, ...snapshot.data() };
}

export function isUsableProfile(profile) {
  return Boolean(
    profile &&
      profile.active === true &&
      isValidRole(profile.role) &&
      typeof profile.name === 'string' &&
      profile.name.trim(),
  );
}
