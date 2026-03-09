import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const PAYMENT_KEY = "shopez_checkout_payment";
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

export default function CheckoutPayment() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const cart = readJson(CART_KEY, []);
  const shipping = readJson(SHIPPING_KEY, null);

  const [method, setMethod] = useState(() => readJson(PAYMENT_KEY, "Card"));

  useEffect(() => {
    if (!isAuthenticated) navigate("/login", { replace: true });
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (!Array.isArray(cart) || cart.length === 0) {
      navigate("/products", { replace: true });
      return;
    }
    if (!shipping) navigate("/checkout/shipping", { replace: true });
  }, [cart, shipping, navigate]);

  const onSubmit = (e) => {
    e.preventDefault();
    localStorage.setItem(PAYMENT_KEY, JSON.stringify(method));
    navigate("/checkout/confirm");
  };

  return (
    <div className="container py-4">
      <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
        <Link className="btn btn-light border" to="/checkout/shipping">
          Back
        </Link>
        <div className="text-body-secondary small">Checkout → Payment</div>
      </div>

      <div className="row g-3">
        <div className="col-12 col-lg-7">
          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-body">
              <h1 className="h4 fw-bold mb-3">Payment method</h1>
              <form onSubmit={onSubmit} className="d-grid gap-2">
                {["Card", "UPI", "Cash on Delivery"].map((m) => (
                  <label
                    key={m}
                    className={`border rounded-4 p-3 d-flex align-items-center justify-content-between ${
                      method === m ? "border-dark" : ""
                    }`}
                    style={{ cursor: "pointer" }}
                  >
                    <span className="fw-semibold">{m}</span>
                    <input
                      type="radio"
                      name="payment"
                      checked={method === m}
                      onChange={() => setMethod(m)}
                    />
                  </label>
                ))}

                <div className="d-flex gap-2 flex-wrap mt-3">
                  <button className="btn btn-dark" type="submit">
                    Continue to confirmation
                  </button>
                  <Link className="btn btn-light border" to="/products">
                    Back to shopping
                  </Link>
                </div>
              </form>
              <div className="text-body-secondary small mt-3">
                This is a placeholder payment selector (no gateway integration).
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-5">
          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-body">
              <h2 className="h6 fw-bold mb-2">Summary</h2>
              <div className="d-flex justify-content-between">
                <div className="text-body-secondary">Items</div>
                <div className="fw-semibold">{cart.length}</div>
              </div>
              <div className="d-flex justify-content-between mt-2">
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
              <hr />
              <div className="text-body-secondary small">
                Shipping: {shipping?.city ? `${shipping.city}, ${shipping.country}` : "—"}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

