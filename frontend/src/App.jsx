
import { Routes, Route, useLocation } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import HomePage from './pages/HomePage';
import CatalogPage from './pages/CatalogPage';
import ProductPage from './pages/ProductPage';
import CartPage from './pages/CartPage';
import Header from './components/Header';
import Footer from './components/Footer';

const API = 'http://localhost:4000/api';

export default function App() {
  const location = useLocation();
  const [store, setStore] = useState({ settings: {}, categories: [], subcategories: [], products: [] });
  const [loading, setLoading] = useState(true);
  const [clickLoading, setClickLoading] = useState(false);
  const [cart, setCart] = useState([]);

  const showClickLoader = (duration = 420) => {
    setClickLoading(true);
    window.clearTimeout(window.__vestaClickLoaderTimer);
    window.__vestaClickLoaderTimer = window.setTimeout(() => setClickLoading(false), duration);
  };

  const loadStore = async () => {
    setLoading(true);
    const res = await fetch(`${API}/store`);
    const data = await res.json();
    setStore(data);
    setLoading(false);
  };

  useEffect(() => { loadStore(); }, []);

  useEffect(() => {
    if (!location.pathname) return;
    showClickLoader(340);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handler = (event) => {
      const target = event.target instanceof Element ? event.target.closest('a, button') : null;
      if (!target) return;
      if (target.matches('[data-no-loader="true"]')) return;
      if (target.closest('form') && target.getAttribute('type') === 'submit') return;
      showClickLoader(320);
    };
    document.addEventListener('click', handler, true);
    return () => document.removeEventListener('click', handler, true);
  }, []);

  const addToCart = (product) => {
    showClickLoader(360);
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) => item.id === product.id ? { ...item, qty: item.qty + 1 } : item);
      }
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const updateCartQty = (id, qty) => {
    showClickLoader(220);
    setCart((prev) => prev.map((item) => item.id === id ? { ...item, qty: Math.max(1, qty) } : item));
  };

  const removeFromCart = (id) => {
    showClickLoader(220);
    setCart((prev) => prev.filter((item) => item.id !== id));
  };
  const clearCart = () => setCart([]);

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.qty, 0), [cart]);

  return (
    <div className="app-shell">
      <Header categories={store.categories} settings={store.settings} cartCount={cartCount} />
      {(loading || clickLoading) ? (
        <div className="page-loader page-loader-fixed">
          <div className="spinner-ring" />
          <p>{loading ? 'Բեռնվում է հավաքածուն...' : 'Բացվում է բաժինը...'}</p>
        </div>
      ) : null}
      {loading ? null : (
        <Routes>
          <Route path="/" element={<HomePage store={store} onAddToCart={addToCart} />} />
          <Route path="/catalog" element={<CatalogPage store={store} onAddToCart={addToCart} />} />
          <Route path="/product/:slug" element={<ProductPage onAddToCart={addToCart} />} />
          <Route path="/cart" element={<CartPage cart={cart} settings={store.settings} onUpdateQty={updateCartQty} onRemove={removeFromCart} onClearCart={clearCart} />} />
        </Routes>
      )}
      <Footer settings={store.settings} />
    </div>
  );
}
