import { APP_CONFIG, isValidTableNumber } from '../config/appConfig';
import { calculateLineSubtotal } from './currency';

export const TEMPERATURE = {
  HOT: 'hot',
  COLD: 'cold',
};

export const TEMPERATURE_LABELS = {
  [TEMPERATURE.HOT]: 'Caliente',
  [TEMPERATURE.COLD]: 'Frío',
};

export function isValidTemperature(value) {
  return value === TEMPERATURE.HOT || value === TEMPERATURE.COLD;
}

export function normalizeNotes(notes) {
  return String(notes ?? '')
    .trim()
    .slice(0, APP_CONFIG.orders.maxNotesLength);
}

export function isValidProductId(value) {
  return (
    typeof value === 'string' &&
    value.trim().length > 0 &&
    value.length <= APP_CONFIG.orders.maxProductIdLength
  );
}

export function isValidProductName(value) {
  return (
    typeof value === 'string' &&
    value.trim().length > 0 &&
    value.length <= APP_CONFIG.orders.maxProductNameLength
  );
}

export function isValidUnitPrice(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

export function validateQuantity(quantity) {
  return (
    Number.isInteger(quantity) &&
    quantity >= 1 &&
    quantity <= APP_CONFIG.orders.maxQuantityPerItem
  );
}

export function validateCartForOrder({ tableNumber, items }) {
  const errors = [];

  if (!isValidTableNumber(tableNumber)) {
    errors.push('Selecciona una mesa válida antes de enviar.');
  }

  if (!Array.isArray(items) || items.length === 0) {
    errors.push('Agrega al menos un producto a la comanda.');
  } else if (items.length > APP_CONFIG.orders.maxItemsPerOrder) {
    errors.push(`Una comanda no puede tener más de ${APP_CONFIG.orders.maxItemsPerOrder} líneas.`);
  }

  if (Array.isArray(items)) {
    items.forEach((item, index) => {
      const position = index + 1;

      if (!item || typeof item !== 'object' || Array.isArray(item)) {
        errors.push(`La línea ${position} no tiene un producto válido.`);
        return;
      }

      if (!isValidProductId(item.productId)) {
        errors.push(`La línea ${position} no tiene un producto válido.`);
        return;
      }

      if (!isValidProductName(item.productName)) {
        errors.push(`La línea ${position} no tiene nombre de producto.`);
      }

      if (!isValidUnitPrice(item.unitPrice)) {
        errors.push(`La línea ${position} tiene un precio inválido.`);
      }

      if (!validateQuantity(item.quantity)) {
        errors.push(
          `La línea ${position}: la cantidad de "${item.productName ?? 'producto'}" debe ser un entero entre 1 y ${APP_CONFIG.orders.maxQuantityPerItem}.`,
        );
      }

      if (isValidUnitPrice(item.unitPrice) && validateQuantity(item.quantity)) {
        const lineSubtotal = calculateLineSubtotal(item.unitPrice, item.quantity);
        if (!Number.isSafeInteger(lineSubtotal)) {
          errors.push(`La línea ${position} tiene un precio demasiado alto.`);
        }
      }

      if (item.allowsTemperatureSelection && !isValidTemperature(item.temperature)) {
        errors.push(`Selecciona caliente o frío para "${item.productName ?? 'producto'}".`);
      }

      if (!item.allowsTemperatureSelection && item.temperature != null) {
        errors.push(`"${item.productName ?? 'producto'}" no permite seleccionar temperatura.`);
      }

      if (item.notes != null && typeof item.notes !== 'string') {
        errors.push(`La observación de "${item.productName ?? 'producto'}" no es válida.`);
      } else if (
        typeof item.notes === 'string' &&
        item.notes.length > APP_CONFIG.orders.maxNotesLength
      ) {
        errors.push(`La observación de "${item.productName ?? 'producto'}" es demasiado larga.`);
      }
    });
  }

  const subtotal = Array.isArray(items)
    ? items.reduce((sum, item) => sum + calculateLineSubtotal(item?.unitPrice, item?.quantity), 0)
    : 0;

  return {
    valid: errors.length === 0,
    errors,
    subtotal,
    total: subtotal,
  };
}

export function buildOrderPayload({ tableNumber, items, userId }) {
  const validation = validateCartForOrder({ tableNumber, items });

  if (!validation.valid) {
    const error = new Error(validation.errors[0]);
    error.validationErrors = validation.errors;
    throw error;
  }

  const normalizedItems = items.map((item) => ({
    productId: item.productId,
    productName: item.productName.trim(),
    unitPrice: item.unitPrice,
    quantity: item.quantity,
    subtotal: calculateLineSubtotal(item.unitPrice, item.quantity),
    temperature: item.allowsTemperatureSelection ? item.temperature : null,
    notes: normalizeNotes(item.notes),
  }));

  const subtotal = normalizedItems.reduce((sum, item) => sum + item.subtotal, 0);

  if (!Number.isSafeInteger(subtotal)) {
    const error = new Error('El total de la comanda es demasiado alto.');
    error.validationErrors = [error.message];
    throw error;
  }

  return {
    tableNumber,
    items: normalizedItems,
    subtotal,
    total: subtotal,
    status: 'PENDING',
    createdBy: userId,
  };
}
