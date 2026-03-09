import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, login } = useAuth();

  const from = useMemo(
    () => location.state?.from?.pathname || "/",
    [location.state]
  );

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isAuthenticated) navigate("/", { replace: true });
  }, [isAuthenticated, navigate]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login({ email, password, remember });
      navigate(from, { replace: true });
    } catch (err) {
      setError(err?.response?.data?.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-lg-10">
          <div className="row g-4 align-items-stretch">
            <div className="col-lg-6">
              <div className="h-100 rounded-4 p-4 p-md-5 shopez-auth-splash">
                <div className="text-uppercase shopez-kicker mb-2">
                  Welcome back
                </div>
                <h1 className="display-6 fw-bold mb-3">Sign in to ShopEZ</h1>
                <p className="text-body-secondary mb-4">
                  Trade stocks, track your portfolio, and review performance — all
                  in one marketplace-style experience.
                </p>
                <div className="d-flex gap-2 flex-wrap">
                  <Link className="btn btn-dark" to="/">
                    Home
                  </Link>
                  <Link className="btn btn-outline-dark" to="/signup">
                    Signup
                  </Link>
                </div>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="card border-0 shadow-sm rounded-4 h-100">
                <div className="card-body p-4 p-md-5">
                  <h2 className="h4 fw-bold mb-1">Login</h2>
                  <div className="text-body-secondary mb-4">
                    Use your email and password.
                  </div>

                  {error ? (
                    <div className="alert alert-danger" role="alert">
                      {error}
                    </div>
                  ) : null}

                  <form onSubmit={onSubmit} className="d-grid gap-3">
                    <div>
                      <label className="form-label">Email</label>
                      <input
                        className="form-control"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@company.com"
                        required
                      />
                    </div>

                    <div>
                      <label className="form-label">Password</label>
                      <input
                        className="form-control"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        required
                      />
                    </div>

                    <div className="d-flex align-items-center justify-content-between">
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          id="remember"
                          type="checkbox"
                          checked={remember}
                          onChange={(e) => setRemember(e.target.checked)}
                        />
                        <label className="form-check-label" htmlFor="remember">
                          Remember me
                        </label>
                      </div>
                      <span className="text-body-secondary small">
                        JWT stored in localStorage
                      </span>
                    </div>

                    <div className="d-flex gap-2 flex-wrap mt-2">
                      <button
                        className="btn btn-dark"
                        type="submit"
                        disabled={loading}
                      >
                        {loading ? "Logging in..." : "Login"}
                      </button>
                      <Link className="btn btn-outline-dark" to="/signup">
                        Signup
                      </Link>
                      <Link className="btn btn-light border" to="/">
                        Home
                      </Link>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

