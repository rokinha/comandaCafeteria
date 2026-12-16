import { APP_CONFIG } from '../config/appConfig';

const TIME_ZONE = APP_CONFIG.timezone;

function getTimeZoneOffsetMs(date, timeZone = TIME_ZONE) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(date);

  const values = Object.fromEntries(
    parts.filter((part) => part.type !== 'literal').map((part) => [part.type, part.value]),
  );

  const asUtc = Date.UTC(
    Number(values.year),
    Number(values.month) - 1,
    Number(values.day),
    Number(values.hour),
    Number(values.minute),
    Number(values.second),
  );

  return asUtc - date.getTime();
}

function zonedDayStart(year, month, day) {
  // Se usa el mediodía para calcular el desfase y evitar ambigüedades
  // en los cambios de horario de verano de Chile.
  const noonUtc = Date.UTC(year, month - 1, day, 12, 0, 0);
  const offset = getTimeZoneOffsetMs(new Date(noonUtc));
  return new Date(Date.UTC(year, month - 1, day, 0, 0, 0) - offset);
}

export function toDate(value) {
  if (!value) return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  if (typeof value.toDate === 'function') return value.toDate();
  if (typeof value === 'number') return new Date(value);

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function formatTime(value) {
  const date = toDate(value);
  if (!date) return '—';

  return new Intl.DateTimeFormat(APP_CONFIG.locale, {
    timeZone: TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

export function formatDate(value) {
  const date = toDate(value);
  if (!date) return '—';

  return new Intl.DateTimeFormat(APP_CONFIG.locale, {
    timeZone: TIME_ZONE,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}

export function formatDateTime(value) {
  const date = toDate(value);
  if (!date) return '—';

  return new Intl.DateTimeFormat(APP_CONFIG.locale, {
    timeZone: TIME_ZONE,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

export function formatDayLong(dateString) {
  const [year, month, day] = String(dateString).split('-').map(Number);
  if (!year || !month || !day) return '—';

  const date = zonedDayStart(year, month, day);
  const label = new Intl.DateTimeFormat(APP_CONFIG.locale, {
    timeZone: TIME_ZONE,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date);

  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function formatElapsed(from, now = new Date()) {
  const start = toDate(from);
  if (!start) return '';

  const minutes = Math.max(0, Math.floor((now.getTime() - start.getTime()) / 60000));

  if (minutes < 1) return 'Ahora';
  if (minutes < 60) return `Hace ${minutes} min`;

  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;

  if (remaining === 0) return `Hace ${hours} h`;
  return `Hace ${hours} h ${remaining} min`;
}

export function todayInputValue(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

export function currentMonthValue(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
  }).format(now);
}

export function getMonthRange(monthString) {
  const [year, month] = String(monthString).split('-').map(Number);

  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    year < 2000 ||
    year > 2100 ||
    month < 1 ||
    month > 12
  ) {
    throw new Error('Mes inválido. Usa el formato AAAA-MM.');
  }

  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const monthText = String(month).padStart(2, '0');

  return {
    startDate: `${year}-${monthText}-01`,
    endDate: `${year}-${monthText}-${String(lastDay).padStart(2, '0')}`,
  };
}

export function getDayRange(dateString) {
  const [year, month, day] = String(dateString).split('-').map(Number);

  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    year < 2000 ||
    year > 2100 ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  ) {
    throw new Error('Fecha inválida. Usa el formato AAAA-MM-DD.');
  }

  const start = zonedDayStart(year, month, day);
  const nextDay = new Date(Date.UTC(year, month - 1, day + 1, 12, 0, 0));
  const end = zonedDayStart(
    nextDay.getUTCFullYear(),
    nextDay.getUTCMonth() + 1,
    nextDay.getUTCDate(),
  );

  return { start, end };
}

export function formatOrderNumber(orderNumber) {
  if (orderNumber === null || orderNumber === undefined || orderNumber === '') return '—';

  const number = Number(orderNumber);
  if (!Number.isFinite(number) || number <= 0) return '—';

  return `#${String(number).padStart(4, '0')}`;
}
