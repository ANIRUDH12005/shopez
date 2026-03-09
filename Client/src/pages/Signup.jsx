import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Signup() {
  const navigate = useNavigate();
  const { isAuthenticated, signup } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isAuthenticated) navigate("/", { replace: true });
  }, [isAuthenticated, navigate]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      await signup({ name, email, password });
      navigate("/", { replace: true });
    } catch (err) {
      setError(
        err?.response?.data?.message || "Signup failed. Please try again."
      );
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
                  Create account
                </div>
                <h1 className="display-6 fw-bold mb-3">Join ShopEZ</h1>
                <p className="text-body-secondary mb-4">
                  Get started in seconds. Your JWT will be stored in localStorage
                  and sent as <code>Authorization: Bearer TOKEN</code>.
                </p>
                <div className="d-flex gap-2 flex-wrap">
                  <Link className="btn btn-dark" to="/market">
                    Browse Market
                  </Link>
                  <Link className="btn btn-outline-dark" to="/login">
                    Login
                  </Link>
                </div>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="card border-0 shadow-sm rounded-4 h-100">
                <div className="card-body p-4 p-md-5">
                  <h2 className="h4 fw-bold mb-1">Signup</h2>
                  <div className="text-body-secondary mb-4">
                    Create your ShopEZ account.
                  </div>

                  {error ? (
                    <div className="alert alert-danger" role="alert">
                      {error}
                    </div>
                  ) : null}

                  <form onSubmit={onSubmit} className="d-grid gap-3">
                    <div>
                      <label className="form-label">Name</label>
                      <input
                        className="form-control"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                        required
                      />
                    </div>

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

                    <div className="row g-3">
                      <div className="col-md-6">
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
                      <div className="col-md-6">
                        <label className="form-label">Confirm password</label>
                        <input
                          className="form-control"
                          type="password"
                          value={confirm}
                          onChange={(e) => setConfirm(e.target.value)}
                          placeholder="••••••••"
                          required
                        />
                      </div>
                    </div>

                    <div className="d-flex gap-2 flex-wrap mt-2">
                      <button
                        className="btn btn-dark"
                        type="submit"
                        disabled={loading}
                      >
                        {loading ? "Creating..." : "Create account"}
                      </button>
                      <Link className="btn btn-outline-dark" to="/login">
                        Login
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

