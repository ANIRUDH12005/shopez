export default function Footer() {
  return (
    <footer className="border-top mt-5">
      <div className="container py-4 d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-2">
        <div>
          <div className="fw-semibold">ShopEZ</div>
          <div className="text-body-secondary small">
            Marketplace-style UI for a stock trading simulation.
          </div>
        </div>
        <div className="text-body-secondary small">
          © {new Date().getFullYear()} ShopEZ. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

