import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Bar, Line } from "react-chartjs-2";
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

export default function TradeHistory() {
  const [trades, setTrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [type, setType] = useState("all");

  useEffect(() => {
    let alive = true;
    const run = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await API.get("/trade/history");
        if (alive) setTrades(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        if (alive) {
          setError(
            err?.response?.data?.message || "Failed to load trade history."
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

  const filtered = useMemo(() => {
    if (type === "all") return trades;
    return trades.filter((t) => t.type === type);
  }, [trades, type]);

  const profitLossBar = useMemo(() => {
    const slice = filtered.slice(0, 12); // show latest 12
    const labels = slice.map((t, i) => `${t.stock} #${i + 1}`);
    const values = slice.map((t) => Number(t.profitLoss || 0));
    return {
      data: {
        labels,
        datasets: [
          {
            label: "Profit / Loss per trade",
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
  }, [filtered]);

  const cumulativeLine = useMemo(() => {
    const sorted = [...filtered].slice().reverse(); // oldest-first
    const labels = sorted.map((_, i) => `T${i + 1}`);
    const values = sorted.reduce((arr, t) => {
      const prev = arr.length ? arr[arr.length - 1] : 0;
      const next = prev + Number(t.profitLoss || 0);
      return [...arr, Number(next.toFixed(2))];
    }, []);
    return {
      data: {
        labels: labels.length ? labels : ["Now"],
        datasets: [
          {
            label: "Cumulative P/L (approx.)",
            data: values.length ? values : [0],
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
        scales: { y: { ticks: { callback: (v) => `$${v}` } } }
      }
    };
  }, [filtered]);

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap align-items-end justify-content-between gap-3 mb-3">
        <div>
          <h1 className="h3 fw-bold mb-1">Trade History</h1>
          <div className="text-body-secondary">
            Your recent buys/sells and profit/loss.
          </div>
        </div>
        <div className="d-flex gap-2 flex-wrap">
          <Link className="btn btn-light border" to="/market">
            Market
          </Link>
          <Link className="btn btn-dark" to="/portfolio">
            Portfolio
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
        <div className="shopez-skeleton rounded-4 p-4">Loading history…</div>
      ) : (
        <>
          <div className="d-flex align-items-center justify-content-between gap-3 mb-3">
            <div className="text-body-secondary small">
              Showing {filtered.length} trades
            </div>
            <div className="d-flex align-items-center gap-2">
              <span className="text-body-secondary small">Filter</span>
              <select
                className="form-select form-select-sm"
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                <option value="all">All</option>
                <option value="buy">Buy</option>
                <option value="sell">Sell</option>
              </select>
            </div>
          </div>

          <div className="row g-3 mb-3">
            <div className="col-12 col-lg-7">
              <div className="card border-0 shadow-sm rounded-4">
                <div className="card-body">
                  <h2 className="h6 fw-bold mb-2">Profit / Loss</h2>
                  <div className="shopez-chart">
                    <Bar
                      data={profitLossBar.data}
                      options={profitLossBar.options}
                    />
                  </div>
                </div>
              </div>
            </div>
            <div className="col-12 col-lg-5">
              <div className="card border-0 shadow-sm rounded-4">
                <div className="card-body">
                  <h2 className="h6 fw-bold mb-2">Cumulative</h2>
                  <div className="shopez-chart">
                    <Line data={cumulativeLine.data} options={cumulativeLine.options} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-body">
              <h2 className="h5 fw-bold mb-3">Trades</h2>
              {filtered.length === 0 ? (
                <div className="text-body-secondary">No trades yet.</div>
              ) : (
                <div className="table-responsive">
                  <table className="table align-middle mb-0">
                    <thead>
                      <tr className="text-body-secondary small">
                        <th>Stock</th>
                        <th>Type</th>
                        <th className="text-end">Qty</th>
                        <th className="text-end">Trade price</th>
                        <th className="text-end">Current price</th>
                        <th className="text-end">P/L</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((t, idx) => (
                        <tr key={`${t.stock}-${idx}`}>
                          <td>
                            <div className="fw-semibold">{t.stock}</div>
                            <div className="text-body-secondary small">
                              {t.company}
                            </div>
                          </td>
                          <td>
                            <span
                              className={`badge ${
                                t.type === "buy" ? "text-bg-dark" : "text-bg-light border"
                              }`}
                            >
                              {t.type}
                            </span>
                          </td>
                          <td className="text-end">{t.quantity}</td>
                          <td className="text-end">
                            ${Number(t.tradePrice || 0).toFixed(2)}
                          </td>
                          <td className="text-end">
                            ${Number(t.currentPrice || 0).toFixed(2)}
                          </td>
                          <td
                            className={`text-end fw-semibold ${
                              Number(t.profitLoss || 0) >= 0
                                ? "text-success"
                                : "text-danger"
                            }`}
                          >
                            ${Number(t.profitLoss || 0).toFixed(2)}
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

