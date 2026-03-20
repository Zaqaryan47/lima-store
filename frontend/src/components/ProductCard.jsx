import { useNavigate } from "react-router-dom";

const format = (value) => Number(value || 0).toLocaleString();

export default function ProductCard({ product, onAddToCart }) {
  const navigate = useNavigate();
  const cardImage = product.gallery?.[0] || product.image;

  return (
    <article className="product-card clickable-card" onClick={() => navigate(`/product/${product.slug}`)}>
      <div className="card-image-wrap compact-card-image">
        <img src={cardImage} alt={product.name} loading="lazy" />
        {product.badge && <span className="badge">{product.badge}</span>}
        <div className="hover-meta">
          <span className="mini-link ghost-link">Ավելին</span>
          <button
            type="button"
            className="btn btn-primary hover-cart-btn"
            onClick={(e) => {
              e.stopPropagation();
              onAddToCart?.(product);
            }}
          >
            Ավելացնել զամբյուղ
          </button>
        </div>
      </div>
      <div className="card-body compact-card-body">
        <div className="card-title-row">
          <h3>{product.name}</h3>
          <span className={product.availability === 'out_of_stock' ? 'stock-pill stock-off active small' : 'stock-pill stock-on active small'}>
            {product.availability === 'out_of_stock' ? 'Առկա չէ' : 'Առկա է'}
          </span>
        </div>
        {product.sku ? <div className="sku-line">SKU: {product.sku}</div> : null}
        <div className="price-row compact-price-row">
          <strong className="main-price" style={{ color: product.priceColor || undefined }}>{format(product.price)} ֏</strong>
          {Boolean(product.oldPrice) && <span className="old-price" style={{ color: product.oldPriceColor || undefined }}>{format(product.oldPrice)} ֏</span>}
        </div>
      </div>
    </article>
  );
}
