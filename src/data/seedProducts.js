/**
 * Catálogo inicial extraído de la carta entregada por la cafetería.
 *
 * - Los precios están en pesos chilenos (CLP).
 * - Los nombres tapados en la fotografía NO se incluyen.
 * - allowsTemperatureSelection solo se activa en los productos que en la
 *   carta original llevan los símbolos de caliente/frío. Se puede ajustar
 *   por producto desde Ajustes sin tocar el código.
 */
import { CATEGORIES } from '../constants/categories.js';

// Lista explícita: no se habilita por categoría para no ofrecer caliente/frío
// en productos que la carta sirve en una sola preparación.
const ALLOW_TEMPERATURE = new Set([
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

const RAW_PRODUCTS = [
  // CAFÉ
  { id: 'espresso', name: 'Espresso', price: 1800, category: 'cafe' },
  { id: 'doble-espresso', name: 'Doble Espresso', price: 2000, category: 'cafe' },
  { id: 'americano', name: 'Americano', price: 2200, category: 'cafe' },
  { id: 'latte', name: 'Latte', price: 3200, category: 'cafe' },
  { id: 'capuccino', name: 'Capuccino', price: 3200, category: 'cafe' },
  { id: 'macchiato', name: 'Macchiato', price: 2800, category: 'cafe' },
  { id: 'mocaccino', name: 'Mocaccino', price: 3500, category: 'cafe' },
  { id: 'vainilla-latte', name: 'Vainilla Latte', price: 3500, category: 'cafe' },
  { id: 'caramel-latte', name: 'Caramel Latte', price: 3500, category: 'cafe' },
  { id: 'hazelnut-latte', name: 'Hazelnut Latte', price: 3500, category: 'cafe' },
  { id: 'affogato', name: 'Affogato', price: 3300, category: 'cafe' },
  { id: 'bombon', name: 'Bombón', price: 3700, category: 'cafe' },
  { id: 'cafe-helado', name: 'Café Helado', price: 3700, category: 'cafe' },

  // TÉ
  { id: 'te', name: 'Té', price: 1200, category: 'te' },
  { id: 'te-premium', name: 'Té Premium', price: 1800, category: 'te' },
  { id: 'te-chai', name: 'Té Chai', price: 2100, category: 'te' },
  { id: 'te-chai-latte', name: 'Té Chai Latte', price: 2500, category: 'te' },
  { id: 'te-matcha', name: 'Té Matcha', price: 2900, category: 'te' },
  { id: 'te-matcha-latte', name: 'Té Matcha Latte', price: 3200, category: 'te' },

  // ALGO DULCE
  { id: 'muffin', name: 'Muffin', price: 2400, category: 'dulce' },
  { id: 'brownie-sin-azucar', name: 'Brownie sin Azúcar', price: 2600, category: 'dulce' },
  { id: 'kuchen-sureno', name: 'Kuchen Sureño', price: 2900, category: 'dulce' },
  { id: 'pie-de-limon', name: 'Pie de Limón', price: 2900, category: 'dulce' },
  { id: 'cinnamon-roll', name: 'Cinnamon Roll', price: 2000, category: 'dulce' },

  // ALGO SALADO
  {
    id: 'lo-de-siempre',
    name: 'Lo de siempre',
    price: 2600,
    category: 'salado',
    description: 'Jamón y queso.',
  },
  {
    id: 'lo-de-siempre-palta',
    name: 'Lo de siempre, pero con palta',
    price: 2900,
    category: 'salado',
    description: 'Jamón, queso y palta.',
  },
  {
    id: 'este-me-gusta',
    name: 'Este me gusta',
    price: 2800,
    category: 'salado',
    description: 'Ave mayo.',
  },
  {
    id: 'este-me-gusta-palta',
    name: 'Este me gusta, pero con palta',
    price: 3000,
    category: 'salado',
    description: 'Ave mayo y palta.',
  },
  {
    id: 'algo-distinto',
    name: 'Algo distinto',
    price: 2800,
    category: 'salado',
    description: 'Queso, tomate, orégano y salame.',
  },

  // OTRAS BEBIDAS
  { id: 'jugos-naturales', name: 'Jugos Naturales', price: 3000, category: 'bebidas' },
  { id: 'agua-mineral', name: 'Agua Mineral', price: 1000, category: 'bebidas' },
  { id: 'nectar-botella', name: 'Néctar botella', price: 1400, category: 'bebidas' },
  { id: 'bebida-botella', name: 'Bebida botella', price: 1500, category: 'bebidas' },
  { id: 'energetica', name: 'Energética', price: 1500, category: 'bebidas' },

  // CHOCOLATE CALIENTE
  { id: 'chocolate-tradicional', name: 'Tradicional', price: 3200, category: 'chocolate' },
  { id: 'chocolate-boyita', name: 'Boyita', price: 3400, category: 'chocolate' },

  // ESPECIAL NAVIDAD
  { id: 'pan-de-pascua', name: 'Pan de pascua', price: 1500, category: 'navidad' },
  { id: 'brownie-arbolito', name: 'Brownie Arbolito', price: 2800, category: 'navidad' },
  { id: 'muneco-de-jengibre', name: 'Muñeco de Jengibre', price: 1200, category: 'navidad' },
  {
    id: 'galleta-gatito-pascuero',
    name: 'Galleta Gatito Pascuero',
    price: 1800,
    category: 'navidad',
  },
  {
    id: 'promo-ho-ho-ho',
    name: 'Promo Ho Ho Ho',
    price: 4400,
    category: 'navidad',
    description: 'Latte de avellana y trozo de pan de pascua.',
  },
];

export const SEED_PRODUCTS = RAW_PRODUCTS.map((product, index) => ({
  id: product.id,
  name: product.name,
  description: product.description ?? '',
  price: product.price,
  category: product.category,
  available: true,
  active: true,
  allowsTemperatureSelection: ALLOW_TEMPERATURE.has(product.id),
  sortOrder: index,
}));

export const MENU_SETTINGS_DEFAULTS = {
  // Confirmado: el Especial Navidad comienza oculto y se activa desde Ajustes.
  christmasEnabled: false,
};

export const SEED_CATEGORIES = CATEGORIES;
