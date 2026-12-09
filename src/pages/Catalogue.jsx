import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { listEquipments } from '../services/api.js';
import { CATEGORIES } from '../data/equipments.js';
import { formatFcfa } from '../utils/format.js';
import ProductIllustration from '../components/ProductIllustration.jsx';

export default function Catalogue() {
  const [items, setItems] = useState([]);
  const [params] = useSearchParams();
  const [filters, setFilters] = useState({ category: params.get('category') || '', mode: '', q: '' });
  const [error, setError] = useState('');

  useEffect(() => {
    listEquipments(filters).then(setItems).catch((e) => setError(e.message));
  }, [filters]);

  const set = (k) => (e) => setFilters((f) => ({ ...f, [k]: e.target.value }));

  return (
    <>
      <section className="hero small">
        <div className="container">
          <p className="eyebrow">Catalogue</p>
          <h1>Vente & location de matériel topographique</h1>
          <p className="lead">Location : -10 % dès 4 jours, -20 % dès 8 jours, -30 % dès 22 jours. Chaque appareil est livré avec son certificat de calibrage.</p>
        </div>
      </section>

      <section className="container" id="catalogue">
        <div className="filters">
          <input placeholder="Rechercher (marque, modèle…)" value={filters.q} onChange={set('q')} />
          <select value={filters.category} onChange={set('category')}>
            <option value="">Toutes catégories</option>
            {Object.entries(CATEGORIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <select value={filters.mode} onChange={set('mode')}>
            <option value="">Achat & location</option>
            <option value="achat">Achat</option>
            <option value="location">Location</option>
          </select>
        </div>
        {error && <p className="error">{error}</p>}
        <div className="grid">
          {items.map((e) => (
            <Link to={`/equipement/${e.slug}`} className="card" key={e.slug}>
              <ProductIllustration item={e} />
              <div className="card-body">
                <span className="tag">{CATEGORIES[e.category]}</span>
                <h3>{e.name}</h3>
                <p className="muted">{e.summary}</p>
                <div className="prices">
                  {e.saleAvailable && <div><small>Achat</small><b>{formatFcfa(e.salePriceFcfa)}</b></div>}
                  {e.rentAvailable && <div><small>Location / jour</small><b>{formatFcfa(e.rentDailyFcfa)}</b></div>}
                </div>
                <p className="calib">✓ Calibré le {new Date(e.lastCalibrationDate).toLocaleDateString('fr-FR')} · {e.stockSale + e.stockRent} en stock</p>
              </div>
            </Link>
          ))}
          {!items.length && !error && <p className="muted">Aucun équipement ne correspond.</p>}
        </div>
      </section>
    </>
  );
}
