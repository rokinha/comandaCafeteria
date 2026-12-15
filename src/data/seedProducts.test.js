import { describe, expect, it } from 'vitest';
import { MENU_SETTINGS_DEFAULTS, SEED_PRODUCTS } from './seedProducts';

describe('catálogo inicial', () => {
  it('mantiene los 41 productos de la carta sin inventar nuevos', () => {
    expect(SEED_PRODUCTS).toHaveLength(41);
  });

  it('comienza con Especial Navidad oculto', () => {
    expect(MENU_SETTINGS_DEFAULTS.christmasEnabled).toBe(false);
  });

  it('habilita caliente/frío solo en la lista explícita de la carta', () => {
    const withTemperature = SEED_PRODUCTS.filter(
      (product) => product.allowsTemperatureSelection,
    ).map((product) => product.id);

    expect(withTemperature).toEqual([
      'americano',
      'latte',
      'capuccino',
      'mocaccino',
      'vainilla-latte',
      'caramel-latte',
      'hazelnut-latte',
      'te',
      'te-premium',
      'te-chai',
      'te-chai-latte',
      'te-matcha',
      'te-matcha-latte',
    ]);

    expect(SEED_PRODUCTS.find((product) => product.id === 'espresso')?.allowsTemperatureSelection).toBe(
      false,
    );
    expect(SEED_PRODUCTS.find((product) => product.id === 'muffin')?.allowsTemperatureSelection).toBe(
      false,
    );
  });

  it('conserva los precios entregados por el negocio', () => {
    expect(SEED_PRODUCTS.find((product) => product.id === 'latte')?.price).toBe(3200);
    expect(SEED_PRODUCTS.find((product) => product.id === 'americano')?.price).toBe(2200);
    expect(SEED_PRODUCTS.find((product) => product.id === 'pan-de-pascua')?.price).toBe(1500);
  });
});
