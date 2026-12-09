import { Link } from 'react-router-dom';
import ProductIllustration from './ProductIllustration.jsx';
import { formatFcfa } from '../utils/format.js';
import { catByKey } from '../data/categories.js';

export default function ProductCard({ e }) {
  const stock = e.stockSale + e.stockRent;
  return (
    <Link to={`/produit/${e.slug}`} className="pcard">
      <div className="pcard-img">
        <ProductIllustration item={e} />
        <span className={`stock-dot ${stock ? 'in' : 'out'}`}>{stock ? `${stock} en stock` : 'Sur commande'}</span>
      </div>
      <div className="pcard-body">
        <span className="pcard-brand">{e.brand} · {catByKey(e.category)?.label}</span>
        <h3>{e.name}</h3>
        <p>{e.summary}</p>
        <div className="pcard-foot">
          <div><small>À partir de</small><b>{formatFcfa(e.rentDailyFcfa)}<i> / jour</i></b></div>
          <span className="pcard-cta">Voir la fiche →</span>
        </div>
      </div>
    </Link>
  );
}
