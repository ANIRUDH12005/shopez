import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import ProductCard from "../components/ProductCard";
import { fetchProducts } from "../api/products";

const CATEGORIES = [
  "All",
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

export default function Products() {
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const category = params.get("category") || "All";
  const q = params.get("q") || "";

  useEffect(() => {
    let alive = true;
    const run = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await fetchProducts({
          category: category !== "All" ? category : undefined,
          q: q || undefined
        });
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
  }, [category, q]);

  const counts = useMemo(() => {
    const map = new Map();
    for (const c of CATEGORIES) map.set(c, 0);
    for (const p of products) {
      map.set("All", (map.get("All") || 0) + 1);
      if (p.category) map.set(p.category, (map.get(p.category) || 0) + 1);
    }
    return map;
  }, [products]);

  const onCategoryChange = (next) => {
    const nextParams = new URLSearchParams(params);
    if (next === "All") nextParams.delete("category");
    else nextParams.set("category", next);
    setParams(nextParams, { replace: true });
  };

  const onQueryChange = (value) => {
    const nextParams = new URLSearchParams(params);
    if (!value) nextParams.delete("q");
    else nextParams.set("q", value);
    setParams(nextParams, { replace: true });
  };

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap align-items-end justify-content-between gap-3 mb-3">
        <div>
          <h1 className="h3 fw-bold mb-1">Products</h1>
          <div className="text-body-secondary">Browse products from MongoDB.</div>
        </div>
        <div className="d-flex gap-2 flex-wrap">
          <Link className="btn btn-light border" to="/">
            Home
          </Link>
          <Link className="btn btn-dark" to="/market">
            Stock Market
          </Link>
        </div>
      </div>

      <div className="row g-3 align-items-end mb-3">
        <div className="col-12 col-lg-4">
          <label className="form-label small text-body-secondary">Search</label>
          <input
            className="form-control"
            value={q}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search title, description, category..."
          />
        </div>
        <div className="col-12 col-lg-8">
          <label className="form-label small text-body-secondary">Category</label>
          <div className="d-flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                className={`btn btn-sm ${
                  c === category ? "btn-dark" : "btn-light border"
                }`}
                onClick={() => onCategoryChange(c)}
              >
                {c}
                <span className="text-body-secondary ms-2">
                  {counts.get(c) || 0}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {error ? (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="shopez-skeleton rounded-4 p-4">Loading products…</div>
      ) : products.length === 0 ? (
        <div className="text-body-secondary">No products found.</div>
      ) : (
        <div className="row g-3">
          {products.map((p) => (
            <div className="col-12 col-sm-6 col-lg-3" key={p._id}>
              <ProductCard product={p} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

