import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import API from "../api/axios";

export default function Market() {
  const [stocks, setStocks] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    const run = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await API.get("/stocks");
        if (alive) setStocks(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        if (alive)
          setError(err?.response?.data?.message || "Failed to load stocks.");
      }
      if (alive) setLoading(false);
    };
    run();
    return () => {
      alive = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return stocks;
    return stocks.filter((s) => {
      const symbol = String(s.symbol || "").toLowerCase();
      const name = String(s.companyName || "").toLowerCase();
      const sector = String(s.sector || "").toLowerCase();
      return symbol.includes(q) || name.includes(q) || sector.includes(q);
    });
  }, [query, stocks]);

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap align-items-end justify-content-between gap-3 mb-3">
        <div>
          <h1 className="h3 fw-bold mb-1">Market</h1>
          <div className="text-body-secondary">
            Live stocks from backend API.
          </div>
        </div>
        <div className="shopez-search">
          <label className="form-label small text-body-secondary mb-1">
            Search
          </label>
          <input
            className="form-control"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search symbol, company, sector..."
          />
        </div>
      </div>

      {error ? (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="shopez-skeleton rounded-4 p-4">Loading stocks…</div>
      ) : (
        <>
          <div className="row g-3">
            {filtered.map((stock) => (
              <div className="col-12 col-md-6 col-xl-4" key={stock._id}>
                <div className="card border-0 shadow-sm rounded-4 h-100">
                  <div className="card-body">
                    <div className="d-flex align-items-start justify-content-between gap-3">
                      <div>
                        <div className="text-body-secondary small mb-1">
                          {stock.sector || "Sector"}
                        </div>
                        <div className="fw-bold">{stock.companyName}</div>
                        <div className="text-body-secondary">
                          <span className="badge text-bg-light border">
                            {stock.symbol}
                          </span>
                        </div>
                      </div>
                      <div className="text-end">
                        <div className="text-body-secondary small">Price</div>
                        <div className="fw-bold fs-5">
                          ${Number(stock.price || 0).toFixed(2)}
                        </div>
                      </div>
                    </div>

                    <div className="d-flex align-items-center justify-content-between mt-3">
                      <div className="text-body-secondary small">
                        Market cap:{" "}
                        <span className="fw-semibold">
                          {stock.marketCap ? `$${stock.marketCap}` : "—"}
                        </span>
                      </div>
                      <Link
                        className="btn btn-dark btn-sm"
                        to={`/stock/${stock._id}`}
                      >
                        View details
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="text-body-secondary mt-4">
              No stocks match your search.
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}

