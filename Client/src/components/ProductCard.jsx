import { Link } from "react-router-dom";

const BACKEND_ORIGIN = "http://localhost:5000";

function imageUrl(path) {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${BACKEND_ORIGIN}${path}`;
}

export default function ProductCard({ product }) {
  const price = Number(product.price);
  const discount = Number(product.discount);
  const discounted = Number.isFinite(price) && Number.isFinite(discount)
    ? Math.max(0, price - (price * discount) / 100)
    : price;

  return (
    <div className="card h-100 border-0 shadow-sm shopez-product">
      {product.image ? (
        <img
          className="shopez-product-img rounded-top-4"
          src={imageUrl(product.image)}
          alt={product.title}
          loading="lazy"
        />
      ) : (
        <div className="shopez-img-placeholder rounded-top-4" />
      )}
      <div className="card-body d-flex flex-column">
        <div className="d-flex align-items-start justify-content-between gap-2">
          <h6 className="card-title mb-1">{product.title}</h6>
          {discount > 0 ? (
            <span className="badge text-bg-danger flex-shrink-0">
              -{discount}%
            </span>
          ) : null}
        </div>
        <div className="small text-body-secondary mb-2">{product.category}</div>

        <div className="d-flex align-items-center gap-2 mb-3">
          <div className="shopez-rating">
            <span className="fw-semibold">{product.rating}</span>
            <span className="text-warning ms-1">★★★★★</span>
          </div>
          <span className="text-body-secondary small">(placeholder)</span>
        </div>

        <div className="mt-auto d-flex align-items-end justify-content-between">
          <div>
            <div className="fw-bold">${discounted.toFixed(2)}</div>
            {discount > 0 ? (
              <div className="small text-body-secondary text-decoration-line-through">
                ${price.toFixed(2)}
              </div>
            ) : null}
          </div>
          <Link
            className="btn btn-dark btn-sm"
            to={`/products/${product._id}`}
          >
            View
          </Link>
        </div>
      </div>
    </div>
  );
}

