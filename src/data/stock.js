// Stock fictif : une ligne par appareil physique (numéro de série), générée de façon stable
// à partir de chaque produit. Avec l'API, ces données viennent de la table equipment_units.

const ETATS = ['Excellent', 'Très bon', 'Bon'];
const LIEUX = ['Agence Yaoundé', 'Agence Yaoundé', 'Dépôt Douala'];

function addDays(iso, n) {
  const d = new Date(iso);
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

export function stockUnits(e) {
  const units = [];
  const total = e.stockSale + e.stockRent;
  for (let i = 0; i < total; i++) {
    const vente = i < e.stockSale;
    const seed = (e.id * 7 + i * 3) % 10;
    const loue = !vente && seed < 3; // ~30 % du parc locatif sorti
    units.push({
      serie: `${e.serialPrefix}${e.serviceYear}${String(i + 1).padStart(3, '0')}`,
      usage: vente ? 'Vente' : 'Location',
      annee: e.serviceYear - (seed % 2),
      etat: ETATS[seed % 3],
      lieu: LIEUX[seed % 3],
      statut: loue ? 'En location' : seed === 9 ? 'Au banc de calibrage' : 'Disponible',
      retour: loue ? addDays('2026-12-09', 3 + seed * 4) : null,
      dernierControle: addDays(e.lastCalibrationDate, -(seed * 5)),
    });
  }
  return units;
}
