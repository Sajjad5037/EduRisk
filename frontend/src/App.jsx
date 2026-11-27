
import { useState } from "react";
import "./App.css";
import { loginAdmin } from "./services/api";
import AdminDashboard from "./components/AdminDashboard";

function App() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [admin, setAdmin] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await loginAdmin(email, password);

      // Keep the token in memory for now.
      setAdmin({
        name: data.admin_name,
        email: data.admin_email,
        role: data.role,
      });

      // We'll implement secure token/session handling next.
      console.log("Authentication successful");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (admin) {
    return (
      <AdminDashboard
        admin={admin}
        onLogout={() => {
          setAdmin(null);
          setPassword("");
        }}
      />
    );
  }

  return (
    <div className="login-page">
      <div className="login-background">
        <div className="background-circle circle-one"></div>
        <div className="background-circle circle-two"></div>
      </div>

      <div className="login-container">
        <div className="login-brand">
          <div className="brand-logo">
            <span>E</span>
          </div>
          <div>
            <h1>EduRisk<span> AI</span></h1>
            <p>ACADEMIC INTELLIGENCE PLATFORM</p>
          </div>
        </div>

        <div className="login-card">
          <div className="login-heading">
            <div className="welcome-icon">
              <svg viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 15V17M6 10V7a6 6 0 0 1 12 0v3M5 10h14v11H5V10Z"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <h2>Welcome back</h2>
            <p>
              Sign in to access your academic intelligence dashboard.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="email">Email address</label>
              <div className="input-wrapper">
                <svg viewBox="0 0 24 24" fill="none">
                  <rect
                    x="3"
                    y="5"
                    width="18"
                    height="14"
                    rx="2"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  />
                  <path
                    d="m4 7 8 6 8-6"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <input
                  id="email"
                  type="email"
                  placeholder="admin@school.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <div className="password-label">
                <label htmlFor="password">Password</label>
                <a href="#forgot-password">Forgot password?</a>
              </div>

              <div className="input-wrapper">
                <svg viewBox="0 0 24 24" fill="none">
                  <rect
                    x="5"
                    y="10"
                    width="14"
                    height="11"
                    rx="2"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  />
                  <path
                    d="M8 10V7a4 4 0 0 1 8 0v3"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                </svg>

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className="remember-row">
              <label className="remember-label">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>Remember me</span>
              </label>
            </div>

            {error && (
              <div className="login-error" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="login-button"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign in"}
              {!loading && <span>→</span>}
            </button>
          </form>

          <div className="login-divider">
            <span>SECURE ADMIN ACCESS</span>
          </div>

          <div className="security-note">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
              <path
                d="m9 12 2 2 4-4"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Your academic data is protected.
          </div>
        </div>

        <footer className="login-footer">
          <p>© 2026 EduRisk AI. All rights reserved.</p>
          <span>Student Academic Risk & Early Intervention</span>
        </footer>
      </div>
    </div>
  );
}

export default App;
