import { describe, expect, it } from 'vitest';
import { APP_CONFIG, isValidTableNumber, TABLE_NUMBERS } from './appConfig';

describe('configuración de Imagina Cafetería', () => {
  it('usa el nombre visible confirmado', () => {
    expect(APP_CONFIG.name).toBe('Imagina Cafetería');
  });

  it('configura exactamente 8 mesas', () => {
    expect(APP_CONFIG.tables).toEqual({ min: 1, max: 8 });
    expect(TABLE_NUMBERS).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });

  it('acepta solo mesas dentro del rango confirmado', () => {
    expect(isValidTableNumber(1)).toBe(true);
    expect(isValidTableNumber(8)).toBe(true);
    expect(isValidTableNumber(9)).toBe(false);
    expect(isValidTableNumber(0)).toBe(false);
    expect(isValidTableNumber('4')).toBe(false);
    expect(isValidTableNumber(4.5)).toBe(false);
  });
});
