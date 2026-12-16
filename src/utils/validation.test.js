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

  it('acepta comandas de 1, 6 y 12 líneas diferentes', () => {
    const lines = (count) =>
      Array.from({ length: count }, (_, index) => ({
        ...MUFFIN_ITEM,
        productId: `producto-${index}`,
        productName: `Producto ${index}`,
      }));

    expect(validateCartForOrder({ tableNumber: 1, items: lines(1) }).valid).toBe(true);
    expect(validateCartForOrder({ tableNumber: 1, items: lines(6) }).valid).toBe(true);
    expect(validateCartForOrder({ tableNumber: 1, items: lines(12) }).valid).toBe(true);
  });

  it('rechaza comandas de 13 líneas diferentes', () => {
    const tooMany = validateCartForOrder({
      tableNumber: 1,
      items: Array.from({ length: 13 }, (_, index) => ({
        ...MUFFIN_ITEM,
        productId: `producto-${index}`,
        productName: `Producto ${index}`,
      })),
    });

    expect(tooMany.valid).toBe(false);
    expect(tooMany.errors.join(' ')).toMatch(/más de 12 líneas/i);
  });

  it('acepta 12 líneas con cantidades distintas y recalcula el total', () => {
    const items = Array.from({ length: 12 }, (_, index) => ({
      ...MUFFIN_ITEM,
      productId: `producto-${index}`,
      productName: `Producto ${index}`,
      unitPrice: 1000 + index * 100,
      quantity: (index % 20) + 1,
    }));
    const expectedTotal = items.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0,
    );

    const result = validateCartForOrder({ tableNumber: 3, items });

    expect(result.valid).toBe(true);
    expect(result.total).toBe(expectedTotal);
  });

  it('rechaza una última línea inválida en una comanda de 12 líneas', () => {
    const items = Array.from({ length: 12 }, (_, index) => ({
      ...MUFFIN_ITEM,
      productId: `producto-${index}`,
      productName: `Producto ${index}`,
      ...(index === 11 ? { quantity: 21 } : {}),
    }));

    const result = validateCartForOrder({ tableNumber: 1, items });

    expect(result.valid).toBe(false);
    expect(result.errors.join(' ')).toMatch(/línea 12.*entero entre 1 y 20/i);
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

  it('valida todas las líneas, no solo la primera', () => {
    const result = validateCartForOrder({
      tableNumber: 2,
      items: [
        { ...MUFFIN_ITEM },
        { ...MUFFIN_ITEM, productId: 'latte', quantity: 0 },
        { ...MUFFIN_ITEM, productId: 'te', unitPrice: 1500.5 },
      ],
    });

    expect(result.valid).toBe(false);
    expect(result.errors.join(' ')).toMatch(/línea 2.*entero entre 1 y 20/i);
    expect(result.errors.join(' ')).toMatch(/línea 3.*precio inválido/i);
  });

  it('rechaza líneas malformadas y campos fuera de rango', () => {
    const result = validateCartForOrder({
      tableNumber: 1,
      items: [
        null,
        { ...MUFFIN_ITEM, productId: 'x'.repeat(129) },
        { ...MUFFIN_ITEM, productId: 'otro', productName: '   ' },
        { ...MUFFIN_ITEM, productId: 'otro2', unitPrice: '2400' },
        { ...MUFFIN_ITEM, productId: 'otro3', notes: { texto: 'no permitido' } },
        { ...MUFFIN_ITEM, productId: 'otro4', temperature: 'tibio' },
      ],
    });

    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThanOrEqual(6);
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

    expect(() =>
      buildOrderPayload({
        tableNumber: 1,
        userId: 'uid-123',
        items: [{ ...MUFFIN_ITEM, unitPrice: 1000.5 }],
      }),
    ).toThrow(/precio inválido/i);
  });

  it('recalcula subtotales y total de todas las líneas antes de crear la comanda', () => {
    const payload = buildOrderPayload({
      tableNumber: 5,
      userId: 'uid-123',
      items: [
        { ...LATTE_ITEM, subtotal: 999999 },
        { ...MUFFIN_ITEM, unitPrice: 2500, quantity: 3, subtotal: 1 },
      ],
    });

    expect(payload.items[0].subtotal).toBe(3200 * 2);
    expect(payload.items[1].subtotal).toBe(2500 * 3);
    expect(payload.subtotal).toBe(3200 * 2 + 2500 * 3);
    expect(payload.total).toBe(3200 * 2 + 2500 * 3);
    expect(payload.total).not.toBe(999999);
  });
});
