/**
 * Configuración operativa de Imagina Cafetería.
 *
 * Las mesas y la identidad ya fueron confirmadas con el negocio. Los valores
 * operativos restantes (límites, sonido y almacenamiento) se mantienen igual
 * que en la versión validada del MVP.
 */
export const APP_CONFIG = {
  name: 'Imagina Cafetería',
  locale: 'es-CL',
  currency: 'CLP',
  timezone: 'America/Santiago',

  tables: {
    // Confirmado: el salón trabaja con 8 mesas.
    min: 1,
    max: 8,
  },

  orders: {
    activeLimit: 60,
    historyPageSize: 20,
    reportPageSize: 200,
    maxItemsPerOrder: 12,
    maxQuantityPerItem: 20,
    maxProductIdLength: 128,
    maxProductNameLength: 100,
    maxNotesLength: 140,
  },

  sound: {
    defaultEnabled: true,
    storageKey: 'comanda-cafe:sound-enabled',
  },

  storage: {
    cartKey: 'comanda-cafe:cart:v1',
    tableKey: 'comanda-cafe:table:v1',
    cartMaxAgeMs: 12 * 60 * 60 * 1000,
  },
};

export const TABLE_NUMBERS = Array.from(
  { length: APP_CONFIG.tables.max - APP_CONFIG.tables.min + 1 },
  (_, index) => APP_CONFIG.tables.min + index,
);

export function isValidTableNumber(value) {
  return Number.isInteger(value) && TABLE_NUMBERS.includes(value);
}
