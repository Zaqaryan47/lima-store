import { useEffect, useMemo, useRef, useState } from "react";

const format = (value) => Number(value || 0).toLocaleString();
const emptyProduct = {
  name: "", categoryId: "", subcategoryId: "", brand: "", sku: "", price: "", oldPrice: "", stock: "",
  badge: "", image: "", galleryText: "", description: "", featuresText: "", topSale: false,
  priceColor: "#0d5cc4", oldPriceColor: "#87a1be", availability: "in_stock"
};

function suffix(index) { return index === 1 ? "One" : index === 2 ? "Two" : "Three"; }

function SectionCard({ title, subtitle, children }) {
  return (
    <section className="glass admin-form grouped-form">
      <div className="section-block-head">
        <h3>{title}</h3>
        {subtitle ? <p>{subtitle}</p> : null}
      </div>
      {children}
    </section>
  );
}

function UploadField({ label, value, onUploaded, onChange, onUploadImage }) {
  const [uploading, setUploading] = useState(false);
  const handleFile = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await onUploadImage(file);
      onUploaded(url);
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };
  return (
    <div className="upload-field">
      <label>{label}</label>
      <div className="upload-controls">
        <label className="upload-button">
          {uploading ? "Բեռնվում է..." : "Նկար ընտրել համակարգչից"}
          <input type="file" accept="image/*" onChange={handleFile} />
        </label>
        <button type="button" className="secondary" onClick={() => onChange("")}>Ջնջել նկարը</button>
      </div>
      <input readOnly value={value || ""} placeholder="Upload արա նկար" />
      {value ? <img className="upload-preview" src={value} alt="" /> : null}
    </div>
  );
}

