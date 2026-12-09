import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { getEquipment, checkAvailability } from '../services/api.js';
import { CATEGORIES } from '../data/equipments.js';
import { formatFcfa, formatDate, daysBetween } from '../utils/format.js';
import ProductIllustration from '../components/ProductIllustration.jsx';
import { useCart } from '../context/Cart.jsx';

export default function Product() {
  const { slug } = useParams();
  const nav = useNavigate();
  const { add } = useCart();
  const [e, setE] = useState(null);
  const [error, setError] = useState('');
  const [mode, setMode] = useState('location');
  const [qty, setQty] = useState(1);
  const [dates, setDates] = useState({ debut: '', fin: '' });
  const [dispo, setDispo] = useState(null);

  useEffect(() => { getEquipment(slug).then(setE).catch((x) => setError(x.message)); }, [slug]);

  useEffect(() => {
    setDispo(null);
    if (!e || mode !== 'location' || daysBetween(dates.debut, dates.fin) < 1) return;
    checkAvailability({ equipmentId: e.id, dateDebut: dates.debut, dateFin: dates.fin, quantite: qty })
      .then(setDispo).catch((x) => setDispo({ erreur: x.message }));
  }, [e, mode, dates, qty]);

  if (error) return <div className="container page"><p className="error">{error}</p><Link to="/catalogue">← Retour</Link></div>;
  if (!e) return <div className="container page">Chargement…</div>;

  const days = daysBetween(dates.debut, dates.fin);
  const canAdd = mode === 'achat' ? qty <= e.stockSale : dispo?.disponible;

  const addToQuote = () => {
    add({ equipmentId: e.id, slug: e.slug, name: e.name, mode, quantite: qty,
      dateDebut: mode === 'location' ? dates.debut : null, dateFin: mode === 'location' ? dates.fin : null,
      prixUnitaire: mode === 'achat' ? e.salePriceFcfa : e.rentDailyFcfa, rentDailyFcfa: e.rentDailyFcfa, depositFcfa: e.depositFcfa });
    nav('/devis');
  };

  const specs = [
    ['Année de mise en service', e.serviceYear], ['Utilisation', e.usageMetric], ['État', e.condition],
    ['Précision constructeur', e.precisionFactory], ['Précision après calibrage', e.precisionAfterCalibration], ['Erreur résiduelle', e.residualError],
    ['Dernier calibrage', formatDate(e.lastCalibrationDate)], ['Prochain calibrage', formatDate(e.nextCalibrationDate)],
    ['Laboratoire', e.calibrationLab], ['Certificat', e.certificateRef], ['Garantie / support', e.warrantyOrSupport],
  ];

  return (
    <div className="container page">
      <Link to="/catalogue" className="back">← Catalogue</Link>
      <div className="product">
        <div>
          <ProductIllustration item={e} className="large" />
          <ul className="highlights">{e.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
          <Link className="btn ghost-dark full" to={`/equipement/${e.slug}/stock`}>Voir le stock disponible ({e.stockSale + e.stockRent} appareils) →</Link>
        </div>
        <div>
          <span className="tag">{CATEGORIES[e.category]} · {e.brand}</span>
          <h1>{e.name}</h1>
          <p className="lead">{e.summary}</p>

          <div className="box">
            <div className="tabs">
              <button className={mode === 'location' ? 'on' : ''} disabled={!e.rentAvailable} onClick={() => setMode('location')}>Location</button>
              <button className={mode === 'achat' ? 'on' : ''} disabled={!e.saleAvailable} onClick={() => setMode('achat')}>Achat</button>
            </div>
            {mode === 'achat' ? (
              <>
                <p className="price">{formatFcfa(e.salePriceFcfa)}</p>
                <p className="muted">{e.stockSale} en stock</p>
              </>
            ) : (
              <>
                <p className="price">{formatFcfa(e.rentDailyFcfa)} <small>/ jour</small></p>
                <p className="muted">Caution : {formatFcfa(e.depositFcfa)} par unité</p>
                <div className="row">
                  <label>Début<input type="date" value={dates.debut} onChange={(x) => setDates({ ...dates, debut: x.target.value })} /></label>
                  <label>Fin<input type="date" value={dates.fin} min={dates.debut} onChange={(x) => setDates({ ...dates, fin: x.target.value })} /></label>
                </div>
                {dispo && !dispo.erreur && (
                  <div className={dispo.disponible ? 'ok' : 'error'}>
                    {dispo.disponible ? `${dispo.unitesLibres} unité(s) libre(s)` : 'Pas assez d\'unités libres sur ces dates'} · {days} j
                    {dispo.remisePourcent > 0 && ` · remise -${dispo.remisePourcent} %`}
                    <br /><b>Total : {formatFcfa(dispo.prixTotalFcfa)}</b> + caution {formatFcfa(dispo.cautionFcfa)}
                    {dispo.estimation && <small> (estimation)</small>}
                  </div>
                )}
                {dispo?.erreur && <p className="error">{dispo.erreur}</p>}
              </>
            )}
            <label className="qty">Quantité<input type="number" min="1" value={qty} onChange={(x) => setQty(Math.max(1, +x.target.value))} /></label>
            <button className="btn" disabled={!canAdd} onClick={addToQuote}>Ajouter au devis</button>
          </div>

          <h2>Fiche métrologique</h2>
          <table className="specs"><tbody>{specs.map(([k, v]) => <tr key={k}><th>{k}</th><td>{v}</td></tr>)}</tbody></table>

          <h2>Accessoires inclus</h2>
          <ul>{e.includedAccessories.map((a) => <li key={a}>{a}</li>)}</ul>

          {e.calibrationLogs?.length > 0 && (
            <>
              <h2>Historique de calibrage</h2>
              <table className="specs">
                <thead><tr><th>Date</th><th>Opérateur</th><th>Écart</th><th>Verdict</th></tr></thead>
                <tbody>{e.calibrationLogs.map((l) => (
                  <tr key={l.id}><td>{formatDate(l.dateCalibrage)}</td><td>{l.operateurBanc}</td><td>{l.ecartMesure}</td><td>{l.verdict}</td></tr>
                ))}</tbody>
              </table>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
