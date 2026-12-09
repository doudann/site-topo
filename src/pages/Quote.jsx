import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/Cart.jsx';
import { submitQuote, isStatic } from '../services/api.js';
import { formatFcfa, daysBetween, rentalPrice } from '../utils/format.js';

const WHATSAPP = '237600000000'; // TODO : remplacer par le vrai numéro

export default function Quote() {
  const { lines, remove, clear } = useCart();
  const [client, setClient] = useState({ nom: '', entreprise: '', telephone: '', villeChantier: '', modeRetrait: 'retrait', notes: '' });
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  const calc = lines.map((l) => {
    if (l.mode === 'achat') return { ...l, total: l.prixUnitaire * l.quantite, caution: 0 };
    const days = daysBetween(l.dateDebut, l.dateFin);
    const p = rentalPrice(l.rentDailyFcfa, days, l.quantite);
    return { ...l, days, remise: p.remise, total: p.total, caution: l.depositFcfa * l.quantite };
  });
  const totalAchat = calc.filter((l) => l.mode === 'achat').reduce((s, l) => s + l.total, 0);
  const totalLoc = calc.filter((l) => l.mode === 'location').reduce((s, l) => s + l.total, 0);
  const caution = calc.reduce((s, l) => s + l.caution, 0);

  const set = (k) => (e) => setClient({ ...client, [k]: e.target.value });

  const send = async (ev) => {
    ev.preventDefault();
    setSending(true); setError('');
    try {
      const r = await submitQuote({ client, lignes: lines.map(({ equipmentId, mode, quantite, dateDebut, dateFin }) => ({ equipmentId, mode, quantite, dateDebut, dateFin })) });
      setResult(r); clear();
    } catch (e) { setError(e.message); } finally { setSending(false); }
  };

  if (result) {
    const msg = encodeURIComponent(`Bonjour TERRA-MÈTRE, voici ma demande de devis ${result.reference} (${client.nom}).`);
    return (
      <div className="container page center">
        <h1>Demande envoyée ✓</h1>
        <p className="price">{result.reference}</p>
        <p>{result.message}</p>
        <a className="btn" href={`https://wa.me/${WHATSAPP}?text=${msg}`} target="_blank" rel="noreferrer">Confirmer sur WhatsApp</a>
        <p><Link to="/">← Retour au catalogue</Link></p>
      </div>
    );
  }

  return (
    <div className="container page">
      <h1>Mon devis</h1>
      {!lines.length ? <p className="muted">Votre devis est vide. <Link to="/">Parcourir le catalogue</Link></p> : (
        <div className="quote">
          <div>
            <table className="specs">
              <thead><tr><th>Équipement</th><th>Mode</th><th>Qté</th><th>Total</th><th></th></tr></thead>
              <tbody>{calc.map((l) => (
                <tr key={l.key}>
                  <td>{l.name}{l.mode === 'location' && <><br /><small>{l.dateDebut} → {l.dateFin} ({l.days} j{l.remise ? `, -${l.remise} %` : ''})</small></>}</td>
                  <td>{l.mode}</td><td>{l.quantite}</td><td>{formatFcfa(l.total)}</td>
                  <td><button className="link" onClick={() => remove(l.key)}>✕</button></td>
                </tr>
              ))}</tbody>
            </table>
            <div className="totals">
              <div>Achat : <b>{formatFcfa(totalAchat)}</b></div>
              <div>Location : <b>{formatFcfa(totalLoc)}</b></div>
              <div>Caution (remboursable) : <b>{formatFcfa(caution)}</b></div>
              <div className="grand">Total à payer : {formatFcfa(totalAchat + totalLoc)}</div>
              <small className="muted">Montants indicatifs, recalculés et confirmés par notre équipe.</small>
            </div>
          </div>
          <form className="box" onSubmit={send}>
            <h2>Vos coordonnées</h2>
            <input required placeholder="Nom complet" value={client.nom} onChange={set('nom')} />
            <input placeholder="Entreprise" value={client.entreprise} onChange={set('entreprise')} />
            <input required placeholder="Téléphone (ex : 6 99 00 00 00)" value={client.telephone} onChange={set('telephone')} />
            <input required placeholder="Ville du chantier" value={client.villeChantier} onChange={set('villeChantier')} />
            <select value={client.modeRetrait} onChange={set('modeRetrait')}>
              <option value="retrait">Retrait à l'agence (Yaoundé)</option>
              <option value="livraison">Livraison sur chantier</option>
            </select>
            <textarea placeholder="Notes (projet, besoin d'un opérateur…)" value={client.notes} onChange={set('notes')} />
            {error && <p className="error">{error}</p>}
            <button className="btn" disabled={sending}>{sending ? 'Envoi…' : 'Envoyer la demande'}</button>
            {isStatic && <small className="muted">Mode vitrine : la demande sera confirmée via WhatsApp.</small>}
          </form>
        </div>
      )}
    </div>
  );
}
