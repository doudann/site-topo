import { createContext, useContext, useEffect, useState } from 'react';

// Panier de devis : lignes "achat" ou "location" (avec dates).
const CartCtx = createContext(null);

function load() {
  try { return JSON.parse(localStorage.getItem('tm-cart')) || []; } catch { return []; }
}

export function CartProvider({ children }) {
  const [lines, setLines] = useState(load);
  useEffect(() => { try { localStorage.setItem('tm-cart', JSON.stringify(lines)); } catch { /* ignoré */ } }, [lines]);

  const add = (line) => setLines((l) => [...l, { ...line, key: crypto.randomUUID?.() || String(Date.now()) }]);
  const remove = (key) => setLines((l) => l.filter((x) => x.key !== key));
  const clear = () => setLines([]);
  return <CartCtx.Provider value={{ lines, add, remove, clear }}>{children}</CartCtx.Provider>;
}

export const useCart = () => useContext(CartCtx);
