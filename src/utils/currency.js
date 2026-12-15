import { APP_CONFIG } from '../config/appConfig';

const currencyFormatter = new Intl.NumberFormat(APP_CONFIG.locale, {
  style: 'currency',
  currency: APP_CONFIG.currency,
  maximumFractionDigits: 0,
});

export function formatCurrency(value) {
  const amount = Number(value);
  return currencyFormatter.format(Number.isFinite(amount) ? amount : 0);
}

export function calculateLineSubtotal(unitPrice, quantity) {
  const price = Number(unitPrice);
  const qty = Number(quantity);

  if (!Number.isFinite(price) || !Number.isInteger(qty) || qty < 1) {
    return 0;
  }

  return price * qty;
}
