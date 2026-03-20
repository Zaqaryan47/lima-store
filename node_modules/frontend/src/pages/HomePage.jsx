import { Link } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import ProductCard from "../components/ProductCard";

export default function HomePage({ store, onAddToCart }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const topSales = useMemo(() => store.products.filter((item) => item.topSale).sort((a, b) => Number(a.topSaleOrder || 999) - Number(b.topSaleOrder || 999)), [store.products]);
  const featured = store.products.filter((item) => !item.topSale).slice(0, 4);
  const builtIn = store.categories.find((item) => item.slug === "built-in-appliances");
  const builtInSubs = store.subcategories.filter((item) => item.categoryId === builtIn?.id);
  const heroSlides = [1,2,3].map((index) => ({ image: store.settings[`heroSlideImage${index}`] || "", title: store.settings[`heroSlideTitle${index}`] || "", subtitle: store.settings[`heroSlideSubtitle${index}`] || "" })).filter((slide) => slide.image || slide.title || slide.subtitle);
  useEffect(() => { if (!heroSlides.length) return; const timer = setInterval(() => setCurrentSlide((prev) => (prev + 1) % heroSlides.length), 3500); return () => clearInterval(timer); }, [heroSlides.length]);
  const activeSlide = heroSlides[currentSlide];

  return (
    <main>
      <section className="hero container hero-with-media" style={{ backgroundImage: store.settings.heroBgImage ? `linear-gradient(135deg, ${store.settings.heroPrimaryColor || "#0e4fa8"}dd, ${store.settings.heroSecondaryColor || "#7cc7ff"}cc), url(${store.settings.heroBgImage})` : undefined, backgroundSize: "cover", backgroundPosition: "center", borderRadius: "34px", paddingInline: "24px" }}>
        <div className="hero-copy">
          <span className="pill">Electronics • Appliances • Smart Deals</span>
          <h1>{store.settings.heroTitle}</h1>
          <p>{store.settings.heroSubtitle}</p>
          <div className="hero-actions"><Link to="/catalog" className="btn btn-primary">Տեսնել կատալոգը</Link><a href="#collections" className="btn btn-secondary">Բաժիններ</a></div>
          <div className="hero-highlights"><div className="mini-stat"><strong>0%</strong><span>սկսած ապառիկ</span></div><div className="mini-stat"><strong>24ժ</strong><span>արագ առաքում</span></div><div className="mini-stat"><strong>Top</strong><span>թոփ բրենդներ</span></div></div>
        </div>
        <div className="hero-visual glass-card">
          {activeSlide ? <div className="hero-slider"><img src={activeSlide.image} alt={activeSlide.title || "slide"} /><div className="hero-slider-copy"><span>Գովազդային սլայդեր</span><strong>{activeSlide.title}</strong><p>{activeSlide.subtitle}</p></div><div className="hero-slider-dots">{heroSlides.map((_, index) => <button key={index} className={index === currentSlide ? "active" : ""} onClick={() => setCurrentSlide(index)} data-no-loader="true" type="button" aria-label={`slide ${index + 1}`} />)}</div></div> : <div className="hero-badge-line">Պաշտոնական երաշխիք • Ապառիկ • Արագ սպասարկում</div>}
        </div>
      </section>

      {builtIn ? <section className="container built-in-highlight glass-card"><div><span className="pill">Նոր բաժին</span><h2>{builtIn.name}</h2><p>Ձախ կողմի կատեգորիաների բլոկում արդեն բացվում են նաև ենթաբաժինները։</p></div><div className="sub-links-row">{builtInSubs.map((sub) => <Link key={sub.id} to={`/catalog?category=${builtIn.id}&subcategory=${sub.id}`}>{sub.name}</Link>)}</div></section> : null}

      <section id="collections" className="container category-grid-section"><div className="section-head"><h2>Ապրանքատեսակներ</h2><p>Vesta.am-ի նման կառուցվածքով արագ բացվող գլխավոր բաժիններ</p></div><div className="category-grid">{store.categories.map((cat) => <Link className="category-card" key={cat.id} to={`/catalog?category=${cat.id}`}><img src={cat.image} alt={cat.name} /><div><h3>{cat.name}</h3><span>Բացել բաժինը</span></div></Link>)}</div></section>

      <section className="container featured-section tinted-section" style={{ background: store.settings.topSalesBg || "#eaf3ff" }}><div className="section-head"><div><h2>{store.settings.topSalesTitle || "Թոփ վաճառք"}</h2><p>{store.settings.topSalesSubtitle || "Առանձին հատված ամենաշատ վաճառվող ապրանքների համար"}</p></div></div><div className="product-grid">{(topSales.length ? topSales : store.products.slice(0, 4)).map((item) => <ProductCard key={item.id} product={item} onAddToCart={onAddToCart} />)}</div></section>
      <section className="container featured-section tinted-section" style={{ background: store.settings.featuredBg || "#ffffff" }}><div className="section-head"><h2>Հատուկ առաջարկներ</h2><p>Կապույտ-սպիտակ պրեմիում ոճ, տեսանելի զեղչեր և ապառիկի հաշվարկ</p></div><div className="product-grid">{featured.map((item) => <ProductCard key={item.id} product={item} onAddToCart={onAddToCart} />)}</div></section>
    </main>
  );
}
