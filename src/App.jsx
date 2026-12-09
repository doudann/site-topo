import { HashRouter, Routes, Route, Link } from 'react-router-dom';
import { CartProvider, useCart } from './context/Cart.jsx';
import Catalogue from './pages/Catalogue.jsx';
import Product from './pages/Product.jsx';
import Quote from './pages/Quote.jsx';

function Header() {
  const { lines } = useCart();
  return (
    <header className="header">
      <div className="container nav">
        <Link to="/" className="logo">TERRA<span>-</span>MÈTRE</Link>
        <nav>
          <Link to="/">Catalogue</Link>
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
        <Header />
        <main>
          <Routes>
            <Route path="/" element={<Catalogue />} />
            <Route path="/equipement/:slug" element={<Product />} />
            <Route path="/devis" element={<Quote />} />
            <Route path="*" element={<Catalogue />} />
          </Routes>
        </main>
        <footer className="footer"><div className="container">© {new Date().getFullYear()} TERRA-MÈTRE · Yaoundé, Cameroun · Matériel topographique contrôlé au banc</div></footer>
      </CartProvider>
    </HashRouter>
  );
}
