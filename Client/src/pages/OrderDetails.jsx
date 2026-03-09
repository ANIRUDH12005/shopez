import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchOrderById } from "../api/orders";

export default function OrderDetails() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    const run = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await fetchOrderById(id);
        if (alive) setOrder(data || null);
      } catch (err) {
        if (alive)
          setError(err?.response?.data?.message || "Failed to load order.");
      }
      if (alive) setLoading(false);
    };
    run();
    return () => {
      alive = false;
    };
  }, [id]);

  const total = useMemo(
    () => Number(order?.totalPrice || 0),
    [order?.totalPrice]
  );

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
        <Link className="btn btn-light border" to="/products">
          Back to products
        </Link>
        <Link className="btn btn-dark" to="/orders">
          My orders
        </Link>
      </div>

      {error ? (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="shopez-skeleton rounded-4 p-4">Loading…</div>
      ) : order ? (
        <div className="row g-3">
          <div className="col-12 col-lg-7">
            <div className="card border-0 shadow-sm rounded-4">
              <div className="card-body">
                <div className="text-body-secondary small">Order</div>
                <h1 className="h4 fw-bold mb-3">#{order._id}</h1>

                <div className="row g-3">
                  <div className="col-md-6">
                    <div className="text-body-secondary small">Status</div>
                    <div className="fw-semibold">{order.orderStatus}</div>
                  </div>
                  <div className="col-md-6">
                    <div className="text-body-secondary small">Payment</div>
                    <div className="fw-semibold">{order.paymentMethod}</div>
                  </div>
                </div>

                <hr />
                <div className="fw-semibold mb-1">Shipping</div>
                <div className="text-body-secondary">
                  {order.shippingAddress?.address}, {order.shippingAddress?.city},{" "}
                  {order.shippingAddress?.state}, {order.shippingAddress?.country} -{" "}
                  {order.shippingAddress?.postalCode}
                  <div className="small">Phone: {order.shippingAddress?.phone}</div>
                </div>

                <hr />
                <div className="fw-semibold mb-2">Items</div>
                <div className="d-grid gap-2">
                  {order.products?.map((x) => (
                    <div
                      key={String(x.product)}
                      className="d-flex justify-content-between"
                    >
                      <div className="text-truncate pe-3">
                        {x.title}{" "}
                        <span className="text-body-secondary">×{x.quantity}</span>
                      </div>
                      <div className="fw-semibold">
                        ${(Number(x.price) * Number(x.quantity)).toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="col-12 col-lg-5">
            <div className="card border-0 shadow-sm rounded-4">
              <div className="card-body">
                <h2 className="h6 fw-bold mb-2">Total</h2>
                <div className="d-flex justify-content-between">
                  <div className="text-body-secondary">Order total</div>
                  <div className="fw-bold">${total.toFixed(2)}</div>
                </div>
                <div className="text-body-secondary small mt-2">
                  Stored in MongoDB via <code>/api/orders</code>.
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-body-secondary">Order not found.</div>
      )}
    </div>
  );
}

