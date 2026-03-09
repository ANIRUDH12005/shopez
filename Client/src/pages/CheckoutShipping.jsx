import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const SHIPPING_KEY = "shopez_checkout_shipping";
const CART_KEY = "shopez_cart";

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function CheckoutShipping() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const cart = readJson(CART_KEY, []);

  const [form, setForm] = useState(() =>
    readJson(SHIPPING_KEY, {
      address: "",
      city: "",
      state: "",
      country: "",
      postalCode: "",
      phone: ""
    })
  );

  useEffect(() => {
    if (!isAuthenticated) navigate("/login", { replace: true });
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (!Array.isArray(cart) || cart.length === 0) {
      navigate("/products", { replace: true });
    }
  }, [cart, navigate]);

  const onChange = (k, v) => setForm((s) => ({ ...s, [k]: v }));

  const onSubmit = (e) => {
    e.preventDefault();
    localStorage.setItem(SHIPPING_KEY, JSON.stringify(form));
    navigate("/checkout/payment");
  };

  return (
    <div className="container py-4">
      <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
        <Link className="btn btn-light border" to="/products">
          Back to products
        </Link>
        <div className="text-body-secondary small">Checkout → Shipping</div>
      </div>

      <div className="row g-3">
        <div className="col-12 col-lg-7">
          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-body">
              <h1 className="h4 fw-bold mb-3">Shipping address</h1>

              <form className="row g-3" onSubmit={onSubmit}>
                <div className="col-12">
                  <label className="form-label">Address</label>
                  <input
                    className="form-control"
                    value={form.address}
                    onChange={(e) => onChange("address", e.target.value)}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">City</label>
                  <input
                    className="form-control"
                    value={form.city}
                    onChange={(e) => onChange("city", e.target.value)}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">State</label>
                  <input
                    className="form-control"
                    value={form.state}
                    onChange={(e) => onChange("state", e.target.value)}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Country</label>
                  <input
                    className="form-control"
                    value={form.country}
                    onChange={(e) => onChange("country", e.target.value)}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Postal code</label>
                  <input
                    className="form-control"
                    value={form.postalCode}
                    onChange={(e) => onChange("postalCode", e.target.value)}
                    required
                  />
                </div>
                <div className="col-12">
                  <label className="form-label">Phone</label>
                  <input
                    className="form-control"
                    value={form.phone}
                    onChange={(e) => onChange("phone", e.target.value)}
                    required
                  />
                </div>
                <div className="col-12 d-flex gap-2 flex-wrap mt-2">
                  <button className="btn btn-dark" type="submit">
                    Continue to payment
                  </button>
                  <Link className="btn btn-light border" to="/products">
                    Continue shopping
                  </Link>
                </div>
              </form>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-5">
          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-body">
              <h2 className="h6 fw-bold mb-2">Order summary</h2>
              <div className="text-body-secondary small mb-3">
                {cart.length} item(s)
              </div>
              <div className="d-grid gap-2">
                {cart.slice(0, 5).map((x) => (
                  <div key={x.productId} className="d-flex justify-content-between">
                    <div className="text-truncate pe-3">
                      {x.title} <span className="text-body-secondary">×{x.quantity}</span>
                    </div>
                    <div className="fw-semibold">
                      ${(Number(x.price) * Number(x.quantity)).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
              <hr />
              <div className="d-flex justify-content-between">
                <div className="text-body-secondary">Total</div>
                <div className="fw-bold">
                  $
                  {cart
                    .reduce(
                      (sum, x) => sum + Number(x.price) * Number(x.quantity),
                      0
                    )
                    .toFixed(2)}
                </div>
              </div>
              <div className="text-body-secondary small mt-2">
                Shipping/payment are placeholders for now.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

