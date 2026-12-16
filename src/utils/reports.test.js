import { describe, expect, it } from 'vitest';
import {
  REPORT_MODE,
  buildSalesCsv,
  buildSalesCsvFilename,
  buildSalesReport,
  formatCsvDate,
  formatCsvTime,
  resolveReportRange,
} from './reports';

const DELIVERED_1 = {
  id: 'order-1',
  orderNumber: 7,
  tableNumber: 3,
  status: 'DELIVERED',
  total: 8800,
  createdAt: new Date('2026-12-14T15:30:00Z'),
  items: [
    {
      productId: 'latte',
      productName: 'Latte',
      unitPrice: 3200,
      quantity: 2,
      subtotal: 6400,
    },
    {
      productId: 'muffin',
      productName: 'Muffin',
      unitPrice: 2400,
      quantity: 1,
      subtotal: 2400,
    },
  ],
};

const DELIVERED_2 = {
  id: 'order-2',
  orderNumber: 8,
  tableNumber: 1,
  status: 'DELIVERED',
  total: 4800,
  createdAt: new Date('2026-12-14T16:00:00Z'),
  items: [
    {
      productId: 'muffin',
      productName: 'Muffin',
      unitPrice: 2400,
      quantity: 2,
      subtotal: 4800,
    },
  ],
};

const PENDING_ORDER = {
  id: 'order-3',
  orderNumber: 9,
  tableNumber: 2,
  status: 'PENDING',
  total: 32000,
  createdAt: new Date('2026-12-14T16:10:00Z'),
  items: [
    {
      productId: 'latte',
      productName: 'Latte',
      unitPrice: 3200,
      quantity: 10,
      subtotal: 32000,
    },
  ],
};

const PREPARING_ORDER = {
  ...PENDING_ORDER,
  id: 'order-4',
  orderNumber: 10,
  status: 'PREPARING',
};

const READY_ORDER = {
  ...PENDING_ORDER,
  id: 'order-5',
  orderNumber: 11,
  status: 'READY',
};

describe('resolveReportRange', () => {
  it('resuelve el período por día', () => {
    expect(
      resolveReportRange({ mode: REPORT_MODE.DAY, day: '2026-12-14' }),
    ).toEqual({ startDate: '2026-12-14', endDate: '2026-12-14' });
  });

  it('resuelve el período por mes', () => {
    expect(
      resolveReportRange({ mode: REPORT_MODE.MONTH, month: '2026-02' }),
    ).toEqual({ startDate: '2026-02-01', endDate: '2026-02-28' });
  });

  it('resuelve un período personalizado inclusivo', () => {
    expect(
      resolveReportRange({
        mode: REPORT_MODE.CUSTOM,
        startDate: '2026-12-01',
        endDate: '2026-12-15',
      }),
    ).toEqual({ startDate: '2026-12-01', endDate: '2026-12-15' });
  });

  it('rechaza un período personalizado invertido o inválido', () => {
    expect(() =>
      resolveReportRange({
        mode: REPORT_MODE.CUSTOM,
        startDate: '2026-12-15',
        endDate: '2026-12-01',
      }),
    ).toThrow(/no puede ser posterior/);

    expect(() =>
      resolveReportRange({ mode: REPORT_MODE.CUSTOM, startDate: '', endDate: '2026-12-01' }),
    ).toThrow(/Fecha inválida/);
  });
});

describe('buildSalesReport', () => {
  it('solo suma comandas DELIVERED', () => {
    const report = buildSalesReport([
      DELIVERED_1,
      PENDING_ORDER,
      DELIVERED_2,
      PREPARING_ORDER,
      READY_ORDER,
    ]);

    expect(report.deliveredOrderCount).toBe(2);
    expect(report.totalSold).toBe(8800 + 4800);
    expect(report.totalUnits).toBe(5);
  });

  it('agrupa unidades y ventas por producto, ordenando los más vendidos primero', () => {
    const report = buildSalesReport([DELIVERED_1, DELIVERED_2, PENDING_ORDER]);

    expect(report.products).toEqual([
      {
        productId: 'muffin',
        productName: 'Muffin',
        quantity: 3,
        subtotal: 7200,
      },
      {
        productId: 'latte',
        productName: 'Latte',
        quantity: 2,
        subtotal: 6400,
      },
    ]);
  });

  it('devuelve un resumen vacío sin comandas entregadas', () => {
    expect(buildSalesReport([PENDING_ORDER, READY_ORDER])).toEqual({
      deliveredOrderCount: 0,
      totalSold: 0,
      totalUnits: 0,
      products: [],
    });
  });
});

describe('exportación CSV', () => {
  it('formatea fecha y hora en zona America/Santiago', () => {
    const value = new Date('2026-12-14T15:30:00Z');

    expect(formatCsvDate(value)).toBe('14-12-2026');
    expect(formatCsvTime(value)).toBe('12:30');
  });

  it('incluye solo comandas DELIVERED con una fila por producto', () => {
    const csv = buildSalesCsv([DELIVERED_1, PENDING_ORDER, DELIVERED_2]);
    const lines = csv.replace(/^\uFEFF/, '').split('\r\n');

    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(lines[0]).toBe(
      'Número de comanda;Fecha;Hora;Mesa;Producto;Cantidad;Precio unitario;Subtotal;Total de la comanda',
    );
    expect(lines).toHaveLength(4);
    expect(lines.slice(1)).toEqual([
      '7;14-12-2026;12:30;3;Latte;2;3200;6400;8800',
      '7;14-12-2026;12:30;3;Muffin;1;2400;2400;8800',
      '8;14-12-2026;13:00;1;Muffin;2;2400;4800;4800',
    ]);
    expect(csv).not.toContain('PENDING');
    expect(csv).not.toContain('Latte;10');
  });

  it('escapa campos y neutraliza fórmulas de hoja de cálculo', () => {
    const csv = buildSalesCsv([
      {
        ...DELIVERED_2,
        items: [
          {
            productId: 'especial',
            productName: '=SUMA(1;2) "Especial"',
            unitPrice: 1000,
            quantity: 1,
            subtotal: 1000,
          },
        ],
      },
    ]);

    const row = csv.replace(/^\uFEFF/, '').split('\r\n')[1];
    expect(row).toContain('"\'=SUMA(1;2) ""Especial"""');
  });

  it('genera un nombre de archivo con el período', () => {
    expect(buildSalesCsvFilename('2026-12-01', '2026-12-15')).toBe(
      'ventas-imagina-cafeteria_2026-12-01_a_2026-12-15.csv',
    );
  });
});