export default function AdminShell({
  store, onSaveSettings, onCreateProduct, onUpdateProduct,
  onCreateCategory, onCreateSubcategory, onRemoveProduct, onUploadImage
}) {
  const [tab, setTab] = useState("homepage");
  const [form, setForm] = useState(emptyProduct);
  const [editingProductId, setEditingProductId] = useState("");
  const [productSearch, setProductSearch] = useState("");
  const [categoryForm, setCategoryForm] = useState({ name: "", slug: "", image: "" });
  const [subcategoryForm, setSubcategoryForm] = useState({ categoryId: "", name: "", slug: "" });
  const [settings, setSettings] = useState(store.settings || {});
  const settingsInitialized = useRef(false);

  useEffect(() => {
    if (!settingsInitialized.current) {
      setSettings(store.settings || {});
      settingsInitialized.current = true;
    }
  }, [store.settings]);

  const syncSettings = (next) => setSettings((prev) => ({ ...prev, ...next }));

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return store.products;
    return store.products.filter((item) => `${item.name} ${item.brand} ${item.description}`.toLowerCase().includes(q));
  }, [store.products, productSearch]);

  const availableSubcategories = useMemo(() => (form.categoryId ? store.subcategories.filter((item) => item.categoryId === form.categoryId) : []), [store.subcategories, form.categoryId]);
  const subcategoriesByCategory = useMemo(() => store.categories.map((category) => ({ ...category, children: store.subcategories.filter((item) => item.categoryId === category.id) })), [store.categories, store.subcategories]);
  const topSaleProducts = useMemo(() => store.products.filter((item) => item.topSale).sort((a, b) => Number(a.topSaleOrder || 999) - Number(b.topSaleOrder || 999)), [store.products]);
  const regularProducts = useMemo(() => store.products.filter((item) => !item.topSale), [store.products]);
  const heroSlides = [1, 2, 3].map((index) => ({ image: settings[`heroSlideImage${index}`] || "", title: settings[`heroSlideTitle${index}`] || `Սլայդ ${index}`, subtitle: settings[`heroSlideSubtitle${index}`] || "Փոխիր տեքստը admin-ից" }));

  const resetProductForm = () => {
    setEditingProductId("");
    setForm(emptyProduct);
  };

  const loadProductForEdit = (product) => {
    setEditingProductId(product.id);
    setForm({
      name: product.name || "",
      categoryId: product.categoryId || "",
      subcategoryId: product.subcategoryId || "",
      brand: product.brand || "",
      sku: product.sku || "",
      price: product.price || "",
      oldPrice: product.oldPrice || "",
      stock: product.stock || "",
      badge: product.badge || "",
      image: product.image || "",
      galleryText: (product.gallery || []).filter((img) => img && img !== product.image).join("\n"),
      description: product.description || "",
      featuresText: (product.features || []).join(", "),
      topSale: Boolean(product.topSale),
      priceColor: product.priceColor || "#0d5cc4",
      oldPriceColor: product.oldPriceColor || "#87a1be",
      availability: product.availability || ((Number(product.stock || 0) > 0) ? "in_stock" : "out_of_stock")
    });
    setTab("products");
  };

  const handleProductSubmit = (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      gallery: form.galleryText.split("\n").map((x) => x.trim()).filter(Boolean),
      features: form.featuresText.split(",").map((x) => x.trim()).filter(Boolean)
    };

    if (editingProductId) {
      onUpdateProduct(editingProductId, payload, "Թարմացվում է ապրանքը...");
    } else {
      onCreateProduct(payload);
    }
    resetProductForm();
  };

  const handleCategorySubmit = (e) => { e.preventDefault(); onCreateCategory(categoryForm); setCategoryForm({ name: "", slug: "", image: "" }); };
  const handleSubcategorySubmit = (e) => { e.preventDefault(); onCreateSubcategory(subcategoryForm); setSubcategoryForm({ categoryId: "", name: "", slug: "" }); };

  const quickToggleTopSale = (product) => onUpdateProduct(product.id, { topSale: !product.topSale, topSaleOrder: product.topSale ? product.topSaleOrder : topSaleProducts.length + 1 }, product.topSale ? "Ապրանքը հեռացվում է թոփ վաճառքից..." : "Ապրանքը ավելացվում է թոփ վաճառք բաժին...");
  const moveTopSale = (product, direction) => {
    const current = [...topSaleProducts];
    const index = current.findIndex((item) => item.id === product.id);
    const targetIndex = index + direction;
    if (index < 0 || targetIndex < 0 || targetIndex >= current.length) return;
    [current[index], current[targetIndex]] = [current[targetIndex], current[index]];
    current.forEach((item, idx) => onUpdateProduct(item.id, { topSaleOrder: idx + 1 }, "Թոփ վաճառքի հերթականությունը թարմացվում է..."));
  };

  const tabs = [["homepage", "Գլխավոր էջ"], ["products", "Ապրանքներ"], ["categories", "Կատեգորիաներ"], ["orders", "Պատվերներ"], ["settings", "Ընդհանուր կարգավորումներ"]];

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-branding">
          <h1>Vesta Admin PRO</h1>
          <p>Պարզ և հասկանալի խմբագրիչ՝ նկարների upload-ով, գույներով, սլայդերով և ապրանքների լրիվ խմբագրմամբ։</p>
        </div>
        <div className="sidebar-group">
          {tabs.map(([key, label]) => (
            <button key={key} type="button" className={tab === key ? "active" : ""} onClick={() => setTab(key)}>{label}</button>
          ))}
        </div>
      </aside>

      <main className="admin-main">
        {tab === "products" && <section className="admin-grid-two wide-left product-admin-grid">
          <div className="category-admin-stack">
            <div className="glass list-panel searchable-products-panel">
              <div className="section-head"><div><h2>Ապրանքների որոնում և խմբագրում</h2><p className="helper-line">Գրի անունը, գտիր նախկին ապրանքը և խմբագրիր գինը, նկարագրությունը, նկարները և գույները։</p></div></div>
              <input value={productSearch} onChange={(e) => setProductSearch(e.target.value)} placeholder="Փնտրել անունով, բրենդով կամ նկարագրությամբ" />
              <div className="product-list compact-scroll-list">
                {filteredProducts.map((item) => (
                  <div className="row-item" key={item.id}>
                    <div>
                      <strong>{item.name}</strong>
                      <p>{item.brand} • {format(item.price)} ֏</p>
                    </div>
                    <div className="action-col">
                      <button className="secondary" type="button" onClick={() => loadProductForEdit(item)}>Խմբագրել</button>
                      <button className="danger" type="button" onClick={() => onRemoveProduct(item.id)}>Ջնջել</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <form className="admin-form glass" onSubmit={handleProductSubmit}>
              <div className="section-head"><div><h2>{editingProductId ? "Ապրանքի խմբագրում" : "Նոր ապրանք"}</h2><p className="helper-line">Նկարներ upload արա, գույները փոխիր և պահպանիր։</p></div>{editingProductId ? <button type="button" className="secondary" onClick={resetProductForm}>Նոր ապրանք ստեղծել</button> : null}</div>
              <label>Ապրանքի անվանում</label>
              <input placeholder={'Օր. Samsung Crystal UHD 55"'} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              <label>Կատեգորիա</label>
              <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value, subcategoryId: "" })} required>
                <option value="">Ընտրիր կատեգորիան</option>
                {store.categories.map((cat) => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
              </select>
              <label>Ենթակատեգորիա</label>
              <select value={form.subcategoryId} onChange={(e) => setForm({ ...form, subcategoryId: e.target.value })}>
                <option value="">Ընտրիր ենթակատեգորիան</option>
                {availableSubcategories.map((sub) => <option key={sub.id} value={sub.id}>{sub.name}</option>)}
              </select>
              <div className="cols-2"><div><label>Բրենդ</label><input value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} /></div><div><label>SKU կոդ</label><input placeholder="Օր. SKU-100245" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} /></div></div>
              <div className="cols-2"><div><label>Պիտակ</label><input value={form.badge} onChange={(e) => setForm({ ...form, badge: e.target.value })} /></div><div><label>Առկայություն</label><div className="availability-toggle"><button type="button" className={form.availability === "in_stock" ? "stock-btn stock-on active" : "stock-btn stock-on"} onClick={() => setForm({ ...form, availability: "in_stock" })}>Առկա է</button><button type="button" className={form.availability === "out_of_stock" ? "stock-btn stock-off active" : "stock-btn stock-off"} onClick={() => setForm({ ...form, availability: "out_of_stock" })}>Առկա չէ</button></div></div></div>
              <UploadField label="Հիմնական նկարը" value={form.image} onChange={(value) => setForm({ ...form, image: value })} onUploaded={(url) => setForm({ ...form, image: url })} onUploadImage={onUploadImage} />
              <label>Լրացուցիչ նկարներ</label>
              <textarea rows="4" placeholder="Յուրաքանչյուր տողում մեկ նկարի URL կամ upload արած հղում" value={form.galleryText} onChange={(e) => setForm({ ...form, galleryText: e.target.value })} />
              <div className="cols-2"><div><label>Հիմնական գին</label><input value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required /></div><div><label>Հին գին</label><input value={form.oldPrice} onChange={(e) => setForm({ ...form, oldPrice: e.target.value })} /></div></div>
              <div className="cols-2"><div><label>Հիմնական գնի գույն</label><input type="color" value={form.priceColor} onChange={(e) => setForm({ ...form, priceColor: e.target.value })} /></div><div><label>Հին գնի գույն</label><input type="color" value={form.oldPriceColor} onChange={(e) => setForm({ ...form, oldPriceColor: e.target.value })} /></div></div>
              <label>Նկարագրություն</label><textarea rows="4" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              <label>Առավելություններ</label><textarea rows="3" placeholder="4K UHD, Smart TV, Wi‑Fi" value={form.featuresText} onChange={(e) => setForm({ ...form, featuresText: e.target.value })} />
              <div className="cols-2"><div><label>Մնացորդ</label><input value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} /></div><label className="checkbox-row top-space"><input type="checkbox" checked={form.topSale} onChange={(e) => setForm({ ...form, topSale: e.target.checked })} />Թոփ վաճառք</label></div>
              <div className="stock-preview-row">
                <span className={form.availability === "in_stock" ? "stock-pill stock-on active" : "stock-pill stock-off active"}>
                  {form.availability === "in_stock" ? "Առկա է" : "Առկա չէ"}
                </span>
              </div>
              <button className="primary">{editingProductId ? "Պահպանել փոփոխությունները" : "Ավելացնել ապրանքը"}</button>
            </form>
          </div>

          <div className="list-stack">
            <div className="glass list-panel"><div className="section-head"><div><h2>Թոփ վաճառք</h2><p className="helper-line">Կարող ես փոխել ցուցադրման հերթականությունը։</p></div></div><div className="product-list">{topSaleProducts.map((item, index) => <div className="row-item" key={item.id}><div><strong>{index + 1}. {item.name}</strong><p>{item.brand} • {format(item.price)} ֏</p></div><div className="action-col"><button className="secondary" type="button" onClick={() => moveTopSale(item, -1)}>Վերև</button><button className="secondary" type="button" onClick={() => moveTopSale(item, 1)}>Ներքև</button><button className="secondary" type="button" onClick={() => quickToggleTopSale(item)}>Հանել թոփից</button></div></div>)}{!topSaleProducts.length && <p className="helper-line">Դեռ չկա թոփ վաճառք ապրանք։</p>}</div></div>
            <div className="glass list-panel"><div className="section-head"><div><h2>Մնացած ապրանքներ</h2><p className="helper-line">Սեղմիր, որ ավելացնես թոփ վաճառքի բաժին։</p></div></div><div className="product-list">{regularProducts.map((item) => <div className="row-item" key={item.id}><div><strong>{item.name}</strong><p>{item.brand} • {format(item.price)} ֏</p></div><div className="action-col"><button className="secondary" type="button" onClick={() => quickToggleTopSale(item)}>Դարձնել թոփ</button><button className="secondary" type="button" onClick={() => loadProductForEdit(item)}>Խմբագրել</button><button className="danger" type="button" onClick={() => onRemoveProduct(item.id)}>Ջնջել</button></div></div>)}</div></div>
          </div>
        </section>}

        {tab === "categories" && <section className="admin-grid-two wide-left">
          <div className="category-admin-stack">
            <form className="admin-form glass" onSubmit={handleCategorySubmit}>
              <h2>Նոր մայր կատեգորիա</h2><label>Անվանում</label><input value={categoryForm.name} onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })} required />
              <label>Slug</label><input value={categoryForm.slug} onChange={(e) => setCategoryForm({ ...categoryForm, slug: e.target.value })} />
              <UploadField label="Կատեգորիայի նկարը" value={categoryForm.image} onChange={(value) => setCategoryForm({ ...categoryForm, image: value })} onUploaded={(url) => setCategoryForm({ ...categoryForm, image: url })} onUploadImage={onUploadImage} />
              <button className="primary">Ավելացնել կատեգորիան</button>
            </form>
            <form className="admin-form glass" onSubmit={handleSubcategorySubmit}>
              <h2>Նոր ենթակատեգորիա</h2><label>Մայր կատեգորիա</label><select value={subcategoryForm.categoryId} onChange={(e) => setSubcategoryForm({ ...subcategoryForm, categoryId: e.target.value })} required><option value="">Ընտրիր մայր կատեգորիան</option>{store.categories.map((cat) => <option key={cat.id} value={cat.id}>{cat.name}</option>)}</select>
              <label>Անվանում</label><input value={subcategoryForm.name} onChange={(e) => setSubcategoryForm({ ...subcategoryForm, name: e.target.value })} required />
              <label>Slug</label><input value={subcategoryForm.slug} onChange={(e) => setSubcategoryForm({ ...subcategoryForm, slug: e.target.value })} />
              <button className="primary">Ավելացնել ենթակատեգորիան</button>
            </form>
          </div>
          <div className="glass list-panel"><h2>Կատեգորիաների կառուցվածք</h2><div className="category-tree-admin">{subcategoriesByCategory.map((category) => <div key={category.id} className="tree-item"><div><strong>{category.name}</strong><p>{category.slug}</p>{category.image ? <img className="tiny-thumb" src={category.image} alt="" /> : null}<div className="subchips">{category.children.map((child) => <span key={child.id}>{child.name}</span>)}</div></div></div>)}</div></div>
        </section>}

        {tab === "homepage" && <div className="admin-stack"><div className="admin-grid-two home-editor-grid">
          <div className="editor-stack">
            <SectionCard title="Hero հիմնական հատված" subtitle="Մեծ վերնագիր, տեքստ, ֆոն և gradient-ի գույներ։"><label>Hero վերնագիր</label><input value={settings.heroTitle || ""} onChange={(e) => syncSettings({ heroTitle: e.target.value })} /><label>Hero ենթավերնագիր</label><textarea rows="4" value={settings.heroSubtitle || ""} onChange={(e) => syncSettings({ heroSubtitle: e.target.value })} /><UploadField label="Hero ֆոնային նկար" value={settings.heroBgImage || ""} onChange={(value) => syncSettings({ heroBgImage: value })} onUploaded={(url) => syncSettings({ heroBgImage: url })} onUploadImage={onUploadImage} /><div className="cols-2"><div><label>Gradient գույն 1</label><input type="color" value={settings.heroPrimaryColor || "#0e4fa8"} onChange={(e) => syncSettings({ heroPrimaryColor: e.target.value })} /></div><div><label>Gradient գույն 2</label><input type="color" value={settings.heroSecondaryColor || "#7cc7ff"} onChange={(e) => syncSettings({ heroSecondaryColor: e.target.value })} /></div></div></SectionCard>
            <SectionCard title="Hero սլայդեր" subtitle="3 սլայդ, որոնք ավտոմատ կփոխվեն գլխավոր էջում։">{[1,2,3].map((index) => <div key={index} className="slide-editor"><h4>Սլայդ {index}</h4><label>Վերնագիր</label><input value={settings[`heroSlideTitle${index}`] || ""} onChange={(e) => syncSettings({ [`heroSlideTitle${index}`]: e.target.value })} /><label>Նկարագրություն</label><input value={settings[`heroSlideSubtitle${index}`] || ""} onChange={(e) => syncSettings({ [`heroSlideSubtitle${index}`]: e.target.value })} /><UploadField label="Նկար" value={settings[`heroSlideImage${index}`] || ""} onChange={(value) => syncSettings({ [`heroSlideImage${index}`]: value })} onUploaded={(url) => syncSettings({ [`heroSlideImage${index}`]: url })} onUploadImage={onUploadImage} /></div>)}</SectionCard>
            {[1,2,3].map((index) => { const suf = suffix(index); return <SectionCard key={index} title={`Գովազդային քարտ ${index}`} subtitle="Տեքստ, նկար և գույներ։"><label>Փոքր տեքստ</label><input value={settings[`promoLabel${suf}`] || ""} onChange={(e) => syncSettings({ [`promoLabel${suf}`]: e.target.value })} /><label>Հիմնական տեքստ</label><input value={settings[`promoTitle${suf}`] || ""} onChange={(e) => syncSettings({ [`promoTitle${suf}`]: e.target.value })} /><UploadField label="Քարտի նկարը" value={settings[`promoImage${index}`] || ""} onChange={(value) => syncSettings({ [`promoImage${index}`]: value })} onUploaded={(url) => syncSettings({ [`promoImage${index}`]: url })} onUploadImage={onUploadImage} /><div className="cols-2"><div><label>Ֆոնի գույն</label><input type="color" value={settings[`promoBg${index}`] || "#eff6ff"} onChange={(e) => syncSettings({ [`promoBg${index}`]: e.target.value })} /></div><div><label>Տեքստի գույն</label><input type="color" value={settings[`promoText${index}`] || "#0d2340"} onChange={(e) => syncSettings({ [`promoText${index}`]: e.target.value })} /></div></div></SectionCard>; })}
            <SectionCard title="Թոփ վաճառք բաժին" subtitle="Վերնագիր, ենթավերնագիր և ֆոնի գույն։"><label>Վերնագիր</label><input value={settings.topSalesTitle || ""} onChange={(e) => syncSettings({ topSalesTitle: e.target.value })} /><label>Ենթավերնագիր</label><input value={settings.topSalesSubtitle || ""} onChange={(e) => syncSettings({ topSalesSubtitle: e.target.value })} /><div className="cols-2"><div><label>Թոփ վաճառքի ֆոն</label><input type="color" value={settings.topSalesBg || "#eaf3ff"} onChange={(e) => syncSettings({ topSalesBg: e.target.value })} /></div><div><label>Հատուկ առաջարկների ֆոն</label><input type="color" value={settings.featuredBg || "#ffffff"} onChange={(e) => syncSettings({ featuredBg: e.target.value })} /></div></div></SectionCard>
          </div>
          <div className="settings-preview-panel sticky-preview"><div className="preview-browser"><div className="preview-topline">Նախադիտում</div><div className="hero-preview" style={{ backgroundImage: `linear-gradient(135deg, ${settings.heroPrimaryColor || "#0e4fa8"}, ${settings.heroSecondaryColor || "#7cc7ff"}), url(${settings.heroBgImage || ""})` }}><strong>{settings.heroTitle || "Գլխավոր վերնագիր"}</strong><span>{settings.heroSubtitle || "Տեքստ"}</span></div><div className="slider-mini-preview">{heroSlides.map((slide, index) => <div className="slider-mini-card" key={index}>{slide.image ? <img src={slide.image} alt="" /> : null}<strong>{slide.title}</strong><span>{slide.subtitle}</span></div>)}</div></div></div>
        </div><div className="save-bar"><button type="button" className="primary large-save" onClick={() => onSaveSettings(settings)}>Պահպանել գլխավոր էջի փոփոխությունները</button></div></div>}

        {tab === "orders" && <section className="glass list-panel max-900"><h2>Պատվերների պատմություն</h2><div className="orders-list">{store.orders.map((order) => <article key={order.id} className="order-card"><div className="order-top"><strong>#{order.id}</strong><span>{new Date(order.createdAt).toLocaleString()}</span></div><p>{order.customer.fullName} • {order.customer.phone}</p><div className="order-items">{order.items.map((item) => <span key={`${order.id}-${item.id}`}>{item.name} × {item.qty}</span>)}</div><strong>{format(order.total)} ֏</strong></article>)}{!store.orders.length && <p className="helper-line">Դեռ պատվերներ չկան</p>}</div></section>}

        {tab === "settings" && <section className="admin-grid-two"><form className="admin-form glass" onSubmit={(e) => { e.preventDefault(); onSaveSettings(settings); }}><h2>Ընդհանուր կարգավորումներ</h2><label>Կայքի անվանում</label><input value={settings.storeName || ""} onChange={(e) => syncSettings({ storeName: e.target.value })} /><label>Հեռախոս</label><input value={settings.phone || ""} onChange={(e) => syncSettings({ phone: e.target.value })} /><label>Email</label><input value={settings.email || ""} onChange={(e) => syncSettings({ email: e.target.value })} /><label>Հասցե</label><input value={settings.address || ""} onChange={(e) => syncSettings({ address: e.target.value })} /><label>Telegram Bot Token</label><input value={settings.telegramBotToken || ""} onChange={(e) => syncSettings({ telegramBotToken: e.target.value })} /><button className="primary">Պահպանել ընդհանուր կարգավորումները</button></form></section>}
      </main>
    </div>
  );
}
