import { describe, expect, it } from 'vitest';
import { buildOrderPayload, validateCartForOrder } from './validation';

const LATTE_ITEM = {
  productId: 'latte',
  productName: 'Latte',
  unitPrice: 3200,
  quantity: 2,
  allowsTemperatureSelection: true,
  temperature: 'hot',
  notes: '  sin azúcar ',
};

const MUFFIN_ITEM = {
  productId: 'muffin',
  productName: 'Muffin',
  unitPrice: 2400,
  quantity: 1,
  allowsTemperatureSelection: false,
  temperature: null,
  notes: '',
};

describe('validateCartForOrder', () => {
  it('acepta una comanda válida y calcula el total', () => {
    const result = validateCartForOrder({
      tableNumber: 4,
      items: [LATTE_ITEM, MUFFIN_ITEM],
    });

    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.total).toBe(3200 * 2 + 2400);
  });

  it('rechaza mesas fuera del rango configurado', () => {
    expect(validateCartForOrder({ tableNumber: 0, items: [MUFFIN_ITEM] }).valid).toBe(false);
    expect(validateCartForOrder({ tableNumber: 13, items: [MUFFIN_ITEM] }).valid).toBe(false);
  });

  it('rechaza un carrito vacío', () => {
    const result = validateCartForOrder({ tableNumber: 1, items: [] });

    expect(result.valid).toBe(false);
    expect(result.errors.join(' ')).toMatch(/al menos un producto/i);
  });

  it('rechaza cantidades inválidas', () => {
    const result = validateCartForOrder({
      tableNumber: 1,
      items: [{ ...MUFFIN_ITEM, quantity: 1.5 }],
    });

    expect(result.valid).toBe(false);
    expect(result.errors.join(' ')).toMatch(/entero entre 1 y 20/i);
  });

  it('exige temperatura en productos que la permiten', () => {
    const result = validateCartForOrder({
      tableNumber: 1,
      items: [{ ...LATTE_ITEM, temperature: null }],
    });

    expect(result.valid).toBe(false);
    expect(result.errors.join(' ')).toMatch(/Selecciona caliente o frío/i);
  });

  it('rechaza temperatura en productos que no la permiten', () => {
    const result = validateCartForOrder({
      tableNumber: 1,
      items: [{ ...MUFFIN_ITEM, temperature: 'hot' }],
    });

    expect(result.valid).toBe(false);
  });

  it('valida precios y observaciones', () => {
    const result = validateCartForOrder({
      tableNumber: 1,
      items: [
        { ...MUFFIN_ITEM, unitPrice: -100 },
        { ...MUFFIN_ITEM, productId: 'otro', unitPrice: 1000, notes: 'x'.repeat(141) },
      ],
    });

    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThanOrEqual(2);
  });
});

describe('buildOrderPayload', () => {
  it('copia nombre y precio del producto y normaliza los datos', () => {
    const payload = buildOrderPayload({
      tableNumber: 3,
      userId: 'uid-123',
      items: [LATTE_ITEM, MUFFIN_ITEM],
    });

    expect(payload).toMatchObject({
      tableNumber: 3,
      status: 'PENDING',
      createdBy: 'uid-123',
      subtotal: 8800,
      total: 8800,
    });
    expect(payload.items[0]).toEqual({
      productId: 'latte',
      productName: 'Latte',
      unitPrice: 3200,
      quantity: 2,
      subtotal: 6400,
      temperature: 'hot',
      notes: 'sin azúcar',
    });
    expect(payload.items[1].temperature).toBeNull();
  });

  it('lanza un error con la primera validación fallida', () => {
    expect(() =>
      buildOrderPayload({
        tableNumber: 99,
        userId: 'uid-123',
        items: [MUFFIN_ITEM],
      }),
    ).toThrow(/mesa válida/i);
  });

  it('nunca acepta precios negativos ni totales manipulados', () => {
    expect(() =>
      buildOrderPayload({
        tableNumber: 1,
        userId: 'uid-123',
        items: [{ ...MUFFIN_ITEM, unitPrice: -500, subtotal: 999999 }],
      }),
    ).toThrow();
  });
});
