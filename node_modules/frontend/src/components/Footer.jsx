export default function Footer({ settings = {} }) {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <h3>{settings.storeName}</h3>
          <p>{settings.heroSubtitle}</p>
        </div>
        <div>
          <h4>Կապ</h4>
          <p>{settings.phone}</p>
          <p>{settings.email}</p>
          <p>{settings.address}</p>
        </div>
      </div>
    </footer>
  );
}
