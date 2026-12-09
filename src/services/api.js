// Couche d'accès aux données.
// - Si VITE_API_URL est défini au build -> appels à l'API FastAPI (backend/).
// - Sinon -> mode vitrine statique (GitHub Pages) avec src/data/equipments.js.
// L'API renvoie du camelCase (alias Pydantic), donc les mêmes noms de champs dans les deux modes.

import { equipments as localData } from '../data/equipments.js';
import { daysBetween, rentalPrice } from '../utils/format.js';

export const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
export const isStatic = !API_URL;

async function http(path, options = {}) {
  const res = await fetch(API_URL + path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail?.toString() || `Erreur ${res.status}`);
  }
  return res.json();
}

function resolveImage(url) {
  if (!url) return null;
  if (url.startsWith('http') || url.startsWith('./')) return url;
  return API_URL + url; // ex: /media/equipements/xxx.webp servi par FastAPI
}

export async function listEquipments(filters = {}) {
  if (isStatic) {
    const q = (filters.q || '').toLowerCase();
    return localData.filter((e) =>
      (!filters.category || e.category === filters.category) &&
      (!filters.mode || (filters.mode === 'achat' ? e.saleAvailable : e.rentAvailable)) &&
      (!q || `${e.name} ${e.brand} ${e.summary}`.toLowerCase().includes(q)));
  }
  const params = new URLSearchParams(Object.entries(filters).filter(([, v]) => v));
  const data = await http(`/api/equipements?${params}`);
  return data.map((e) => ({ ...e, imageUrl: resolveImage(e.imageUrl) }));
}

export async function getEquipment(slug) {
  if (isStatic) {
    const e = localData.find((x) => x.slug === slug);
    if (!e) throw new Error('Équipement introuvable');
    return { ...e, calibrationLogs: [] };
  }
  const e = await http(`/api/equipements/${slug}`);
  return { ...e, imageUrl: resolveImage(e.imageUrl) };
}

export async function checkAvailability({ equipmentId, dateDebut, dateFin, quantite = 1 }) {
  if (isStatic) {
    const e = localData.find((x) => x.id === equipmentId);
    const days = daysBetween(dateDebut, dateFin);
    const p = rentalPrice(e.rentDailyFcfa, days, quantite);
    return { disponible: e.stockRent >= quantite, unitesLibres: e.stockRent, prixTotalFcfa: p.total, remisePourcent: p.remise, cautionFcfa: e.depositFcfa * quantite, estimation: true };
  }
  return http('/api/locations/disponibilite', {
    method: 'POST',
    body: JSON.stringify({ equipmentId, dateDebut, dateFin, quantite }),
  });
}

export async function submitQuote(payload) {
  if (isStatic) {
    // Pas de serveur : on génère une référence locale et on invite à confirmer par téléphone/WhatsApp.
    const ref = `DEV-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 9000) + 1000)}`;
    return { reference: ref, createdAt: new Date().toISOString(), message: 'Demande préparée (mode vitrine). Envoyez cette référence par WhatsApp pour confirmation.', offline: true };
  }
  return http('/api/devis', { method: 'POST', body: JSON.stringify(payload) });
}
