import { describe, expect, it } from 'vitest';
import {
  formatElapsed,
  formatOrderNumber,
  getDayRange,
  todayInputValue,
} from './date';

describe('getDayRange (America/Santiago)', () => {
  it('calcula el día de verano chileno con desfase UTC-3', () => {
    const { start, end } = getDayRange('2026-12-14');

    expect(start.toISOString()).toBe('2026-12-14T03:00:00.000Z');
    expect(end.toISOString()).toBe('2026-12-15T03:00:00.000Z');
  });

  it('calcula el día de invierno chileno con desfase UTC-4', () => {
    const { start, end } = getDayRange('2026-07-15');

    expect(start.toISOString()).toBe('2026-07-15T04:00:00.000Z');
    expect(end.toISOString()).toBe('2026-07-16T04:00:00.000Z');
  });

  it('rechaza fechas inválidas', () => {
    expect(() => getDayRange('')).toThrow(/Fecha inválida/);
    expect(() => getDayRange('2026-13-40')).toThrow(/Fecha inválida/);
  });
});

describe('todayInputValue', () => {
  it('usa la fecha de Santiago, no la UTC del navegador', () => {
    // 02:00 UTC del 14 de diciembre = 23:00 del 13 en Santiago (UTC-3).
    expect(todayInputValue(new Date('2026-12-14T02:00:00Z'))).toBe('2026-12-13');
  });
});

describe('formatElapsed', () => {
  const now = new Date('2026-12-14T15:30:00Z');

  it('muestra minutos y horas transcurridas', () => {
    expect(formatElapsed(new Date('2026-12-14T15:29:40Z'), now)).toBe('Ahora');
    expect(formatElapsed(new Date('2026-12-14T15:20:00Z'), now)).toBe('Hace 10 min');
    expect(formatElapsed(new Date('2026-12-14T14:20:00Z'), now)).toBe('Hace 1 h 10 min');
    expect(formatElapsed(new Date('2026-12-14T13:30:00Z'), now)).toBe('Hace 2 h');
  });
});

describe('formatOrderNumber', () => {
  it('rellena con ceros', () => {
    expect(formatOrderNumber(7)).toBe('#0007');
    expect(formatOrderNumber(1250)).toBe('#1250');
    expect(formatOrderNumber(null)).toBe('—');
  });
});
