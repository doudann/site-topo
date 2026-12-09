import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getEquipment } from '../services/api.js';
import { CATEGORIES } from '../data/equipments.js';
import { stockUnits } from '../data/stock.js';
import { formatFcfa, formatDate } from '../utils/format.js';
import ProductIllustration from '../components/ProductIllustration.jsx';

// Page "stock disponible" d'un produit : propriétés + liste des appareils physiques.
export default function Stock() {
  const { slug } = useParams();
  const [e, setE] = useState(null);
  const [filtre, setFiltre] = useState('tous');
  useEffect(() => { getEquipment(slug).then(setE).catch(() => setE(false)); }, [slug]);

  if (e === false) return <div className="container page"><p className="error">Équipement introuvable.</p><Link to="/catalogue">← Catalogue</Link></div>;
  if (!e) return <div className="container page">Chargement…</div>;

  const units = stockUnits(e);
  const dispo = units.filter((u) => u.statut === 'Disponible');
  const shown = filtre === 'tous' ? units : units.filter((u) => (filtre === 'dispo' ? u.statut === 'Disponible' : u.usage === filtre));

  const props = [
    ['Marque', e.brand], ['Catégorie', CATEGORIES[e.category]], ['État général', e.condition],
    ['Année de mise en service', e.serviceYear], ['Utilisation', e.usageMetric],
    ['Précision constructeur', e.precisionFactory], ['Précision après calibrage', e.precisionAfterCalibration],
    ['Erreur résiduelle', e.residualError], ['Dernier calibrage', formatDate(e.lastCalibrationDate)],
    ['Prochain calibrage', formatDate(e.nextCalibrationDate)], ['Certificat', e.certificateRef],
    ['Prix de vente', formatFcfa(e.salePriceFcfa)], ['Location / jour', formatFcfa(e.rentDailyFcfa)], ['Caution', formatFcfa(e.depositFcfa)],
  ];

  return (
    <div className="container page">
      <Link to={`/equipement/${e.slug}`} className="back">← Fiche {e.name}</Link>
      <div className="stock-head">
        <ProductIllustration item={e} className="thumb" />
        <div>
          <span className="tag">Stock · {CATEGORIES[e.category]}</span>
          <h1>{e.name}</h1>
          <div className="stock-kpis">
            <div><strong>{units.length}</strong><span>appareils au total</span></div>
            <div><strong className="green">{dispo.length}</strong><span>disponibles maintenant</span></div>
            <div><strong>{e.stockSale}</strong><span>en vente</span></div>
            <div><strong>{e.stockRent}</strong><span>en parc locatif</span></div>
          </div>
        </div>
      </div>

      <div className="stock-grid">
        <section>
          <div className="stock-bar">
            <h2>Appareils en stock</h2>
            <select value={filtre} onChange={(x) => setFiltre(x.target.value)}>
              <option value="tous">Tous</option>
              <option value="dispo">Disponibles</option>
              <option value="Vente">Vente</option>
              <option value="Location">Location</option>
            </select>
          </div>
          <table className="specs units">
            <thead><tr><th>N° de série</th><th>Usage</th><th>Année</th><th>État</th><th>Lieu</th><th>Statut</th></tr></thead>
            <tbody>{shown.map((u) => (
              <tr key={u.serie}>
                <td><code>{u.serie}</code></td><td>{u.usage}</td><td>{u.annee}</td><td>{u.etat}</td><td>{u.lieu}</td>
                <td><span className={`badge ${u.statut === 'Disponible' ? 'ok' : u.statut === 'En location' ? 'warn' : 'info'}`}>{u.statut}</span>
                  {u.retour && <small className="muted"> retour {formatDate(u.retour)}</small>}</td>
              </tr>
            ))}</tbody>
          </table>
          <p className="muted small">Données de démonstration : le stock réel est mis à jour par l'équipe depuis l'interface d'administration.</p>
        </section>

        <aside>
          <h2>Propriétés</h2>
          <table className="specs"><tbody>{props.map(([k, v]) => <tr key={k}><th>{k}</th><td>{v}</td></tr>)}</tbody></table>
          <h3>Accessoires inclus</h3>
          <ul>{e.includedAccessories.map((a) => <li key={a}>{a}</li>)}</ul>
          <Link className="btn full" to={`/equipement/${e.slug}`}>Réserver ou acheter</Link>
        </aside>
      </div>
    </div>
  );
}
