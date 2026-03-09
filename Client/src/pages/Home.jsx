import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Banner from "../components/Banner";
import ProductCard from "../components/ProductCard";
import { fetchProducts } from "../api/products";

function toSlug(name) {
  return String(name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

const CATEGORY_NAMES = [
  "Electronics",
  "Fashion",
  "Accessories",
  "Gaming",
  "Watches",
  "Bags",
  "Home & Living",
  "Sports",
  "Beauty"
];

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    const run = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await fetchProducts();
        if (alive) setProducts(Array.isArray(data) ? data : []);
      } catch (err) {
        if (alive)
          setError(err?.response?.data?.message || "Failed to load products.");
      }
      if (alive) setLoading(false);
    };
    run();
    return () => {
      alive = false;
    };
  }, []);

  const categories = useMemo(() => {
    const by = new Map();
    for (const name of CATEGORY_NAMES) by.set(name, []);
    for (const p of products) {
      const key = p.category || "Other";
      if (!by.has(key)) by.set(key, []);
      by.get(key).push(p);
    }
    return [...by.entries()].map(([name, items]) => ({
      name,
      slug: toSlug(name),
      products: items.slice(0, 12)
    }));
  }, [products]);

  const featured = useMemo(() => products.slice(0, 12), [products]);
  const trending = useMemo(() => products.slice(12, 24), [products]);

  return (
    <>
      <div className="container py-4">
        <Banner
          title="ShopEZ products are now live."
          subtitle="Browse products stored in MongoDB, served by the backend API, and rendered dynamically in this marketplace-style UI."
          primaryCta={{ label: "Browse products", to: "/products" }}
          secondaryCta={{ label: "Explore Market", to: "/market" }}
        />
      </div>

      <div className="container py-4">
        <div className="d-flex align-items-end justify-content-between gap-3 mb-3">
          <div>
            <h2 className="h4 fw-bold mb-1">Product categories</h2>
            <div className="text-body-secondary">
              Loaded from backend (`/api/products`).
            </div>
          </div>
          <div className="text-body-secondary small d-none d-md-block">
            10–15 items per category
          </div>
        </div>

        {error ? (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        ) : null}

        <div className="row g-3">
          {categories.map((c) => (
            <div className="col-6 col-md-4 col-lg-2" key={c.name}>
              <a
                className="shopez-category-tile rounded-4 p-3"
                href={`#cat-${c.slug}`}
              >
                <div className="shopez-category-icon mb-2" />
                <div className="fw-semibold">{c.name}</div>
                <div className="text-body-secondary small">
                  {c.products.length} items
                </div>
              </a>
            </div>
          ))}
        </div>

        <div className="mt-3">
          <Link className="btn btn-dark" to="/products">
            View all products
          </Link>
        </div>
      </div>

      <div className="container py-4">
        <div className="row g-3">
          <div className="col-12 col-lg-8">
            <div className="shopez-promo rounded-4 p-4 p-md-5 h-100">
              <div className="text-uppercase shopez-kicker mb-2">Promotion</div>
              <h3 className="fw-bold mb-2">Zero clutter. All signal.</h3>
              <p className="text-body-secondary mb-0">
                Clean market views, quick trades, and charts that tell the story.
              </p>
            </div>
          </div>
          <div className="col-12 col-lg-4">
            <div className="shopez-promo-alt rounded-4 p-4 h-100">
              <div className="fw-bold mb-1">New</div>
              <div className="text-body-secondary mb-3">
                Trending bundles and curated picks.
              </div>
              <div className="d-flex gap-2 flex-wrap">
                <span className="badge text-bg-light border">Featured</span>
                <span className="badge text-bg-light border">Trending</span>
                <span className="badge text-bg-light border">Deals</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container py-4">
        <div className="d-flex align-items-end justify-content-between gap-3 mb-3">
          <div>
            <h2 className="h4 fw-bold mb-1">Featured products</h2>
            <div className="text-body-secondary">Popular picks across categories.</div>
          </div>
        </div>
        {loading ? (
          <div className="shopez-skeleton rounded-4 p-4">Loading products…</div>
        ) : (
          <div className="row g-3">
            {featured.map((p) => (
              <div className="col-12 col-sm-6 col-lg-3" key={p._id}>
                <ProductCard product={p} />
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="container py-4">
        <div className="d-flex align-items-end justify-content-between gap-3 mb-3">
          <div>
            <h2 className="h4 fw-bold mb-1">Trending products</h2>
            <div className="text-body-secondary">
              Fresh picks (from backend).
            </div>
          </div>
        </div>
        {loading ? (
          <div className="shopez-skeleton rounded-4 p-4">Loading products…</div>
        ) : (
          <div className="row g-3">
            {trending.map((p) => (
              <div className="col-12 col-sm-6 col-lg-3" key={p._id}>
                <ProductCard product={p} />
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="container py-4">
        {categories.map((c) => (
          <section className="py-3" key={c.name} id={`cat-${c.slug}`}>
            <div className="d-flex align-items-end justify-content-between gap-3 mb-3">
              <div>
                <h2 className="h5 fw-bold mb-1">{c.name}</h2>
                <div className="text-body-secondary small">
                  Curated picks (placeholder items).
                </div>
              </div>
            </div>
            {loading ? (
              <div className="shopez-skeleton rounded-4 p-4">Loading…</div>
            ) : (
              <div className="row g-3">
                {c.products.map((p) => (
                  <div className="col-12 col-sm-6 col-lg-3" key={p._id}>
                    <ProductCard product={p} />
                  </div>
                ))}
              </div>
            )}
          </section>
        ))}
      </div>
    </>
  );
}

