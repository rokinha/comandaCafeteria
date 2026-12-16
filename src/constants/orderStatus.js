export const ORDER_STATUS = {
  PENDING: 'PENDING',
  PREPARING: 'PREPARING',
  READY: 'READY',
  DELIVERED: 'DELIVERED',
};

export const ORDER_STATUS_VALUES = Object.values(ORDER_STATUS);

export const ACTIVE_ORDER_STATUSES = [
  ORDER_STATUS.PENDING,
  ORDER_STATUS.PREPARING,
  ORDER_STATUS.READY,
];

export const ORDER_STATUS_LABELS = {
  [ORDER_STATUS.PENDING]: 'Pendiente',
  [ORDER_STATUS.PREPARING]: 'En preparación',
  [ORDER_STATUS.READY]: 'Listo',
  [ORDER_STATUS.DELIVERED]: 'Entregado',
};

export const ORDER_STATUS_TONES = {
  [ORDER_STATUS.PENDING]: 'pending',
  [ORDER_STATUS.PREPARING]: 'preparing',
  [ORDER_STATUS.READY]: 'ready',
  [ORDER_STATUS.DELIVERED]: 'delivered',
};

export function isValidOrderStatus(status) {
  return ORDER_STATUS_VALUES.includes(status);
}

export function getNextOrderStatus(status) {
  switch (status) {
    case ORDER_STATUS.PENDING:
      return ORDER_STATUS.PREPARING;
    case ORDER_STATUS.PREPARING:
      return ORDER_STATUS.READY;
    case ORDER_STATUS.READY:
      return ORDER_STATUS.DELIVERED;
    default:
      return null;
  }
}

export function isValidOrderTransition(currentStatus, nextStatus) {
  return getNextOrderStatus(currentStatus) === nextStatus;
}

export const STATUS_ACTIONS = {
  [ORDER_STATUS.PENDING]: { label: 'Comenzar preparación', next: ORDER_STATUS.PREPARING },
  [ORDER_STATUS.PREPARING]: { label: 'Marcar como listo', next: ORDER_STATUS.READY },
  [ORDER_STATUS.READY]: { label: 'Marcar como entregado', next: ORDER_STATUS.DELIVERED },
};
