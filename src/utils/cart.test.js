import { describe, expect, it } from 'vitest';
import {
  CART_STORAGE_VERSION,
  cartReducer,
  createCartLine,
  getCartItemCount,
  getCartTotals,
  initialCartState,
  parseStoredCart,
  sanitizeStoredItems,
  serializeCart,
} from './cart';

const LATTE = {
  id: 'latte',
  name: 'Latte',
  price: 3200,
  allowsTemperatureSelection: true,
};

const MUFFIN = {
  id: 'muffin',
  name: 'Muffin',
  price: 2400,
  allowsTemperatureSelection: false,
};

function addLine(state, line) {
  return cartReducer(state, { type: 'ADD_ITEM', line });
}

describe('límite de líneas del carrito', () => {
  it('cuenta 5 unidades del mismo producto como una sola línea', () => {
    let state = initialCartState();
    state = addLine(
      state,
      createCartLine({ product: LATTE, quantity: 2, temperature: 'hot', notes: '' }),
    );
    state = addLine(
      state,
      createCartLine({ product: LATTE, quantity: 3, temperature: 'hot', notes: '' }),
    );

    expect(state.items).toHaveLength(1);
    expect(state.items[0].quantity).toBe(5);
  });

  it('permite 12 líneas distintas y descarta la 13', () => {
    let state = initialCartState();

    for (let index = 0; index < 12; index += 1) {
      state = addLine(
        state,
        createCartLine({
          product: {
            id: `producto-${index}`,
            name: `Producto ${index}`,
            price: 1000 + index * 100,
            allowsTemperatureSelection: false,
          },
          quantity: 1,
          temperature: null,
          notes: '',
        }),
      );
    }

    expect(state.items).toHaveLength(12);

    const withThirteenth = addLine(
      state,
      createCartLine({
        product: {
          id: 'producto-12',
          name: 'Producto 12',
          price: 2200,
          allowsTemperatureSelection: false,
        },
        quantity: 1,
        temperature: null,
        notes: '',
      }),
    );

    expect(withThirteenth.items).toHaveLength(12);
    expect(withThirteenth.items.some((line) => line.productId === 'producto-12')).toBe(false);
  });
});

describe('createCartLine', () => {
  it('crea una línea con precio, temperatura y observación normalizada', () => {
    const line = createCartLine({
      product: LATTE,
      quantity: 2,
      temperature: 'hot',
      notes: '  sin azúcar  ',
    });

    expect(line).toMatchObject({
      productId: 'latte',
      productName: 'Latte',
      unitPrice: 3200,
      quantity: 2,
      temperature: 'hot',
      allowsTemperatureSelection: true,
      notes: 'sin azúcar',
    });
    expect(line.id).toBeTruthy();
  });

  it('exige temperatura cuando el producto la permite', () => {
    expect(() => createCartLine({ product: LATTE, quantity: 1 })).toThrow(
      /Selecciona caliente o frío/,
    );
  });

  it('ignora la temperatura en productos que no la permiten', () => {
    const line = createCartLine({
      product: MUFFIN,
      quantity: 1,
      temperature: 'cold',
    });

    expect(line.temperature).toBeNull();
  });

  it.each([0, -1, 1.5, 21])('rechaza la cantidad inválida %s', (quantity) => {
    expect(() => createCartLine({ product: MUFFIN, quantity })).toThrow(/cantidad/i);
  });
});

describe('cartReducer', () => {
  it('fusiona líneas idénticas y mantiene el identificador original', () => {
    const first = createCartLine({ product: MUFFIN, quantity: 1 });
    const second = createCartLine({ product: MUFFIN, quantity: 2, notes: '' });

    const state = addLine(addLine(initialCartState(), first), second);

    expect(state.items).toHaveLength(1);
    expect(state.items[0].id).toBe(first.id);
    expect(state.items[0].quantity).toBe(3);
  });

  it('no fusiona líneas con observaciones distintas', () => {
    const plain = createCartLine({ product: MUFFIN, quantity: 1 });
    const noted = createCartLine({ product: MUFFIN, quantity: 1, notes: 'sin pasas' });

    const state = addLine(addLine(initialCartState(), plain), noted);

    expect(state.items).toHaveLength(2);
  });

  it('no fusiona temperaturas distintas', () => {
    const hot = createCartLine({ product: LATTE, quantity: 1, temperature: 'hot' });
    const cold = createCartLine({ product: LATTE, quantity: 1, temperature: 'cold' });

    const state = addLine(addLine(initialCartState(), hot), cold);

    expect(state.items).toHaveLength(2);
  });

  it('limita la cantidad al máximo permitido', () => {
    const line = createCartLine({ product: MUFFIN, quantity: 19 });
    const state = addLine(addLine(initialCartState(), line), {
      ...line,
      id: 'otra-linea',
    });

    expect(state.items[0].quantity).toBe(20);
  });

  it('actualiza cantidades, observaciones y elimina líneas', () => {
    const line = createCartLine({ product: MUFFIN, quantity: 1 });
    let state = addLine(initialCartState(), line);

    state = cartReducer(state, { type: 'SET_QUANTITY', lineId: line.id, quantity: 4 });
    expect(state.items[0].quantity).toBe(4);

    state = cartReducer(state, { type: 'SET_QUANTITY', lineId: line.id, quantity: 0 });
    expect(state.items).toHaveLength(1);
    expect(state.items[0].quantity).toBe(1);

    state = cartReducer(state, { type: 'SET_NOTES', lineId: line.id, notes: '  tibio ' });
    expect(state.items[0].notes).toBe('tibio');

    state = cartReducer(state, { type: 'REMOVE_ITEM', lineId: line.id });
    expect(state.items).toHaveLength(0);
  });

  it('vacía el carrito', () => {
    const state = cartReducer(addLine(initialCartState(), createCartLine({ product: MUFFIN, quantity: 2 })), {
      type: 'CLEAR',
    });

    expect(state.items).toEqual([]);
  });
});

