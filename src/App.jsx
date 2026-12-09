import { useEffect, useState } from 'react';
import { HashRouter, Routes, Route, Link, NavLink, Navigate, useLocation, useParams } from 'react-router-dom';
import { CartProvider, useCart } from './context/Cart.jsx';
import { CATEGORY_PAGES } from './data/categories.js';
import Home from './pages/Home.jsx';
import Category from './pages/Category.jsx';
import Product from './pages/Product.jsx';
import Quote from './pages/Quote.jsx';

export const WHATSAPP = '237699899891';

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function Header() {
  const { lines } = useCart();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  return (
    <header className="header">
      <div className="topbar">
        <div className="container topbar-in">
          <span>Vente · Location · Calibrage de matériel topographique</span>
          <span>Yaoundé, Cameroun · Lun–Sam 8h–18h · <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer">WhatsApp 699 89 98 91</a></span>
        </div>
      </div>
      <div className="container nav">
        <Link to="/" className="logo"><span className="logo-mark">◬</span>TERRA<span>-</span>MÈTRE</Link>
        <button className="burger" aria-label="Menu" onClick={() => setOpen(!open)}>☰</button>
        <nav className={open ? 'open' : ''}>
          <NavLink to="/" end>Accueil</NavLink>
          {CATEGORY_PAGES.map((c) => <NavLink key={c.slug} to={`/catalogue/${c.slug}`}>{c.label}</NavLink>)}
          <Link to="/devis" className="cart">Devis <b>{lines.length}</b></Link>
        </nav>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <div className="logo"><span className="logo-mark">◬</span>TERRA<span>-</span>MÈTRE</div>
          <p>Matériel de topographie contrôlé au banc, pour les géomètres, bureaux d'études et entreprises du BTP au Cameroun.</p>
        </div>
        <div>
          <h4>Catalogue</h4>
          {CATEGORY_PAGES.map((c) => <Link key={c.slug} to={`/catalogue/${c.slug}`}>{c.label}</Link>)}
        </div>
        <div>
          <h4>Services</h4>
          <span>Vente neuf et occasion</span><span>Location courte et longue durée</span><span>Calibrage et certificat</span><span>Livraison sur chantier</span>
        </div>
        <div>
          <h4>Contact</h4>
          <span>Yaoundé, Cameroun</span>
          <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer">WhatsApp : 699 89 98 91</a>
          <span>Lundi – samedi, 8h – 18h</span>
          <Link to="/devis">Demander un devis</Link>
        </div>
      </div>
      <div className="container footer-bottom">© {new Date().getFullYear()} TERRA-MÈTRE · Tous droits réservés</div>
    </footer>
  );
}

function OldProduct() {
  const { slug } = useParams();
  return <Navigate to={`/produit/${slug}`} replace />;
}

export default function App() {
  return (
    // HashRouter : les URLs (#/produit/...) fonctionnent sur GitHub Pages sans configuration serveur.
    <HashRouter>
      <CartProvider>
        <ScrollTop />
        <Header />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/catalogue" element={<Category />} />
            <Route path="/catalogue/:cat" element={<Category />} />
            <Route path="/produit/:slug" element={<Product />} />
            <Route path="/produit/:slug/stock" element={<Product tab="stock" />} />
            <Route path="/equipement/:slug/*" element={<OldProduct />} />
            <Route path="/devis" element={<Quote />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </main>
        <Footer />
      </CartProvider>
    </HashRouter>
  );
}
