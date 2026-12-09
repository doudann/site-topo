import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { listEquipments } from '../services/api.js';
import { CATEGORY_PAGES, catBySlug } from '../data/categories.js';
import ProductCard from '../components/ProductCard.jsx';

// Page d'une catégorie (ou de tout le catalogue si aucun slug).
export default function Category() {
  const { cat } = useParams();
  const c = cat ? catBySlug(cat) : null;
  const [items, setItems] = useState([]);
  const [brand, setBrand] = useState('');
  const [sort, setSort] = useState('');
  const [q, setQ] = useState('');

  useEffect(() => { setBrand(''); listEquipments(c ? { category: c.key } : {}).then(setItems); }, [cat]);

  const brands = [...new Set(items.map((e) => e.brand))];
  const shown = useMemo(() => {
    let r = items.filter((e) => (!brand || e.brand === brand) && (!q || `${e.name} ${e.summary}`.toLowerCase().includes(q.toLowerCase())));
    if (sort === 'prix') r = [...r].sort((a, b) => a.rentDailyFcfa - b.rentDailyFcfa);
    if (sort === 'prix-desc') r = [...r].sort((a, b) => b.rentDailyFcfa - a.rentDailyFcfa);
    return r;
  }, [items, brand, sort, q]);

  if (cat && !c) return <div className="container page"><p>Catégorie introuvable. <Link to="/catalogue">Tout le catalogue</Link></p></div>;

  return (
    <>
      <section className="cat-hero">
        <div className="container">
          <nav className="crumbs"><Link to="/">Accueil</Link> / <Link to="/catalogue">Catalogue</Link>{c && <> / <span>{c.label}</span></>}</nav>
          <h1>{c ? c.label : 'Tout le catalogue'}</h1>
          <p>{c ? c.intro : 'Stations totales, GNSS, niveaux, drones, lasers et accessoires : vente et location, chaque appareil calibré au banc.'}</p>
        </div>
      </section>
      <div className="container cat-layout">
        <aside className="cat-side">
          <h4>Catégories</h4>
          <Link to="/catalogue" className={!c ? 'on' : ''}>Tout le catalogue</Link>
          {CATEGORY_PAGES.map((x) => <Link key={x.slug} to={`/catalogue/${x.slug}`} className={c?.slug === x.slug ? 'on' : ''}>{x.label}</Link>)}
          {brands.length > 1 && (<>
            <h4>Marque</h4>
            <button className={!brand ? 'on' : ''} onClick={() => setBrand('')}>Toutes</button>
            {brands.map((b) => <button key={b} className={brand === b ? 'on' : ''} onClick={() => setBrand(b)}>{b}</button>)}
          </>)}
        </aside>
        <section>
          <div className="cat-tools">
            <span>{shown.length} produit{shown.length > 1 ? 's' : ''}</span>
            <input placeholder="Rechercher un modèle" value={q} onChange={(e) => setQ(e.target.value)} />
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="">Trier : pertinence</option>
              <option value="prix">Prix location croissant</option>
              <option value="prix-desc">Prix location décroissant</option>
            </select>
          </div>
          <div className="pgrid">{shown.map((e) => <ProductCard key={e.slug} e={e} />)}</div>
          {!shown.length && <p className="muted">Aucun produit ne correspond.</p>}
        </section>
      </div>
    </>
  );
}
