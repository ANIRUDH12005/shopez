import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { createOrder } from "../api/orders";

const CART_KEY = "shopez_cart";
const SHIPPING_KEY = "shopez_checkout_shipping";
const PAYMENT_KEY = "shopez_checkout_payment";

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function CheckoutConfirm() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const cart = readJson(CART_KEY, []);
  const shipping = readJson(SHIPPING_KEY, null);
  const paymentMethod = readJson(PAYMENT_KEY, null);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isAuthenticated) navigate("/login", { replace: true });
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (!Array.isArray(cart) || cart.length === 0) {
      navigate("/products", { replace: true });
      return;
    }
    if (!shipping) navigate("/checkout/shipping", { replace: true });
    if (!paymentMethod) navigate("/checkout/payment", { replace: true });
  }, [cart, shipping, paymentMethod, navigate]);

  const total = useMemo(
    () =>
      cart.reduce((sum, x) => sum + Number(x.price) * Number(x.quantity), 0),
    [cart]
  );

  const placeOrder = async () => {
    setError("");
    setBusy(true);
    try {
      const payload = {
        products: cart.map((x) => ({
          product: x.productId,
          quantity: x.quantity
        })),
        paymentMethod,
        shippingAddress: shipping
      };
      const order = await createOrder(payload);
      localStorage.removeItem(CART_KEY);
      navigate(`/orders/${order._id}`, { replace: true });
    } catch (err) {
      setError(err?.response?.data?.message || "Order failed. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container py-4">
      <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
        <Link className="btn btn-light border" to="/checkout/payment">
          Back
        </Link>
        <div className="text-body-secondary small">Checkout → Confirmation</div>
      </div>

      {error ? (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      ) : null}

      <div className="row g-3">
        <div className="col-12 col-lg-7">
          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-body">
              <h1 className="h4 fw-bold mb-3">Confirm your order</h1>

              <div className="mb-3">
                <div className="fw-semibold mb-1">Shipping</div>
                <div className="text-body-secondary">
                  {shipping?.address}, {shipping?.city}, {shipping?.state},{" "}
                  {shipping?.country} - {shipping?.postalCode}
                  <div className="small">Phone: {shipping?.phone}</div>
                </div>
              </div>

              <div className="mb-3">
                <div className="fw-semibold mb-1">Payment</div>
                <div className="text-body-secondary">{paymentMethod}</div>
              </div>

              <div className="mb-3">
                <div className="fw-semibold mb-2">Items</div>
                <div className="d-grid gap-2">
                  {cart.map((x) => (
                    <div
                      key={x.productId}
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

              <div className="d-flex gap-2 flex-wrap mt-3">
                <button className="btn btn-dark" onClick={placeOrder} disabled={busy}>
                  {busy ? "Placing..." : "Place order"}
                </button>
                <Link className="btn btn-light border" to="/products">
                  Continue shopping
                </Link>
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
                Backend will validate stock and store your order in MongoDB.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

