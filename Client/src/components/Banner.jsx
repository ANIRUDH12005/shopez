import { Link } from "react-router-dom";

export default function Banner({
  title,
  subtitle,
  primaryCta = { label: "Explore Market", to: "/market" },
  secondaryCta = { label: "View Portfolio", to: "/portfolio" }
}) {
  return (
    <section className="shopez-hero overflow-hidden rounded-4 p-4 p-md-5">
      <div className="row align-items-center g-4">
        <div className="col-lg-7">
          <p className="text-uppercase shopez-kicker mb-2">ShopEZ Trading</p>
          <h1 className="display-5 fw-bold mb-3">{title}</h1>
          <p className="lead text-body-secondary mb-4">{subtitle}</p>
          <div className="d-flex flex-wrap gap-2">
            <Link className="btn btn-dark btn-lg" to={primaryCta.to}>
              {primaryCta.label}
            </Link>
            <Link className="btn btn-outline-dark btn-lg" to={secondaryCta.to}>
              {secondaryCta.label}
            </Link>
          </div>
        </div>
        <div className="col-lg-5">
          <div className="shopez-hero-card rounded-4 p-4 shadow-sm">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <div className="fw-semibold">Today’s Picks</div>
              <span className="badge text-bg-warning">Hot</span>
            </div>
            <div className="d-grid gap-3">
              {[
                { label: "Trending Tech Basket", value: "+2.6%" },
                { label: "Steady Dividends Pack", value: "+1.1%" },
                { label: "Green Energy Set", value: "+3.4%" }
              ].map((x) => (
                <div
                  key={x.label}
                  className="d-flex align-items-center justify-content-between shopez-mini-row rounded-3 p-3"
                >
                  <div className="text-truncate pe-3">{x.label}</div>
                  <div className="fw-semibold text-success">{x.value}</div>
                </div>
              ))}
            </div>
            <div className="mt-3 small text-body-secondary">
              Placeholder visuals — add real images later.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

