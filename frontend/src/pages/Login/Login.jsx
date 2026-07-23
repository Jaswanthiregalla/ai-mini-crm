import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import "./Login.css";

const DEMO_EMAIL = "admin@crm.com";
const DEMO_PASSWORD = "admin123";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const redirectPath = location.state?.from?.pathname || "/customers";

  useEffect(() => {
    const isAuthenticated = localStorage.getItem("isAuthenticated") === "true";

    if (isAuthenticated) {
      navigate("/customers", { replace: true });
    }
  }, [navigate]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previousFormData) => ({
      ...previousFormData,
      [name]: value,
    }));

    if (error) {
      setError("");
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const normalizedEmail = formData.email.trim().toLowerCase();

    if (!normalizedEmail || !formData.password) {
      setError("Please enter both email and password.");
      return;
    }

    setSubmitting(true);
    setError("");

    if (normalizedEmail === DEMO_EMAIL && formData.password === DEMO_PASSWORD) {
      localStorage.setItem("isAuthenticated", "true");
      localStorage.setItem(
        "crmUser",
        JSON.stringify({
          name: "CRM Admin",
          email: DEMO_EMAIL,
        }),
      );

      navigate(redirectPath, { replace: true });
      return;
    }

    setError("Incorrect email or password.");
    setSubmitting(false);
  };

  const fillDemoCredentials = () => {
    setFormData({
      email: DEMO_EMAIL,
      password: DEMO_PASSWORD,
    });

    setError("");
  };

  return (
    <main className="login-page">
      <section className="login-brand-panel">
        <div className="login-brand-content">
          <div className="login-logo">CRM</div>

          <h1>AI-Powered Mini CRM</h1>

          <p>
            Manage customers, track conversations and generate AI-powered sales
            insights from one place.
          </p>

          <div className="login-feature-list">
            <div className="login-feature-item">
              <span>✓</span>
              <p>Manage customer relationships</p>
            </div>

            <div className="login-feature-item">
              <span>✓</span>
              <p>Track notes and customer activity</p>
            </div>

            <div className="login-feature-item">
              <span>✓</span>
              <p>Generate AI-assisted follow-ups</p>
            </div>
          </div>
        </div>
      </section>

      <section className="login-form-panel">
        <div className="login-card">
          <div className="login-card-header">
            <h2>Welcome back</h2>
            <p>Sign in to access your CRM dashboard.</p>
          </div>

          <form className="login-form" onSubmit={handleSubmit}>
            <div className="login-field">
              <label htmlFor="email">Email address</label>

              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                autoComplete="email"
              />
            </div>

            <div className="login-field">
              <label htmlFor="password">Password</label>

              <div className="login-password-wrapper">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                />

                <button
                  type="button"
                  className="login-password-toggle"
                  onClick={() =>
                    setShowPassword((currentValue) => !currentValue)
                  }
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {error && <div className="login-error-message">{error}</div>}

            <button
              type="submit"
              className="login-submit-button"
              disabled={submitting}
            >
              {submitting ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <div className="login-demo-box">
            <div>
              <strong>Demo credentials</strong>
              <p>Email: {DEMO_EMAIL}</p>
              <p>Password: {DEMO_PASSWORD}</p>
            </div>

            <button type="button" onClick={fillDemoCredentials}>
              Use credentials
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Login;
