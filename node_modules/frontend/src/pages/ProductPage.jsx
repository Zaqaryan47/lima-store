import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";

const API = "http://localhost:4000/api";
const format = (value) => Number(value || 0).toLocaleString();
const monthly = (price, months) => Math.ceil(Number(price || 0) / months);

export default function ProductPage({ onAddToCart }) {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    fetch(`${API}/products/${slug}`).then((res) => res.json()).then((data) => {
      setProduct(data);
      setActiveIndex(0);
      setLightboxOpen(false);
    });
  }, [slug]);

  const gallery = useMemo(() => {
    if (!product) return [];
    return product.gallery?.length ? product.gallery : [product.image].filter(Boolean);
  }, [product]);

  const activeImage = gallery[activeIndex] || product?.image || "";
  const nextImage = () => setActiveIndex((prev) => (prev + 1) % gallery.length);
  const prevImage = () => setActiveIndex((prev) => (prev - 1 + gallery.length) % gallery.length);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (event) => {
      if (event.key === "Escape") setLightboxOpen(false);
      if (event.key === "ArrowRight") nextImage();
      if (event.key === "ArrowLeft") prevImage();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxOpen, gallery.length]);

  if (!product) {
    return <div className="page-loader"><div className="spinner-ring" /><p>Ապրանքը բացվում է...</p></div>;
  }

  return (
    <main className="container product-page">
      <section className="product-layout">
        <div className="gallery glass-card">
          <button type="button" className="gallery-main-button" onClick={() => setLightboxOpen(true)}>
            <img src={activeImage || product.image} alt={product.name} />
          </button>
          {gallery.length > 1 ? (
            <div className="thumb-row">
              {gallery.map((image, index) => (
                <button type="button" key={index} className={`thumb-button ${activeIndex === index ? "active" : ""}`} onClick={() => setActiveIndex(index)}>
                  <img src={image} alt={`${product.name} ${index + 1}`} />
                </button>
              ))}
            </div>
          ) : null}
        </div>
        <div className="details glass-card">
          <div className="product-meta-top">
            <span className="pill">{product.badge || "Տեխնիկա"}</span>
            <span className={product.availability === 'out_of_stock' ? 'stock-pill stock-off active' : 'stock-pill stock-on active'}>
              {product.availability === 'out_of_stock' ? 'Առկա չէ' : 'Առկա է'}
            </span>
          </div>
          <h1>{product.name}</h1>
          {product.sku ? <div className="sku-line big">SKU: {product.sku}</div> : null}
          <p>{product.description}</p>
          <div className="price-stack">
            <strong style={{ color: product.priceColor || undefined }}>{format(product.price)} ֏</strong>
            {Boolean(product.oldPrice) && <span className="old-price" style={{ color: product.oldPriceColor || undefined }}>{format(product.oldPrice)} ֏</span>}
          </div>
          <div className="installment-panel">
            <h3>Ապառիկի տարբերակներ</h3>
            <div className="installment-points big">
              <span>12 ամիս • {format(monthly(product.price, 12))} ֏ / ամիս</span>
              <span>24 ամիս • {format(monthly(product.price, 24))} ֏ / ամիս</span>
              <span>36 ամիս • {format(monthly(product.price, 36))} ֏ / ամիս</span>
            </div>
          </div>
          <ul>
            {(product.features || []).map((feature, index) => <li key={index}>{feature}</li>)}
          </ul>
          <button className="btn btn-primary wide" type="button" onClick={() => onAddToCart?.(product)} disabled={product.availability === 'out_of_stock'}>{product.availability === 'out_of_stock' ? 'Ժամանակավորապես առկա չէ' : 'Ավելացնել զամբյուղ'}</button>
        </div>
      </section>

      {lightboxOpen ? (
        <div className="lightbox-overlay" onClick={() => setLightboxOpen(false)}>
          <div className="lightbox-dialog" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="lightbox-close" onClick={() => setLightboxOpen(false)}>×</button>
            {gallery.length > 1 ? <button type="button" className="lightbox-nav prev" onClick={prevImage}>‹</button> : null}
            <img src={activeImage} alt={product.name} className="lightbox-image" />
            {gallery.length > 1 ? <button type="button" className="lightbox-nav next" onClick={nextImage}>›</button> : null}
            {gallery.length > 1 ? <div className="lightbox-count">{activeIndex + 1} / {gallery.length}</div> : null}
          </div>
        </div>
      ) : null}
    </main>
  );
}
