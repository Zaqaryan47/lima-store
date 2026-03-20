import { useEffect, useRef, useState } from 'react';
import AdminShell from './components/AdminShell';
import LoadingOverlay from './components/LoadingOverlay';

const API = 'http://localhost:4000/api';

function playNotification() {
  if (typeof window === 'undefined') return;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;
  const context = new AudioContextClass();
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(880, context.currentTime);
  gain.gain.setValueAtTime(0.001, context.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.15, context.currentTime + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.35);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start();
  oscillator.stop(context.currentTime + 0.35);
}

export default function App() {
  const [store, setStore] = useState({ settings: {}, categories: [], subcategories: [], products: [], orders: [] });
  const [busyText, setBusyText] = useState('');
  const previousOrderCount = useRef(0);

  const loadStore = async ({ silent = false } = {}) => {
    const res = await fetch(`${API}/admin/store`);
    const data = await res.json();
    setStore(data);
    if (!silent && previousOrderCount.current && data.orders.length > previousOrderCount.current) {
      playNotification();
    }
    previousOrderCount.current = data.orders.length;
  };

  useEffect(() => { loadStore(); }, []);

  const withBusy = async (text, callback) => {
    setBusyText(text);
    try {
      await callback();
      await loadStore({ silent: true });
    } finally {
      setBusyText('');
    }
  };

  const saveSettings = async (payload) => withBusy('Պահպանվում են կայքի կարգավորումները...', async () => {
    await fetch(`${API}/admin/settings`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  });

  const createProduct = async (payload) => withBusy('Ավելացվում է ապրանքը...', async () => {
    await fetch(`${API}/admin/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  });

  const updateProduct = async (id, payload, text = 'Թարմացվում է ապրանքը...') => withBusy(text, async () => {
    await fetch(`${API}/admin/products/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  });

  const createCategory = async (payload) => withBusy('Ավելացվում է կատեգորիան...', async () => {
    await fetch(`${API}/admin/categories`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  });

  const createSubcategory = async (payload) => withBusy('Ավելացվում է ենթակատեգորիան...', async () => {
    await fetch(`${API}/admin/subcategories`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  });

  const removeProduct = async (id) => withBusy('Հեռացվում է ապրանքը...', async () => {
    await fetch(`${API}/admin/products/${id}`, { method: 'DELETE' });
  });

  const uploadImage = async (file) => {
    const formData = new FormData();
    formData.append('image', file);
    const res = await fetch(`${API}/upload`, { method: 'POST', body: formData });
    const data = await res.json();
    return data.imageUrl;
  };

  return (
    <>
      {busyText && <LoadingOverlay text={busyText} />}
      <AdminShell
        store={store}
        onSaveSettings={saveSettings}
        onCreateProduct={createProduct}
        onUpdateProduct={updateProduct}
        onCreateCategory={createCategory}
        onCreateSubcategory={createSubcategory}
        onRemoveProduct={removeProduct}
        onUploadImage={uploadImage}
      />
    </>
  );
}
