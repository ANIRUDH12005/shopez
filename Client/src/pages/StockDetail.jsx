import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend
} from "chart.js";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend
);

function makePriceSeries(currentPrice, points = 30) {
  const base = Number(currentPrice || 0) || 0;
  const labels = [];
  const data = [];
  let v = base || 100;
  for (let i = points - 1; i >= 0; i -= 1) {
    labels.push(`${i}d`);
  }
  for (let i = 0; i < points; i += 1) {
    const noise = Math.sin(i / 3) * 0.8 + ((i % 7) - 3) * 0.15;
    v = Math.max(0.01, v + noise);
    data.push(Number(v.toFixed(2)));
  }
  data[data.length - 1] = Number((base || data[data.length - 1]).toFixed(2));
  return { labels, data };
}

export default function StockDetail() {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();

  const [stock, setStock] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let alive = true;
    const run = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await API.get(`/stocks/${id}`);
        if (alive) setStock(res.data || null);
      } catch (err) {
        if (alive)
          setError(err?.response?.data?.message || "Failed to load stock.");
      }
      if (alive) setLoading(false);
    };
    run();
    return () => {
      alive = false;
    };
  }, [id]);

  const chart = useMemo(() => {
    const { labels, data } = makePriceSeries(stock?.price, 30);
    return {
      data: {
        labels,
        datasets: [
          {
            label: "Stock price (placeholder series)",
            data,
            borderColor: "#111827",
            backgroundColor: "rgba(17,24,39,0.08)",
            pointRadius: 0,
            tension: 0.35,
            fill: true
          }
        ]
      },
      options: {
        responsive: true,
        plugins: { legend: { display: true } },
        scales: {
          y: { ticks: { callback: (v) => `$${v}` } }
        }
      }
    };
  }, [stock?.price]);

  const doTrade = async (type) => {
    setMessage("");
    setError("");
    const qty = Number(quantity);
    if (!Number.isFinite(qty) || qty <= 0) {
      setError("Quantity must be a positive number.");
      return;
    }
    if (!isAuthenticated) {
      setError("Please login to trade.");
      return;
    }
    setBusy(true);
    try {
      await API.post(`/trade/${type}`, { stockId: id, quantity: qty });
      setMessage(`${type === "buy" ? "Bought" : "Sold"} ${qty} shares.`);
    } catch (err) {
      setError(err?.response?.data?.message || "Trade failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container py-4">
      <div className="d-flex align-items-center justify-content-between gap-3 mb-3">
        <div>
          <div className="text-body-secondary small">Stock detail</div>
          <h1 className="h3 fw-bold mb-0">
            {loading ? "Loading…" : stock?.companyName || "—"}
          </h1>
        </div>
        <Link className="btn btn-light border" to="/market">
          Back to Market
        </Link>
      </div>

      {error ? (
        <div className="alert alert-danger" role="alert">
          {error}{" "}
          {!isAuthenticated ? (
            <>
              <Link className="alert-link" to="/login">
                Login
              </Link>
            </>
          ) : null}
        </div>
      ) : null}

      {message ? (
        <div className="alert alert-success" role="alert">
          {message}
        </div>
      ) : null}

      {loading ? (
        <div className="shopez-skeleton rounded-4 p-4">Loading…</div>
      ) : stock ? (
        <div className="row g-3">
          <div className="col-12 col-lg-8">
            <div className="card border-0 shadow-sm rounded-4">
              <div className="card-body">
                <div className="d-flex flex-wrap align-items-start justify-content-between gap-3 mb-3">
                  <div>
                    <div className="text-body-secondary small mb-1">
                      {stock.sector || "Sector"}
                    </div>
                    <div className="d-flex align-items-center gap-2 flex-wrap">
                      <span className="badge text-bg-light border">
                        {stock.symbol}
                      </span>
                      <span className="text-body-secondary small">
                        Market cap: {stock.marketCap ? `$${stock.marketCap}` : "—"}
                      </span>
                    </div>
                  </div>
                  <div className="text-end">
                    <div className="text-body-secondary small">Price</div>
                    <div className="fw-bold fs-3">
                      ${Number(stock.price || 0).toFixed(2)}
                    </div>
                  </div>
                </div>

                <div className="shopez-chart">
                  <Line data={chart.data} options={chart.options} />
                </div>
              </div>
            </div>
          </div>

          <div className="col-12 col-lg-4">
            <div className="card border-0 shadow-sm rounded-4">
              <div className="card-body">
                <h2 className="h5 fw-bold mb-2">Buy / Sell</h2>
                <div className="text-body-secondary mb-3">
                  Trades require authentication (JWT).
                </div>

                <div className="mb-3">
                  <label className="form-label">Quantity</label>
                  <input
                    className="form-control"
                    type="number"
                    min={1}
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                  />
                </div>

                {!isAuthenticated ? (
                  <div className="alert alert-warning" role="alert">
                    You’re viewing as guest.{" "}
                    <Link className="alert-link" to="/login">
                      Login
                    </Link>{" "}
                    to trade.
                  </div>
                ) : null}

                <div className="d-flex gap-2 flex-wrap">
                  <button
                    className="btn btn-dark"
                    onClick={() => doTrade("buy")}
                    disabled={busy}
                  >
                    Buy
                  </button>
                  <button
                    className="btn btn-outline-dark"
                    onClick={() => doTrade("sell")}
                    disabled={busy}
                  >
                    Sell
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-body-secondary">Stock not found.</div>
      )}
    </div>
  );
}

