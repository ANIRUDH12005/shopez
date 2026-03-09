import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { fetchProductById } from "../api/products";

const BACKEND_ORIGIN = "http://localhost:5000";
const CART_KEY = "shopez_cart";

function imageUrl(path) {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${BACKEND_ORIGIN}${path}`;
}

function readCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeCart(items) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
}

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let alive = true;
    const run = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await fetchProductById(id);
        if (alive) setProduct(data || null);
      } catch (err) {
        if (alive)
          setError(err?.response?.data?.message || "Failed to load product.");
      }
      if (alive) setLoading(false);
    };
    run();
    return () => {
      alive = false;
    };
  }, [id]);

  const pricing = useMemo(() => {
    const price = Number(product?.price || 0);
    const discount = Number(product?.discount || 0);
    const discounted = Math.max(0, price - (price * discount) / 100);
    return { price, discount, discounted };
  }, [product?.price, product?.discount]);

  const addToCart = () => {
    setMessage("");
    setError("");
    const q = Number(qty);
    if (!Number.isFinite(q) || q <= 0) {
      setError("Quantity must be a positive number.");
      return;
    }
    if (product?.stock !== undefined && q > Number(product.stock)) {
      setError("Not enough stock available.");
      return;
    }

    const cart = readCart();
    const existing = cart.find((x) => x.productId === product._id);
    if (existing) existing.quantity += q;
    else
      cart.push({
        productId: product._id,
        title: product.title,
        image: product.image,
        price: pricing.discounted,
        quantity: q
      });
    writeCart(cart);
    setMessage("Added to cart.");
  };

  const buyNow = () => {
    addToCart();
    navigate("/checkout/shipping");
  };

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
        <Link className="btn btn-light border" to="/products">
          Back to Products
        </Link>
        <Link className="btn btn-dark" to="/checkout/shipping">
          Checkout
        </Link>
      </div>

      {error ? (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      ) : null}

      {message ? (
        <div className="alert alert-success" role="alert">
          {message}
        </div>
      ) : null}

      {loading ? (
        <div className="shopez-skeleton rounded-4 p-4">Loading…</div>
      ) : product ? (
        <div className="row g-3">
          <div className="col-12 col-lg-6">
            <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
              {product.image ? (
                <img
                  src={imageUrl(product.image)}
                  alt={product.title}
                  style={{ width: "100%", height: 420, objectFit: "cover" }}
                />
              ) : (
                <div className="shopez-img-placeholder" style={{ height: 420 }} />
              )}
            </div>
          </div>
          <div className="col-12 col-lg-6">
            <div className="card border-0 shadow-sm rounded-4">
              <div className="card-body">
                <div className="text-body-secondary small mb-1">
                  {product.category}
                </div>
                <h1 className="h3 fw-bold mb-2">{product.title}</h1>
                <div className="text-body-secondary mb-3">
                  {product.description}
                </div>

                <div className="d-flex align-items-end justify-content-between flex-wrap gap-2 mb-3">
                  <div>
                    <div className="fw-bold fs-3">
                      ${pricing.discounted.toFixed(2)}
                    </div>
                    {pricing.discount > 0 ? (
                      <div className="text-body-secondary">
                        <span className="text-decoration-line-through me-2">
                          ${pricing.price.toFixed(2)}
                        </span>
                        <span className="badge text-bg-danger">
                          -{pricing.discount}%
                        </span>
                      </div>
                    ) : null}
                  </div>
                  <div className="text-end">
                    <div className="text-body-secondary small">Rating</div>
                    <div className="fw-semibold">
                      {Number(product.rating || 0).toFixed(1)}{" "}
                      <span className="text-warning">★★★★★</span>
                    </div>
                  </div>
                </div>

                <div className="d-flex align-items-end justify-content-between gap-2 flex-wrap">
                  <div style={{ minWidth: 160 }}>
                    <label className="form-label">Quantity</label>
                    <input
                      className="form-control"
                      type="number"
                      min={1}
                      value={qty}
                      onChange={(e) => setQty(e.target.value)}
                    />
                    <div className="text-body-secondary small mt-1">
                      Stock: {product.stock ?? "—"}
                    </div>
                  </div>

                  <div className="d-flex gap-2 flex-wrap">
                    <button className="btn btn-outline-dark" onClick={addToCart}>
                      Add to cart
                    </button>
                    <button className="btn btn-dark" onClick={buyNow}>
                      Buy product
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-body-secondary">Product not found.</div>
      )}
    </div>
  );
}

