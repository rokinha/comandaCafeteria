import {
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { getCategoryOrder } from '../../constants/categories';
import { db } from '../firebase/config';

const EDITABLE_FLAGS = ['available', 'active', 'allowsTemperatureSelection'];

function requireDb() {
  if (!db) {
    throw new Error('Firebase no está configurado. Revisa el archivo .env y la documentación.');
  }

  return db;
}

export function sortProducts(products) {
  return [...products].sort((a, b) => {
    const categoryDiff = getCategoryOrder(a.category) - getCategoryOrder(b.category);
    if (categoryDiff !== 0) return categoryDiff;

    const orderA = Number.isFinite(a.sortOrder) ? a.sortOrder : Number.MAX_SAFE_INTEGER;
    const orderB = Number.isFinite(b.sortOrder) ? b.sortOrder : Number.MAX_SAFE_INTEGER;
    if (orderA !== orderB) return orderA - orderB;

    return String(a.name).localeCompare(String(b.name), 'es');
  });
}

export function subscribeProducts({ includeInactive = false } = {}, onData, onError) {
  if (!db) {
    onError?.(new Error('Firebase no está configurado.'));
    return () => {};
  }

  const productsRef = collection(db, 'products');
  const productsQuery = includeInactive
    ? productsRef
    : query(productsRef, where('active', '==', true));

  return onSnapshot(
    productsQuery,
    (snapshot) => {
      const products = sortProducts(
        snapshot.docs.map((productDoc) => ({ id: productDoc.id, ...productDoc.data() })),
      );
      onData(products);
    },
    (error) => onError?.(error),
  );
}

export async function updateProductFlags(productId, flags) {
  const firestore = requireDb();
  const updates = {};

  EDITABLE_FLAGS.forEach((flag) => {
    if (typeof flags[flag] === 'boolean') updates[flag] = flags[flag];
  });

  if (Object.keys(updates).length === 0) {
    throw new Error('No hay cambios de producto válidos.');
  }

  await updateDoc(doc(firestore, 'products', productId), {
    ...updates,
    updatedAt: serverTimestamp(),
  });
}