describe('totales del carrito', () => {
  it('calcula subtotales y total general', () => {
    const latte = createCartLine({ product: LATTE, quantity: 2, temperature: 'hot' });
    const muffin = createCartLine({ product: MUFFIN, quantity: 3 });
    const items = [latte, muffin];

    expect(getCartTotals(items)).toEqual({
      subtotal: 3200 * 2 + 2400 * 3,
      total: 3200 * 2 + 2400 * 3,
      itemCount: 5,
      lineCount: 2,
    });
    expect(getCartItemCount(items)).toBe(5);
  });

  it('devuelve cero con un carrito vacío', () => {
    expect(getCartTotals([])).toEqual({
      subtotal: 0,
      total: 0,
      itemCount: 0,
      lineCount: 0,
    });
  });
});

describe('persistencia del carrito', () => {
  it('serializa y restaura un carrito vigente', () => {
    const items = [createCartLine({ product: LATTE, quantity: 2, temperature: 'cold' })];
    const now = 1_800_000_000_000;
    const restored = parseStoredCart(serializeCart(items, now), now + 60_000);

    expect(restored).toHaveLength(1);
    expect(restored[0]).toMatchObject({
      productId: 'latte',
      quantity: 2,
      temperature: 'cold',
    });
  });

  it('descarta carritos vencidos o corruptos', () => {
    const now = 1_800_000_000_000;
    const items = [createCartLine({ product: MUFFIN, quantity: 1 })];

    expect(parseStoredCart(serializeCart(items, now), now + 13 * 60 * 60 * 1000)).toEqual([]);
    expect(parseStoredCart('{no-json')).toEqual([]);
    expect(parseStoredCart(JSON.stringify({ version: 99, items: [], savedAt: now }), now)).toEqual(
      [],
    );
  });

  it('sanea cantidades y elimina líneas sin temperatura obligatoria', () => {
    const raw = [
      {
        productId: 'latte',
        productName: 'Latte',
        unitPrice: 3200,
        quantity: 999,
        allowsTemperatureSelection: true,
        temperature: null,
      },
      {
        productId: 'muffin',
        productName: 'Muffin',
        unitPrice: 2400,
        quantity: 1.8,
        allowsTemperatureSelection: false,
      },
      { productId: 'invalido' },
    ];

    const sanitized = sanitizeStoredItems(raw);

    expect(sanitized).toHaveLength(1);
    expect(sanitized[0]).toMatchObject({
      productId: 'muffin',
      quantity: 1,
      temperature: null,
    });
  });

  it('limita cantidades almacenadas fuera de rango', () => {
    const sanitized = sanitizeStoredItems([
      {
        productId: 'muffin',
        productName: 'Muffin',
        unitPrice: 2400,
        quantity: 999,
        allowsTemperatureSelection: false,
      },
    ]);

    expect(sanitized[0].quantity).toBe(20);
  });

  it('descarta precios no enteros o manipulados del carrito guardado', () => {
    const sanitized = sanitizeStoredItems([
      {
        productId: 'muffin',
        productName: 'Muffin',
        unitPrice: 2400.5,
        quantity: 1,
        allowsTemperatureSelection: false,
      },
      {
        productId: 'latte',
        productName: 'Latte',
        unitPrice: 3200,
        quantity: 1,
        allowsTemperatureSelection: true,
        temperature: 'hot',
      },
    ]);

    expect(sanitized).toHaveLength(1);
    expect(sanitized[0].productId).toBe('latte');
  });

  it('incluye la versión del formato', () => {
    const data = JSON.parse(serializeCart([], 123));

    expect(data.version).toBe(CART_STORAGE_VERSION);
    expect(data.savedAt).toBe(123);
    expect(data.items).toEqual([]);
  });
});
