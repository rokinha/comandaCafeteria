/**
 * Categorías del menú, en el orden en que se muestran en la carta.
 * `seasonal` indica que la categoría puede ocultarse desde Ajustes.
 */
export const CATEGORIES = [
  { id: 'cafe', label: 'Café' },
  { id: 'te', label: 'Té' },
  { id: 'dulce', label: 'Algo Dulce' },
  { id: 'salado', label: 'Algo Salado' },
  { id: 'bebidas', label: 'Otras Bebidas' },
  { id: 'chocolate', label: 'Chocolate Caliente' },
  { id: 'navidad', label: 'Especial Navidad', seasonal: true },
];

export const CATEGORY_IDS = CATEGORIES.map((category) => category.id);

export const CATEGORY_LABELS = Object.fromEntries(
  CATEGORIES.map((category) => [category.id, category.label]),
);

export function getCategoryLabel(categoryId) {
  return CATEGORY_LABELS[categoryId] ?? categoryId;
}

export function getCategoryOrder(categoryId) {
  const index = CATEGORY_IDS.indexOf(categoryId);
  return index === -1 ? CATEGORY_IDS.length : index;
}

export function getSeasonalCategoryIds() {
  return CATEGORIES.filter((category) => category.seasonal).map((category) => category.id);
}
