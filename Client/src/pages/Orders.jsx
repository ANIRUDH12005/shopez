import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchOrders } from "../api/orders";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    const run = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await fetchOrders();
        if (alive) setOrders(Array.isArray(data) ? data : []);
      } catch (err) {
        if (alive)
          setError(err?.response?.data?.message || "Failed to load orders.");
      }
      if (alive) setLoading(false);
    };
    run();
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap align-items-end justify-content-between gap-3 mb-3">
        <div>
          <h1 className="h3 fw-bold mb-1">My Orders</h1>
          <div className="text-body-secondary">Orders saved in MongoDB.</div>
        </div>
        <div className="d-flex gap-2 flex-wrap">
          <Link className="btn btn-light border" to="/products">
            Products
          </Link>
          <Link className="btn btn-dark" to="/market">
            Stock Market
          </Link>
        </div>
      </div>

      {error ? (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="shopez-skeleton rounded-4 p-4">Loading…</div>
      ) : orders.length === 0 ? (
        <div className="text-body-secondary">No orders yet.</div>
      ) : (
        <div className="card border-0 shadow-sm rounded-4">
          <div className="card-body">
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead>
                  <tr className="text-body-secondary small">
                    <th>Order</th>
                    <th>Status</th>
                    <th>Payment</th>
                    <th className="text-end">Total</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o._id}>
                      <td className="fw-semibold">#{o._id}</td>
                      <td>
                        <span className="badge text-bg-light border">
                          {o.orderStatus}
                        </span>
                      </td>
                      <td>{o.paymentMethod}</td>
                      <td className="text-end fw-semibold">
                        ${Number(o.totalPrice || 0).toFixed(2)}
                      </td>
                      <td className="text-end">
                        <Link className="btn btn-dark btn-sm" to={`/orders/${o._id}`}>
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

