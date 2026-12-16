import { describe, expect, it } from 'vitest';
import {
  ORDER_STATUS,
  getNextOrderStatus,
  isValidOrderStatus,
  isValidOrderTransition,
} from './orderStatus';

describe('secuencia de estados de comanda', () => {
  it('define el siguiente estado en el orden correcto', () => {
    expect(getNextOrderStatus(ORDER_STATUS.PENDING)).toBe(ORDER_STATUS.PREPARING);
    expect(getNextOrderStatus(ORDER_STATUS.PREPARING)).toBe(ORDER_STATUS.READY);
    expect(getNextOrderStatus(ORDER_STATUS.READY)).toBe(ORDER_STATUS.DELIVERED);
    expect(getNextOrderStatus(ORDER_STATUS.DELIVERED)).toBeNull();
  });

  it('acepta únicamente transiciones al siguiente estado', () => {
    expect(isValidOrderTransition('PENDING', 'PREPARING')).toBe(true);
    expect(isValidOrderTransition('PREPARING', 'READY')).toBe(true);
    expect(isValidOrderTransition('READY', 'DELIVERED')).toBe(true);
  });

  it('rechaza saltos, retrocesos y cambios tras DELIVERED', () => {
    expect(isValidOrderTransition('PENDING', 'READY')).toBe(false);
    expect(isValidOrderTransition('PENDING', 'DELIVERED')).toBe(false);
    expect(isValidOrderTransition('PREPARING', 'DELIVERED')).toBe(false);
    expect(isValidOrderTransition('PREPARING', 'PENDING')).toBe(false);
    expect(isValidOrderTransition('READY', 'PREPARING')).toBe(false);
    expect(isValidOrderTransition('DELIVERED', 'PENDING')).toBe(false);
    expect(isValidOrderTransition('DELIVERED', 'DELIVERED')).toBe(false);
    expect(isValidOrderTransition('PENDING', 'PENDING')).toBe(false);
  });

  it('reconoce solo los cuatro estados válidos', () => {
    expect(isValidOrderStatus('PENDING')).toBe(true);
    expect(isValidOrderStatus('DELIVERED')).toBe(true);
    expect(isValidOrderStatus('CANCELLED')).toBe(false);
  });
});
