// Règles de remise location (identiques côté Python : backend/app/pricing.py)
// -10 % dès 4 jours, -20 % dès 8 jours, -30 % dès 22 jours.

export function formatFcfa(n) {
  return new Intl.NumberFormat('fr-FR').format(Math.round(n || 0)).replace(/ /g, ' ') + ' FCFA';
}

export function rentalDiscountPercent(days) {
  if (days >= 22) return 30;
  if (days >= 8) return 20;
  if (days >= 4) return 10;
  return 0;
}

export function daysBetween(start, end) {
  if (!start || !end) return 0;
  const d = (new Date(end) - new Date(start)) / 86400000 + 1; // jours inclusifs
  return d > 0 ? Math.round(d) : 0;
}

export function rentalPrice(dailyFcfa, days, qty = 1) {
  const remise = rentalDiscountPercent(days);
  const brut = dailyFcfa * days * qty;
  return { brut, remise, total: Math.round(brut * (1 - remise / 100)) };
}

export function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
}
