import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listEquipments } from '../services/api.js';
import { CATEGORIES } from '../data/equipments.js';
import { formatFcfa } from '../utils/format.js';
import ProductIllustration from '../components/ProductIllustration.jsx';

export default function Catalogue() {
  const [items, setItems] = useState([]);
  const [filters, setFilters] = useState({ category: '', mode: '', q: '' });
  const [error, setError] = useState('');

  useEffect(() => {
    listEquipments(filters).then(setItems).catch((e) => setError(e.message));
  }, [filters]);

  const set = (k) => (e) => setFilters((f) => ({ ...f, [k]: e.target.value }));

  return (
    <>
      <section className="hero">
        <div className="container">
          <p className="eyebrow">Vente & location · Yaoundé — Cameroun</p>
          <h1>Matériel topographique<br />contrôlé au banc, prêt pour le terrain.</h1>
          <p className="lead">Drones RTK, stations totales, récepteurs GNSS et accessoires. Chaque appareil est livré avec son certificat de calibrage et sa précision mesurée.</p>
          <div className="hero-stats">
            <div><strong>-10 %</strong><span>dès 4 jours</span></div>
            <div><strong>-20 %</strong><span>dès 8 jours</span></div>
            <div><strong>-30 %</strong><span>dès 22 jours</span></div>
          </div>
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
                <p className="calib">✓ Calibré le {new Date(e.lastCalibrationDate).toLocaleDateString('fr-FR')}</p>
              </div>
            </Link>
          ))}
          {!items.length && !error && <p className="muted">Aucun équipement ne correspond.</p>}
        </div>
      </section>
    </>
  );
}
