import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import ProductCard from "../components/ProductCard";

export default function CatalogPage({ store, onAddToCart }) {
  const [search, setSearch] = useState("");
  const [params, setParams] = useSearchParams();
  const category = params.get("category") || "";
  const subcategory = params.get("subcategory") || "";
  const [expandedCategory, setExpandedCategory] = useState(category || "");

  const filtered = useMemo(() => {
    return store.products.filter((item) => {
      const byCategory = category ? item.categoryId === category : true;
      const bySubcategory = subcategory ? item.subcategoryId === subcategory : true;
      const bySearch = `${item.name} ${item.brand} ${item.description}`.toLowerCase().includes(search.toLowerCase());
      return byCategory && bySubcategory && bySearch;
    });
  }, [store.products, category, subcategory, search]);

  const updateParams = (nextCategory = "", nextSubcategory = "") => {
    const next = {};
    if (nextCategory) next.category = nextCategory;
    if (nextSubcategory) next.subcategory = nextSubcategory;
    setParams(next);
  };

  const toggleCategory = (catId) => {
    const isSameExpanded = expandedCategory === catId;
    const isSameActive = category === catId;

    if (isSameExpanded && isSameActive) {
      setExpandedCategory("");
      updateParams("", "");
      return;
    }

    if (isSameExpanded && !isSameActive) {
      updateParams(catId, "");
      return;
    }

    setExpandedCategory(catId);
    updateParams(catId, "");
  };

  return (
    <main className="container catalog-page with-left-categories">
      <aside className="filters glass-card side-category-panel fixed-filter-panel">
        <div className="filter-panel-inner">
          <div className="filter-head visible-filter-head">
            <div>
              <h3>Կատեգորիաներ</h3>
              <p>Արագ ֆիլտրում ըստ բաժինների</p>
            </div>
            <button type="button" className={!category && !subcategory ? "active clear-btn" : "clear-btn"} onClick={() => {
              setExpandedCategory("");
              updateParams();
            }}>
              Բոլորը
            </button>
          </div>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Փնտրել ապրանք" />
          <div className="category-accordion sticky-filter-list">
            {store.categories.map((cat) => {
              const children = store.subcategories.filter((sub) => sub.categoryId === cat.id);
              const isExpanded = expandedCategory === cat.id;
              const isActive = category === cat.id;
              return (
                <div className={`category-tree-node ${isActive ? "selected" : ""}`} key={cat.id}>
                  <button
                    type="button"
                    className={`category-root ${isActive ? "active" : ""}`}
                    onClick={() => toggleCategory(cat.id)}
                  >
                    <span>{cat.name}</span>
                    <b>{isExpanded ? "−" : "+"}</b>
                  </button>
                  {isExpanded && children.length ? (
                    <div className="subcategory-list keep-open-list">
                      {children.map((sub) => (
                        <button
                          type="button"
                          key={sub.id}
                          className={subcategory === sub.id ? "active" : ""}
                          onClick={() => {
                            setExpandedCategory(cat.id);
                            updateParams(cat.id, sub.id);
                          }}
                        >
                          {sub.name}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </aside>
      <section>
        <div className="section-head">
          <div>
            <h2>Կատալոգ</h2>
            <p>{filtered.length} ապրանք</p>
          </div>
        </div>
        <div className="product-grid">{filtered.map((item) => <ProductCard key={item.id} product={item} onAddToCart={onAddToCart} />)}</div>
      </section>
    </main>
  );
}
