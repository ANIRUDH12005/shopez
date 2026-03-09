import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Line, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Tooltip,
  Legend
} from "chart.js";
import API from "../api/axios";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Tooltip,
  Legend
);

export default function Portfolio() {
  const [portfolio, setPortfolio] = useState([]);
  const [stocks, setStocks] = useState([]);
  const [dashboard, setDashboard] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    const run = async () => {
      setLoading(true);
      setError("");
      try {
        const [p, s, d, h] = await Promise.all([
          API.get("/portfolio"),
          API.get("/stocks"),
          API.get("/dashboard"),
          API.get("/trade/history")
        ]);
        if (alive) {
          setPortfolio(Array.isArray(p.data) ? p.data : []);
          setStocks(Array.isArray(s.data) ? s.data : []);
          setDashboard(d.data || null);
          setHistory(Array.isArray(h.data) ? h.data : []);
        }
      } catch (err) {
        if (alive) {
          setError(
            err?.response?.data?.message ||
              "Failed to load portfolio. Please login."
          );
        }
      }
      if (alive) setLoading(false);
    };
    run();
    return () => {
      alive = false;
    };
  }, []);

  const stockBySymbol = useMemo(() => {
    const map = new Map();
    for (const s of stocks) map.set(s.symbol, s);
    return map;
  }, [stocks]);

  const holdings = useMemo(() => {
    return (portfolio || [])
      .map((row) => {
        const symbol = row.symbol;
        const current = stockBySymbol.get(symbol);
        const currentPrice = Number(current?.price || 0);
        const quantity = Number(row.quantity || 0);
        const totalInvestment = Number(row.totalInvestment || 0);
        const avgPrice = quantity > 0 ? totalInvestment / quantity : 0;
        const currentValue = currentPrice * quantity;
        const profitLoss = currentValue - totalInvestment;
        return {
          stock: row.stock,
          symbol,
          quantity,
          totalInvestment,
          avgPrice,
          currentPrice,
          currentValue,
          profitLoss
        };
      })
      .filter((x) => x.quantity > 0);
  }, [portfolio, stockBySymbol]);

  const totals = useMemo(() => {
    const totalInvestment = holdings.reduce((a, x) => a + x.totalInvestment, 0);
    const currentValue = holdings.reduce((a, x) => a + x.currentValue, 0);
    return {
      totalInvestment,
      currentValue,
      profitLoss: currentValue - totalInvestment
    };
  }, [holdings]);

  const growthChart = useMemo(() => {
    const labels = [];
    const values = [];
    const qtyBySymbol = new Map();

    const sorted = [...history].reverse(); // history is newest-first from backend
    for (let i = 0; i < sorted.length; i += 1) {
      const t = sorted[i];
      const symbol = t.stock;
      const qty = Number(t.quantity || 0);
      const prev = qtyBySymbol.get(symbol) || 0;
      qtyBySymbol.set(symbol, t.type === "buy" ? prev + qty : prev - qty);

      let v = 0;
      for (const [sym, q] of qtyBySymbol.entries()) {
        const price = Number(stockBySymbol.get(sym)?.price || 0);
        v += Math.max(0, q) * price;
      }
      labels.push(`T${i + 1}`);
      values.push(Number(v.toFixed(2)));
    }

    if (labels.length === 0) {
      labels.push("Now");
      values.push(Number(totals.currentValue.toFixed(2)));
    }

    return {
      data: {
        labels,
        datasets: [
          {
            label: "Portfolio growth (approx.)",
            data: values,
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
  }, [history, stockBySymbol, totals.currentValue]);

  const pnlChart = useMemo(() => {
    const labels = holdings.map((h) => h.symbol);
    const values = holdings.map((h) => Number(h.profitLoss.toFixed(2)));
    return {
      data: {
        labels,
        datasets: [
          {
            label: "Profit / Loss by holding",
            data: values,
            backgroundColor: values.map((v) =>
              v >= 0 ? "rgba(16,185,129,0.65)" : "rgba(239,68,68,0.65)"
            ),
            borderColor: values.map((v) =>
              v >= 0 ? "rgba(16,185,129,1)" : "rgba(239,68,68,1)"
            ),
            borderWidth: 1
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
  }, [holdings]);

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap align-items-end justify-content-between gap-3 mb-3">
        <div>
          <h1 className="h3 fw-bold mb-1">Portfolio</h1>
          <div className="text-body-secondary">
            Your holdings, growth, and profit/loss.
          </div>
        </div>
        <div className="d-flex gap-2 flex-wrap">
          <Link className="btn btn-light border" to="/market">
            Browse Market
          </Link>
          <Link className="btn btn-dark" to="/history">
            Trade History
          </Link>
        </div>
      </div>

      {error ? (
        <div className="alert alert-danger" role="alert">
          {error}{" "}
          <Link className="alert-link" to="/login">
            Login
          </Link>
        </div>
      ) : null}

      {loading ? (
        <div className="shopez-skeleton rounded-4 p-4">Loading portfolio…</div>
      ) : (
        <>
          <div className="row g-3 mb-3">
            <div className="col-12 col-md-4">
              <div className="card border-0 shadow-sm rounded-4">
                <div className="card-body">
                  <div className="text-body-secondary small">Available balance</div>
                  <div className="fw-bold fs-4">
                    ${Number(dashboard?.availableBalance || 0).toFixed(2)}
                  </div>
                </div>
              </div>
            </div>
            <div className="col-12 col-md-4">
              <div className="card border-0 shadow-sm rounded-4">
                <div className="card-body">
                  <div className="text-body-secondary small">Investment value</div>
                  <div className="fw-bold fs-4">
                    ${Number(totals.totalInvestment || 0).toFixed(2)}
                  </div>
                </div>
              </div>
            </div>
            <div className="col-12 col-md-4">
              <div className="card border-0 shadow-sm rounded-4">
                <div className="card-body">
                  <div className="text-body-secondary small">Profit / Loss</div>
                  <div
                    className={`fw-bold fs-4 ${
                      totals.profitLoss >= 0 ? "text-success" : "text-danger"
                    }`}
                  >
                    ${Number(totals.profitLoss || 0).toFixed(2)}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="row g-3 mb-3">
            <div className="col-12 col-lg-7">
              <div className="card border-0 shadow-sm rounded-4">
                <div className="card-body">
                  <h2 className="h6 fw-bold mb-2">Portfolio growth</h2>
                  <div className="shopez-chart">
                    <Line data={growthChart.data} options={growthChart.options} />
                  </div>
                  <div className="text-body-secondary small mt-2">
                    Approximation using current prices across trade events.
                  </div>
                </div>
              </div>
            </div>
            <div className="col-12 col-lg-5">
              <div className="card border-0 shadow-sm rounded-4">
                <div className="card-body">
                  <h2 className="h6 fw-bold mb-2">Profit / Loss</h2>
                  <div className="shopez-chart">
                    <Bar data={pnlChart.data} options={pnlChart.options} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-body">
              <h2 className="h5 fw-bold mb-3">Owned stocks</h2>
              {holdings.length === 0 ? (
                <div className="text-body-secondary">
                  No holdings yet. Try buying a stock from the{" "}
                  <Link to="/market">Market</Link>.
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table align-middle mb-0">
                    <thead>
                      <tr className="text-body-secondary small">
                        <th>Stock</th>
                        <th>Symbol</th>
                        <th className="text-end">Qty</th>
                        <th className="text-end">Avg price</th>
                        <th className="text-end">Current price</th>
                        <th className="text-end">Investment</th>
                        <th className="text-end">P/L</th>
                      </tr>
                    </thead>
                    <tbody>
                      {holdings.map((h) => (
                        <tr key={h.symbol}>
                          <td className="fw-semibold">{h.stock}</td>
                          <td>
                            <span className="badge text-bg-light border">
                              {h.symbol}
                            </span>
                          </td>
                          <td className="text-end">{h.quantity}</td>
                          <td className="text-end">${h.avgPrice.toFixed(2)}</td>
                          <td className="text-end">
                            ${Number(h.currentPrice || 0).toFixed(2)}
                          </td>
                          <td className="text-end">
                            ${Number(h.totalInvestment || 0).toFixed(2)}
                          </td>
                          <td
                            className={`text-end fw-semibold ${
                              h.profitLoss >= 0 ? "text-success" : "text-danger"
                            }`}
                          >
                            ${Number(h.profitLoss || 0).toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

