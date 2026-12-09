import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { getEquipment, checkAvailability } from '../services/api.js';
import { equipments } from '../data/equipments.js';
import { catByKey } from '../data/categories.js';
import { stockUnits } from '../data/stock.js';
import { formatFcfa, formatDate, daysBetween } from '../utils/format.js';
import ProductIllustration from '../components/ProductIllustration.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { useCart } from '../context/Cart.jsx';

const TABS = [['description', 'Description'], ['metrologie', 'Fiche métrologique'], ['stock', 'Stock disponible'], ['inclus', 'Contenu & services']];

export default function Product({ tab: initialTab = 'description' }) {
  const { slug } = useParams();
  const nav = useNavigate();
  const { add } = useCart();
  const [e, setE] = useState(null);
  const [error, setError] = useState('');
  const [tab, setTab] = useState(initialTab);
  const [mode, setMode] = useState('location');
  const [qty, setQty] = useState(1);
  const [dates, setDates] = useState({ debut: '', fin: '' });
  const [dispo, setDispo] = useState(null);
  const [filtre, setFiltre] = useState('tous');

  useEffect(() => { setE(null); setTab(initialTab); getEquipment(slug).then(setE).catch((x) => setError(x.message)); }, [slug, initialTab]);

  useEffect(() => {
    setDispo(null);
    if (!e || mode !== 'location' || daysBetween(dates.debut, dates.fin) < 1) return;
    checkAvailability({ equipmentId: e.id, dateDebut: dates.debut, dateFin: dates.fin, quantite: qty })
      .then(setDispo).catch((x) => setDispo({ erreur: x.message }));
  }, [e, mode, dates, qty]);

  if (error) return <div className="container page"><p className="error">{error}</p><Link to="/catalogue">← Catalogue</Link></div>;
  if (!e) return <div className="container page">Chargement…</div>;

  const cat = catByKey(e.category);
  const units = stockUnits(e);
  const libres = units.filter((u) => u.statut === 'Disponible');
  const shownUnits = filtre === 'tous' ? units : units.filter((u) => (filtre === 'dispo' ? u.statut === 'Disponible' : u.usage === filtre));
  const related = equipments.filter((x) => x.category === e.category && x.slug !== e.slug).slice(0, 3);
  const days = daysBetween(dates.debut, dates.fin);
  const canAdd = mode === 'achat' ? qty <= e.stockSale : dispo?.disponible;

  const addToQuote = () => {
    add({ equipmentId: e.id, slug: e.slug, name: e.name, mode, quantite: qty,
      dateDebut: mode === 'location' ? dates.debut : null, dateFin: mode === 'location' ? dates.fin : null,
      prixUnitaire: mode === 'achat' ? e.salePriceFcfa : e.rentDailyFcfa, rentDailyFcfa: e.rentDailyFcfa, depositFcfa: e.depositFcfa });
    nav('/devis');
  };

  const metro = [
    ['Précision constructeur', e.precisionFactory], ['Précision après calibrage', e.precisionAfterCalibration],
    ['Erreur résiduelle', e.residualError], ['Dernier calibrage', formatDate(e.lastCalibrationDate)],
    ['Prochain calibrage', formatDate(e.nextCalibrationDate)], ['Laboratoire', e.calibrationLab], ['N° de certificat', e.certificateRef],
  ];
  const general = [
    ['Marque', e.brand], ['Catégorie', cat?.label], ['État', e.condition],
    ['Mise en service', e.serviceYear], ['Utilisation', e.usageMetric], ['Garantie / support', e.warrantyOrSupport],
  ];

  return (
    <div className="product-page">
      <div className="container">
        <nav className="crumbs"><Link to="/">Accueil</Link> / <Link to="/catalogue">Catalogue</Link> / <Link to={`/catalogue/${cat?.slug}`}>{cat?.label}</Link> / <span>{e.name}</span></nav>

        <div className="pp-top">
          <div className="pp-media">
            <ProductIllustration item={e} className="large" />
            <div className="pp-badges">
              <span>✓ Calibré le {formatDate(e.lastCalibrationDate)}</span>
              <span>✓ Certificat {e.certificateRef}</span>
              <span>✓ {libres.length} disponible{libres.length > 1 ? 's' : ''} maintenant</span>
            </div>
          </div>

          <div className="pp-info">
            <span className="pcard-brand">{e.brand} · {cat?.label}</span>
            <h1>{e.name}</h1>
            <p className="pp-summary">{e.summary}</p>
            <ul className="highlights">{e.highlights.map((h) => <li key={h}>{h}</li>)}</ul>

            <div className="box">
              <div className="tabs">
                <button className={mode === 'location' ? 'on' : ''} onClick={() => setMode('location')}>Louer</button>
                <button className={mode === 'achat' ? 'on' : ''} onClick={() => setMode('achat')}>Acheter</button>
              </div>
              {mode === 'achat' ? (
                <>
                  <p className="price">{formatFcfa(e.salePriceFcfa)}</p>
                  <p className="muted">{e.stockSale} appareil{e.stockSale > 1 ? 's' : ''} en vente · {e.warrantyOrSupport}</p>
                </>
              ) : (
                <>
                  <p className="price">{formatFcfa(e.rentDailyFcfa)} <small>/ jour</small></p>
                  <p className="muted">Caution remboursable : {formatFcfa(e.depositFcfa)} · -10 % dès 4 j, -20 % dès 8 j, -30 % dès 22 j</p>
                  <div className="row">
                    <label>Début<input type="date" value={dates.debut} onChange={(x) => setDates({ ...dates, debut: x.target.value })} /></label>
                    <label>Fin<input type="date" value={dates.fin} min={dates.debut} onChange={(x) => setDates({ ...dates, fin: x.target.value })} /></label>
                  </div>
                  {dispo && !dispo.erreur && (
                    <div className={dispo.disponible ? 'ok' : 'error'}>
                      {dispo.disponible ? `${dispo.unitesLibres} unité(s) libre(s)` : 'Pas assez d\'unités libres sur ces dates'} · {days} j
                      {dispo.remisePourcent > 0 && ` · remise -${dispo.remisePourcent} %`}
                      <br /><b>Total : {formatFcfa(dispo.prixTotalFcfa)}</b> + caution {formatFcfa(dispo.cautionFcfa)}
                    </div>
                  )}
                </>
              )}
              <div className="row end">
                <label className="qty">Quantité<input type="number" min="1" value={qty} onChange={(x) => setQty(Math.max(1, +x.target.value))} /></label>
                <button className="btn" disabled={!canAdd} onClick={addToQuote}>Ajouter au devis</button>
              </div>
              {mode === 'location' && !dispo && <small className="muted">Choisissez vos dates pour voir le prix et la disponibilité.</small>}
            </div>
          </div>
        </div>

        <div className="pp-tabs" role="tablist">
          {TABS.map(([k, l]) => <button key={k} role="tab" className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}{k === 'stock' && <em>{units.length}</em>}</button>)}
        </div>

        <div className="pp-panel">
          {tab === 'description' && (
            <div className="two-col top">
              <div>
                <h2>Présentation</h2>
                <p>{e.summary}</p>
                <p>Avant chaque vente ou location, l'appareil passe sur notre banc de calibrage à Yaoundé. Nous mesurons son écart par rapport aux valeurs de référence, l'ajustons si besoin et vous remettons le certificat {e.certificateRef}.</p>
                <h3>Points forts</h3>
                <ul className="checks">{e.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
              </div>
              <table className="specs"><tbody>{general.map(([k, v]) => <tr key={k}><th>{k}</th><td>{v}</td></tr>)}</tbody></table>
            </div>
          )}

          {tab === 'metrologie' && (
            <div className="two-col top">
              <table className="specs"><tbody>{metro.map(([k, v]) => <tr key={k}><th>{k}</th><td>{v}</td></tr>)}</tbody></table>
              <div>
                <h2>Historique des passages au banc</h2>
                {e.calibrationLogs?.length ? (
                  <table className="specs"><thead><tr><th>Date</th><th>Opérateur</th><th>Écart</th><th>Verdict</th></tr></thead>
                    <tbody>{e.calibrationLogs.map((l) => <tr key={l.id}><td>{formatDate(l.dateCalibrage)}</td><td>{l.operateurBanc}</td><td>{l.ecartMesure}</td><td>{l.verdict}</td></tr>)}</tbody></table>
                ) : <p className="muted">Le procès-verbal de calibrage complet est remis avec l'appareil.</p>}
              </div>
            </div>
          )}

          {tab === 'stock' && (
            <div>
              <div className="stock-kpis">
                <div><strong>{units.length}</strong><span>appareils au total</span></div>
                <div><strong className="green">{libres.length}</strong><span>disponibles maintenant</span></div>
                <div><strong>{e.stockSale}</strong><span>en vente</span></div>
                <div><strong>{e.stockRent}</strong><span>en parc locatif</span></div>
                <select value={filtre} onChange={(x) => setFiltre(x.target.value)}>
                  <option value="tous">Tous les appareils</option><option value="dispo">Disponibles</option>
                  <option value="Vente">Vente</option><option value="Location">Location</option>
                </select>
              </div>
              <div className="scroll">
                <table className="specs units">
                  <thead><tr><th>N° de série</th><th>Usage</th><th>Année</th><th>État</th><th>Lieu</th><th>Dernier contrôle</th><th>Statut</th></tr></thead>
                  <tbody>{shownUnits.map((u) => (
                    <tr key={u.serie}>
                      <td><code>{u.serie}</code></td><td>{u.usage}</td><td>{u.annee}</td><td>{u.etat}</td><td>{u.lieu}</td><td>{formatDate(u.dernierControle)}</td>
                      <td><span className={`badge ${u.statut === 'Disponible' ? 'ok' : u.statut === 'En location' ? 'warn' : 'info'}`}>{u.statut}</span>
                        {u.retour && <small className="muted"> retour {formatDate(u.retour)}</small>}</td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
              <p className="muted small">Données de démonstration.</p>
            </div>
          )}

          {tab === 'inclus' && (
            <div className="two-col top">
              <div>
                <h2>Dans la valise</h2>
                <ul className="checks">{e.includedAccessories.map((a) => <li key={a}>{a}</li>)}</ul>
              </div>
              <div>
                <h2>Services inclus</h2>
                <ul className="checks">
                  <li>Certificat de calibrage et fiche de précision</li>
                  <li>Prise en main expliquée au retrait</li>
                  <li>Livraison sur chantier possible partout au Cameroun</li>
                  <li>Assistance par WhatsApp pendant la location</li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {related.length > 0 && (
          <section className="related">
            <h2>Dans la même catégorie</h2>
            <div className="pgrid three">{related.map((x) => <ProductCard key={x.slug} e={x} />)}</div>
          </section>
        )}
      </div>
    </div>
  );
}
