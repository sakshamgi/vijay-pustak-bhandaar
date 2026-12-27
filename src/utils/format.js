export function formatINR(amount) {
  const numeric = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(numeric);
}

export function getDiscountPercent(mrp, price) {
  if (!mrp || mrp <= price) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
}

export function getSavingsAmount(mrp, price) {
  return Math.max(0, (Number(mrp) || 0) - (Number(price) || 0));
}

export function classNames(...classes) {
  return classes.filter(Boolean).join(' ');
}
