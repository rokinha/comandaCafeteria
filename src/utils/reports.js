import { APP_CONFIG } from '../config/appConfig';
import { ORDER_STATUS } from '../constants/orderStatus';
import { getDayRange, getMonthRange, toDate } from './date';

export const REPORT_MODE = {
  DAY: 'day',
  MONTH: 'month',
  CUSTOM: 'custom',
};

const CSV_DELIMITER = ';';
const CSV_HEADERS = [
  'Número de comanda',
  'Fecha',
  'Hora',
  'Mesa',
  'Producto',
  'Cantidad',
  'Precio unitario',
  'Subtotal',
  'Total de la comanda',
];

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: APP_CONFIG.timezone,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const timeFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: APP_CONFIG.timezone,
  hourCycle: 'h23',
  hour: '2-digit',
  minute: '2-digit',
});

function getParts(formatter, date) {
  return Object.fromEntries(
    formatter
      .formatToParts(date)
      .filter((part) => part.type !== 'literal')
      .map((part) => [part.type, part.value]),
  );
}

export function formatCsvDate(value) {
  const date = toDate(value);
  if (!date) return '';

  const parts = getParts(dateFormatter, date);
  return `${parts.day}-${parts.month}-${parts.year}`;
}

export function formatCsvTime(value) {
  const date = toDate(value);
  if (!date) return '';

  const parts = getParts(timeFormatter, date);
  return `${parts.hour}:${parts.minute}`;
}

export function resolveReportRange({ mode, day, month, startDate, endDate }) {
  if (mode === REPORT_MODE.DAY) {
    getDayRange(day);
    return { startDate: day, endDate: day };
  }

  if (mode === REPORT_MODE.MONTH) {
    return getMonthRange(month);
  }

  if (mode === REPORT_MODE.CUSTOM) {
    const startRange = getDayRange(startDate);
    const endRange = getDayRange(endDate);

    if (startRange.start >= endRange.end) {
      throw new Error('La fecha inicial no puede ser posterior a la fecha final.');
    }

    return { startDate, endDate };
  }

  throw new Error('Período de reporte inválido.');
}

export function isDeliveredOrder(order) {
  return Boolean(order) && order.status === ORDER_STATUS.DELIVERED;
}

/**
 * Resume las ventas usando exclusivamente comandas DELIVERED.
 * El filtro se repite aquí aunque la consulta ya lo aplique, como defensa
 * adicional ante datos o llamadas incorrectas.
 */
export function buildSalesReport(orders = []) {
  const deliveredOrders = Array.isArray(orders) ? orders.filter(isDeliveredOrder) : [];
  const productMap = new Map();

  let totalSold = 0;
  let totalUnits = 0;

  deliveredOrders.forEach((order) => {
    const orderTotal = Number(order.total);
    if (Number.isFinite(orderTotal)) totalSold += orderTotal;

    const items = Array.isArray(order.items) ? order.items : [];

    items.forEach((item) => {
      if (!item) return;

      const quantity = Number(item.quantity);
      const unitPrice = Number(item.unitPrice);
      const rawSubtotal = Number(item.subtotal);
      const safeQuantity = Number.isFinite(quantity) ? quantity : 0;
      const safeUnitPrice = Number.isFinite(unitPrice) ? unitPrice : 0;
      const safeSubtotal = Number.isFinite(rawSubtotal)
        ? rawSubtotal
        : safeUnitPrice * safeQuantity;

      totalUnits += safeQuantity;

      const key = item.productId || item.productName || 'desconocido';
      const current = productMap.get(key) || {
        productId: item.productId ?? '',
        productName: item.productName || 'Producto',
        quantity: 0,
        subtotal: 0,
      };

      current.quantity += safeQuantity;
      current.subtotal += safeSubtotal;
      if (item.productName) current.productName = item.productName;
      productMap.set(key, current);
    });
  });

  const products = [...productMap.values()].sort(
    (a, b) =>
      b.quantity - a.quantity ||
      b.subtotal - a.subtotal ||
      a.productName.localeCompare(b.productName, 'es'),
  );

  return {
    deliveredOrderCount: deliveredOrders.length,
    totalSold,
    totalUnits,
    products,
  };
}

function protectCsvText(value) {
  let text = String(value ?? '');

  if (/^[=+\-@\t\r]/.test(text)) {
    text = `'${text}`;
  }

  return text;
}

function escapeCsvField(value) {
  const text = String(value ?? '');

  if (text.includes('"') || text.includes(CSV_DELIMITER) || /[\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }

  return text;
}

function formatCsvNumber(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return '';
  return String(number).replace('.', ',');
}

/**
 * Genera un CSV con una fila por línea de producto, usando solo comandas
 * DELIVERED. Incluye BOM y delimitador ";" para Excel en español de Chile.
 */
export function buildSalesCsv(orders = []) {
  const deliveredOrders = (Array.isArray(orders) ? orders : [])
    .filter(isDeliveredOrder)
    .sort((a, b) => {
      const dateA = toDate(a.createdAt)?.getTime() ?? 0;
      const dateB = toDate(b.createdAt)?.getTime() ?? 0;

      if (dateA !== dateB) return dateA - dateB;
      return Number(a.orderNumber) - Number(b.orderNumber);
    });

  const rows = [CSV_HEADERS.map(escapeCsvField).join(CSV_DELIMITER)];

  deliveredOrders.forEach((order) => {
    const items = Array.isArray(order.items) ? order.items : [];
    const date = formatCsvDate(order.createdAt);
    const time = formatCsvTime(order.createdAt);

    items.forEach((item) => {
      if (!item) return;

      const row = [
        formatCsvNumber(order.orderNumber),
        date,
        time,
        formatCsvNumber(order.tableNumber),
        protectCsvText(item.productName),
        formatCsvNumber(item.quantity),
        formatCsvNumber(item.unitPrice),
        formatCsvNumber(item.subtotal),
        formatCsvNumber(order.total),
      ];

      rows.push(row.map(escapeCsvField).join(CSV_DELIMITER));
    });
  });

  return `\uFEFF${rows.join('\r\n')}`;
}

export function buildSalesCsvFilename(startDate, endDate) {
  return `ventas-imagina-cafeteria_${startDate}_a_${endDate}.csv`;
}

export function downloadCsv(filename, csvContent) {
  if (
    typeof document === 'undefined' ||
    typeof URL === 'undefined' ||
    typeof URL.createObjectURL !== 'function'
  ) {
    return false;
  }

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);

  return true;
}
