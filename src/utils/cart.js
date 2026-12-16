import { APP_CONFIG } from '../config/appConfig';
import { calculateLineSubtotal } from './currency';
import { createId } from './id';
import {
  isValidProductId,
  isValidProductName,
  isValidTemperature,
  isValidUnitPrice,
  normalizeNotes,
  validateQuantity,
} from './validation';

export const CART_STORAGE_VERSION = 1;

export function createCartLine({ product, quantity, temperature, notes }) {
  if (
    !product ||
    !isValidProductId(product.id) ||
    !isValidProductName(product.name)
  ) {
    throw new Error('Producto inválido.');
  }

  const unitPrice = Number(product.price);
  if (!isValidUnitPrice(unitPrice)) {
    throw new Error('Precio de producto inválido.');
  }

  if (!validateQuantity(quantity)) {
    throw new Error(
      `La cantidad debe ser un entero entre 1 y ${APP_CONFIG.orders.maxQuantityPerItem}.`,
    );
  }

  const allowsTemperature = Boolean(product.allowsTemperatureSelection);

  if (allowsTemperature && !isValidTemperature(temperature)) {
    throw new Error('Selecciona caliente o frío para este producto.');
  }

  return {
    id: createId(),
    productId: product.id,
    productName: product.name,
    unitPrice,
    quantity,
    temperature: allowsTemperature ? temperature : null,
    allowsTemperatureSelection: allowsTemperature,
    notes: normalizeNotes(notes),
  };
}

export function initialCartState() {
  return { items: [] };
}

function canMerge(line, candidate) {
  return (
    line.productId === candidate.productId &&
    line.temperature === candidate.temperature &&
    normalizeNotes(line.notes) === normalizeNotes(candidate.notes)
  );
}

export function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD_ITEM': {
      const candidate = action.line;
      const existingIndex = state.items.findIndex((line) => canMerge(line, candidate));

      if (existingIndex === -1) {
        if (state.items.length >= APP_CONFIG.orders.maxItemsPerOrder) {
          return state;
        }

        return { ...state, items: [...state.items, candidate] };
      }

      const items = state.items.map((line, index) => {
        if (index !== existingIndex) return line;

        return {
          ...line,
          quantity: Math.min(
            line.quantity + candidate.quantity,
            APP_CONFIG.orders.maxQuantityPerItem,
          ),
        };
      });

      return { ...state, items };
    }

    case 'SET_QUANTITY': {
      const items = state.items
        .map((line) => {
          if (line.id !== action.lineId) return line;

          const quantity = Math.min(
            Math.max(Number(action.quantity) || 1, 1),
            APP_CONFIG.orders.maxQuantityPerItem,
          );

          return { ...line, quantity };
        })
        .filter((line) => line.quantity > 0);

      return { ...state, items };
    }

    case 'SET_NOTES': {
      const items = state.items.map((line) =>
        line.id === action.lineId ? { ...line, notes: normalizeNotes(action.notes) } : line,
      );

      return { ...state, items };
    }

    case 'REMOVE_ITEM':
      return { ...state, items: state.items.filter((line) => line.id !== action.lineId) };

    case 'CLEAR':
      return initialCartState();

    default:
      return state;
  }
}

export function getCartItemCount(items = []) {
  return items.reduce((sum, line) => sum + line.quantity, 0);
}

export function getCartTotals(items = []) {
  const subtotal = items.reduce(
    (sum, line) => sum + calculateLineSubtotal(line.unitPrice, line.quantity),
    0,
  );

  return {
    subtotal,
    total: subtotal,
    itemCount: getCartItemCount(items),
    lineCount: items.length,
  };
}

export function sanitizeStoredItems(rawItems) {
  if (!Array.isArray(rawItems)) return [];

  return rawItems
    .filter(
      (line) =>
        line &&
        isValidProductId(line.productId) &&
        isValidProductName(line.productName) &&
        typeof line.unitPrice === 'number' &&
        isValidUnitPrice(line.unitPrice),
    )
    .slice(0, APP_CONFIG.orders.maxItemsPerOrder)
    .map((line) => {
      const allowsTemperatureSelection = Boolean(line.allowsTemperatureSelection);
      const quantity = Math.min(
        Math.max(Math.trunc(Number(line.quantity)) || 1, 1),
        APP_CONFIG.orders.maxQuantityPerItem,
      );

      return {
        id: typeof line.id === 'string' && line.id ? line.id : createId(),
        productId: line.productId,
        productName: line.productName,
        unitPrice: line.unitPrice,
        quantity,
        temperature:
          allowsTemperatureSelection && isValidTemperature(line.temperature)
            ? line.temperature
            : null,
        allowsTemperatureSelection,
        notes: typeof line.notes === 'string' ? normalizeNotes(line.notes) : '',
      };
    })
    .filter(
      (line) => !line.allowsTemperatureSelection || isValidTemperature(line.temperature),
    );
}

export function parseStoredCart(rawValue, now = Date.now()) {
  if (!rawValue) return [];

  try {
    const data = JSON.parse(rawValue);

    if (
      !data ||
      data.version !== CART_STORAGE_VERSION ||
      !Array.isArray(data.items) ||
      typeof data.savedAt !== 'number' ||
      now - data.savedAt > APP_CONFIG.storage.cartMaxAgeMs ||
      now < data.savedAt
    ) {
      return [];
    }

    return sanitizeStoredItems(data.items);
  } catch {
    return [];
  }
}

export function serializeCart(items, now = Date.now()) {
  return JSON.stringify({
    version: CART_STORAGE_VERSION,
    savedAt: now,
    items,
  });
}
