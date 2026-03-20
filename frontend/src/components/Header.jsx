import { Link, NavLink } from 'react-router-dom';

export default function Header({ settings = {}, cartCount = 0 }) {
  return (
    <header className="header">
      <div className="topbar container compact-topbar">
        <span>{settings.deliveryText}</span>
        <strong>{settings.accentText}</strong>
      </div>
      <div className="nav-wrap container">
        <Link className="brand" to="/">{settings.storeName || 'Vesta Electro'}</Link>
        <nav className="nav-links">
          <NavLink to="/">Գլխավոր</NavLink>
          <NavLink to="/catalog">Կատալոգ</NavLink>
        </nav>
        <div className="header-actions">
          <div className="contact-mini">
            <span className="phone-chip">{settings.phone}</span>
          </div>
          <NavLink to="/cart" className="cart-chip">
            Զամբյուղ
            <strong>{cartCount}</strong>
          </NavLink>
        </div>
      </div>
    </header>
  );
}
