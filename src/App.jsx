import { HashRouter, Routes, Route, Link, NavLink, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { CartProvider, useCart } from './context/Cart.jsx';
import Catalogue from './pages/Catalogue.jsx';
import Product from './pages/Product.jsx';
import Quote from './pages/Quote.jsx';
import Home from './pages/Home.jsx';
import Stock from './pages/Stock.jsx';

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function Header() {
  const { lines } = useCart();
  return (
    <header className="header">
      <div className="container nav">
        <Link to="/" className="logo">TERRA<span>-</span>MÈTRE</Link>
        <nav>
          <NavLink to="/" end>Accueil</NavLink>
          <NavLink to="/catalogue">Catalogue</NavLink>
          <Link to="/devis" className="cart">Devis <b>{lines.length}</b></Link>
        </nav>
      </div>
    </header>
  );
}

export default function App() {
  return (
    // HashRouter : les URLs (#/equipement/...) fonctionnent sur GitHub Pages sans configuration serveur.
    <HashRouter>
      <CartProvider>
        <ScrollTop />
        <Header />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/catalogue" element={<Catalogue />} />
            <Route path="/equipement/:slug/stock" element={<Stock />} />
            <Route path="/equipement/:slug" element={<Product />} />
            <Route path="/devis" element={<Quote />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </main>
        <footer className="footer"><div className="container">© {new Date().getFullYear()} TERRA-MÈTRE · Yaoundé, Cameroun · WhatsApp 699 89 98 91 · Vente, location et calibrage de matériel topographique</div></footer>
      </CartProvider>
    </HashRouter>
  );
}
