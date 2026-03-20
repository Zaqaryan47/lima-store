import { useMemo, useState } from 'react';

const format = (value) => Number(value || 0).toLocaleString();
const API = 'http://localhost:4000/api';

export default function CartPage({ cart, settings, onUpdateQty, onRemove, onClearCart }) {
  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    city: '',
    address: '',
    note: ''
  });
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');

  const total = useMemo(() => cart.reduce((sum, item) => sum + Number(item.price || 0) * item.qty, 0), [cart]);

  const submitOrder = async (e) => {
    e.preventDefault();
    if (!cart.length) {
      setStatus('Զամբյուղը դատարկ է։');
      return;
    }
    setBusy(true);
    setStatus('');
    try {
      const res = await fetch(`${API}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customer: form, items: cart, total })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Չհաջողվեց ուղարկել պատվերը');
      setStatus('Պատվերը հաջողությամբ ուղարկվեց։ Մենք կկապվենք Ձեզ հետ։');
      setForm({ fullName: '', phone: '', email: '', city: '', address: '', note: '' });
      onClearCart();
    } catch (error) {
      setStatus(error.message || 'Սխալ առաջացավ պատվերը ուղարկելիս։');
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="container checkout-page">
      {busy && <div className="overlay-loader"><div className="pulse-dot" /><p>Պատվերը ուղարկվում է...</p></div>}
      <section className="checkout-grid">
        <div className="glass-card cart-panel">
          <div className="section-head"><h2>Զամբյուղ</h2><p>{cart.length} դիրք</p></div>
          {!cart.length ? (
            <p>Զամբյուղում դեռ ապրանք չկա։</p>
          ) : (
            <div className="cart-list">
              {cart.map((item) => (
                <div className="cart-item" key={item.id}>
                  <img src={item.image} alt={item.name} />
                  <div className="cart-item-info">
                    <strong>{item.name}</strong>
                    <span>{format(item.price)} ֏</span>
                    <div className="qty-row">
                      <button onClick={() => onUpdateQty(item.id, item.qty - 1)}>-</button>
                      <span>{item.qty}</span>
                      <button onClick={() => onUpdateQty(item.id, item.qty + 1)}>+</button>
                    </div>
                  </div>
                  <div className="cart-side">
                    <strong>{format(item.price * item.qty)} ֏</strong>
                    <button className="remove-link" onClick={() => onRemove(item.id)}>Հեռացնել</button>
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="cart-total">
            <span>Ընդհանուր</span>
            <strong>{format(total)} ֏</strong>
          </div>
        </div>

        <form className="glass-card checkout-form" onSubmit={submitOrder}>
          <h2>Պատվերի ձևակերպում</h2>
          <label>Անուն Ազգանուն</label>
          <input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
          <label>Հեռախոսահամար</label>
          <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
          <label>Էլ. հասցե</label>
          <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <label>Քաղաք</label>
          <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} required />
          <label>Հասցե</label>
          <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} required />
          <label>Մեկնաբանություն</label>
          <textarea rows="4" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="Լրացուցիչ նշումներ պատվերի համար" />
          <div className="order-summary-note">
            <strong>{settings.phone}</strong>
            <span>Պատվերը կուղարկվի նաև Telegram բոտին</span>
          </div>
          <button className="btn btn-primary wide" type="submit">Պատվիրել</button>
          {status ? <p className="status-line">{status}</p> : null}
        </form>
      </section>
    </main>
  );
}
