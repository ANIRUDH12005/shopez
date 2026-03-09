import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();

  const onLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-white border-bottom sticky-top">
      <div className="container py-2">
        <Link className="navbar-brand fw-bold letter-tight" to="/">
          ShopEZ
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#shopezNav"
          aria-controls="shopezNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div className="collapse navbar-collapse" id="shopezNav">
          <div className="navbar-nav me-auto">
            <NavLink className="nav-link" to="/">
              Home
            </NavLink>
            <NavLink className="nav-link" to="/products">
              Products
            </NavLink>
            <NavLink className="nav-link" to="/market">
              Market
            </NavLink>
            <NavLink className="nav-link" to="/portfolio">
              Portfolio
            </NavLink>
            <NavLink className="nav-link" to="/history">
              Trade History
            </NavLink>
            {isAuthenticated ? (
              <NavLink className="nav-link" to="/orders">
                Orders
              </NavLink>
            ) : null}
          </div>

          <div className="d-flex align-items-center gap-2">
            <div className="d-none d-lg-flex align-items-center gap-2 pe-2 border-end">
              <span className="badge text-bg-light border">API</span>
              <span className="text-body-secondary small">
                localhost:5000
              </span>
            </div>

            {isAuthenticated ? (
              <>
                <span className="text-body-secondary small d-none d-md-inline">
                  {user?.name ? `Hi, ${user.name}` : "Signed in"}
                </span>
                <button className="btn btn-outline-dark btn-sm" onClick={onLogout}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link className="btn btn-outline-dark btn-sm" to="/login">
                  Login
                </Link>
                <Link className="btn btn-dark btn-sm" to="/signup">
                  Signup
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}