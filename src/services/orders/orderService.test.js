import { describe, expect, it, vi } from 'vitest';
import { persistOrder } from './orderService';

const PAYLOAD = {
  tableNumber: 4,
  items: [
    {
      productId: 'latte',
      productName: 'Latte',
      unitPrice: 3200,
      quantity: 2,
      subtotal: 6400,
      temperature: 'hot',
      notes: '',
    },
  ],
  subtotal: 6400,
  total: 6400,
  status: 'PENDING',
  createdBy: 'uid-staff',
};

function createFakeTransaction({ existingOrder = null, counterValue = 0 } = {}) {
  const sets = [];

  return {
    sets,
    get: vi.fn((ref) => {
      if (ref.kind === 'order') {
        return Promise.resolve({
          id: 'order-1',
          exists: () => existingOrder !== null,
          data: () => existingOrder,
        });
      }

      return Promise.resolve({
        exists: () => counterValue !== null,
        data: () => ({ value: counterValue }),
      });
    }),
    set: vi.fn((ref, data) => {
      sets.push({ ref, data });
    }),
  };
}

const orderRef = { kind: 'order' };
const counterRef = { kind: 'counter' };

describe('persistOrder', () => {
  it('crea la comanda y asigna el siguiente número correlativo', async () => {
    const transaction = createFakeTransaction({ counterValue: 9 });

    const result = await persistOrder(transaction, {
      orderRef,
      counterRef,
      payload: PAYLOAD,
    });

    expect(result).toEqual({ orderNumber: 10, duplicate: false });
    expect(transaction.set).toHaveBeenCalledTimes(2);

    const counterWrite = transaction.sets.find((entry) => entry.ref === counterRef);
    const orderWrite = transaction.sets.find((entry) => entry.ref === orderRef);

    expect(counterWrite.data).toEqual({ value: 10 });
    expect(orderWrite.data).toMatchObject({
      ...PAYLOAD,
      orderNumber: 10,
    });
    expect(orderWrite.data.createdAt).toBeDefined();
    expect(orderWrite.data.updatedAt).toBeDefined();
  });

  it('inicializa el contador si no existe', async () => {
    const transaction = createFakeTransaction({ counterValue: null });

    const result = await persistOrder(transaction, {
      orderRef,
      counterRef,
      payload: PAYLOAD,
    });

    expect(result).toEqual({ orderNumber: 1, duplicate: false });
  });

  it('no duplica una comanda si el identificador ya existe', async () => {
    const transaction = createFakeTransaction({
      existingOrder: { orderNumber: 7 },
      counterValue: 7,
    });

    const result = await persistOrder(transaction, {
      orderRef,
      counterRef,
      payload: PAYLOAD,
    });

    expect(result).toEqual({ orderNumber: 7, duplicate: true });
    expect(transaction.set).not.toHaveBeenCalled();
  });
});
