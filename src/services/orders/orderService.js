import {
  collection,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  startAfter,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { ACTIVE_ORDER_STATUSES, isValidOrderStatus } from '../../constants/orderStatus';
import { APP_CONFIG } from '../../config/appConfig';
import { getDayRange } from '../../utils/date';
import { buildOrderPayload } from '../../utils/validation';
import { db } from '../firebase/config';

function requireDb() {
  if (!db) {
    throw new Error('Firebase no está configurado. Revisa el archivo .env y la documentación.');
  }

  return db;
}

function mapOrder(orderDoc) {
  return { id: orderDoc.id, ...orderDoc.data() };
}

/**
 * Persiste la comanda y su número correlativo dentro de una transacción.
 * Si el documento ya existe (reintento de red o doble pulsación), no crea
 * una segunda comanda: devuelve la existente.
 *
 * Se exporta para poder probar la idempotencia con una transacción simulada.
 */
export async function persistOrder(transaction, { orderRef, counterRef, payload }) {
  const existing = await transaction.get(orderRef);

  if (existing.exists()) {
    return {
      orderNumber: existing.data().orderNumber,
      duplicate: true,
    };
  }

  const counter = await transaction.get(counterRef);
  const nextNumber = (counter.exists() ? Number(counter.data().value) || 0 : 0) + 1;

  transaction.set(counterRef, { value: nextNumber });
  transaction.set(orderRef, {
    ...payload,
    orderNumber: nextNumber,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return { orderNumber: nextNumber, duplicate: false };
}

export async function createOrder({ tableNumber, items, user, clientRequestId }) {
  const firestore = requireDb();

  if (!user?.uid) {
    throw new Error('Debes iniciar sesión para enviar una comanda.');
  }

  if (!clientRequestId || typeof clientRequestId !== 'string') {
    throw new Error('No se pudo identificar la comanda. Inténtalo nuevamente.');
  }

  const payload = buildOrderPayload({ tableNumber, items, userId: user.uid });
  const orderRef = doc(firestore, 'orders', clientRequestId);
  const counterRef = doc(firestore, 'counters', 'orders');

  const result = await runTransaction(firestore, (transaction) =>
    persistOrder(transaction, { orderRef, counterRef, payload }),
  );

  return { id: clientRequestId, ...result };
}

export function subscribeActiveOrders(onData, onError) {
  if (!db) {
    onError?.(new Error('Firebase no está configurado.'));
    return () => {};
  }

  const ordersQuery = query(
    collection(db, 'orders'),
    where('status', 'in', ACTIVE_ORDER_STATUSES),
    orderBy('createdAt', 'asc'),
    limit(APP_CONFIG.orders.activeLimit),
  );

  return onSnapshot(
    ordersQuery,
    (snapshot) => onData(snapshot.docs.map(mapOrder)),
    (error) => onError?.(error),
  );
}

export async function updateOrderStatus(orderId, status) {
  const firestore = requireDb();

  if (!isValidOrderStatus(status)) {
    throw new Error('Estado de comanda inválido.');
  }

  await updateDoc(doc(firestore, 'orders', orderId), {
    status,
    updatedAt: serverTimestamp(),
  });
}

export async function fetchOrderHistory({
  date,
  tableNumber = null,
  pageSize = APP_CONFIG.orders.historyPageSize,
  cursor = null,
}) {
  const firestore = requireDb();
  const { start, end } = getDayRange(date);

  const constraints = [
    where('createdAt', '>=', Timestamp.fromDate(start)),
    where('createdAt', '<', Timestamp.fromDate(end)),
  ];

  if (tableNumber) {
    constraints.push(where('tableNumber', '==', Number(tableNumber)));
  }

  constraints.push(orderBy('createdAt', 'desc'));

  if (cursor) {
    constraints.push(startAfter(cursor));
  }

  constraints.push(limit(pageSize + 1));

  const snapshot = await getDocs(query(collection(firestore, 'orders'), ...constraints));
  const docs = snapshot.docs.slice(0, pageSize);

  return {
    orders: docs.map(mapOrder),
    lastDoc: docs.length > 0 ? docs[docs.length - 1] : null,
    hasMore: snapshot.docs.length > pageSize,
  };
}
