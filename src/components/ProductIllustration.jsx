import { useState } from 'react';

// Affiche la photo produit ; si elle est absente ou ne charge pas, affiche un schéma SVG par catégorie.
const shapes = {
  drone: (
    <g stroke="currentColor" strokeWidth="3" fill="none">
      <rect x="85" y="65" width="50" height="30" rx="8" />
      <line x1="85" y1="70" x2="45" y2="45" /><line x1="135" y1="70" x2="175" y2="45" />
      <line x1="85" y1="90" x2="45" y2="115" /><line x1="135" y1="90" x2="175" y2="115" />
      {[[45, 45], [175, 45], [45, 115], [175, 115]].map(([x, y]) => <ellipse key={x + '' + y} cx={x} cy={y} rx="25" ry="6" />)}
      <circle cx="110" cy="105" r="8" />
    </g>
  ),
  station: (
    <g stroke="currentColor" strokeWidth="3" fill="none">
      <rect x="85" y="30" width="50" height="55" rx="6" /><circle cx="110" cy="55" r="14" />
      <rect x="80" y="85" width="60" height="10" />
      <line x1="110" y1="95" x2="70" y2="150" /><line x1="110" y1="95" x2="150" y2="150" /><line x1="110" y1="95" x2="110" y2="150" />
    </g>
  ),
  gnss: (
    <g stroke="currentColor" strokeWidth="3" fill="none">
      <ellipse cx="110" cy="45" rx="35" ry="16" /><path d="M75 45 v12 a35 16 0 0 0 70 0 v-12" />
      <line x1="110" y1="73" x2="110" y2="155" /><path d="M60 25 q50 -25 100 0" />
    </g>
  ),
  accessoire: (
    <g stroke="currentColor" strokeWidth="3" fill="none">
      <circle cx="110" cy="50" r="22" /><circle cx="110" cy="50" r="10" />
      <line x1="110" y1="72" x2="110" y2="150" /><line x1="110" y1="120" x2="80" y2="155" /><line x1="110" y1="120" x2="140" y2="155" />
    </g>
  ),
};

export default function ProductIllustration({ item, className = '' }) {
  const [failed, setFailed] = useState(false);
  if (item.imageUrl && !failed) {
    return <img className={`product-img ${className}`} src={item.imageUrl} alt={item.name} loading="lazy" onError={() => setFailed(true)} />;
  }
  return (
    <div className={`product-img placeholder ${className}`} role="img" aria-label={item.name}>
      <svg viewBox="0 0 220 165">{shapes[item.category] || shapes.accessoire}</svg>
      <span>{item.brand}</span>
    </div>
  );
}
