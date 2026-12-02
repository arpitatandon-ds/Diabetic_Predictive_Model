
import { useState } from "react";
import API from "./api";

function Auth({ onLogin, theme, onToggleTheme }) {
  const [isSignup, setIsSignup] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isSignup) {
        await API.post("/auth/signup", {
          name,
          email,
          password,
        });
      }

      const formData = new URLSearchParams();
      formData.append("username", email);
      formData.append("password", password);

      const response = await API.post("/auth/login", formData, {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      });

      const { access_token, user } = response.data;

      sessionStorage.setItem("access_token", access_token);
      onLogin(user, access_token);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`auth-container ${theme}-theme`}>
      <button
        type="button"
        className="theme-toggle auth-theme-toggle"
        onClick={onToggleTheme}
      >
        {theme === "light" ? "🌙 Dark" : "☀️ Light"}
      </button>

      <div className="auth-layout">
        {/* LEFT BRAND PANEL */}
        <section className="auth-brand-panel">
          <div className="auth-brand-header">
            <div className="auth-logo">✚</div>
            <div>
              <h2>Diabetes<span>Care</span></h2>
              <small>SMART HEALTH PLATFORM</small>
            </div>
          </div>

          <div className="auth-hero">
            <span className="auth-eyebrow">
              AI-POWERED HEALTH ASSESSMENT
            </span>

            <h1>
              Understand Your Health.
              <br />
              <span>Take Control.</span>
            </h1>

            <p>
              Make informed health decisions with intelligent
              diabetes risk assessment and personalized health insights.
            </p>
          </div>

          <div className="auth-feature-list">
            <div className="auth-feature">
              <span>✦</span>
              <div>
                <strong>Smart Prediction</strong>
                <p>Machine learning-based risk assessment.</p>
              </div>
            </div>

            <div className="auth-feature">
              <span>⌁</span>
              <div>
                <strong>Health Insights</strong>
                <p>Explore important health indicators.</p>
              </div>
            </div>

            <div className="auth-feature">
              <span>◷</span>
              <div>
                <strong>Prediction History</strong>
                <p>Keep track of your previous assessments.</p>
              </div>
            </div>
          </div>

          <div className="auth-panel-footer">
            <span>© 2026 DiabetesCare</span>
            <span>YOUR HEALTH MATTERS</span>
          </div>

          <div className="auth-decoration auth-decoration-one"></div>
          <div className="auth-decoration auth-decoration-two"></div>
        </section>

        {/* RIGHT FORM PANEL */}
        <section className="auth-form-panel">
          <div className="auth-form-wrapper">
            <div className="auth-mobile-brand">
              <div className="auth-logo">✚</div>
              <h2>Diabetes<span>Care</span></h2>
            </div>

            <div className="auth-form-heading">
              <span className="auth-form-eyebrow">
                {isSignup ? "GET STARTED" : "WELCOME BACK"}
              </span>

              <h2>
                {isSignup ? "Create your account" : "Welcome Back"}
              </h2>

              <p>
                {isSignup
                  ? "Join DiabetesCare and start your health journey."
                  : "Sign in to continue to your health dashboard."}
              </p>
            </div>

            <form onSubmit={handleSubmit}>
              {isSignup && (
                <div className="auth-input-group">
                  <label>FULL NAME</label>
                  <input
                    type="text"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    minLength={2}
                  />
                </div>
              )}

              <div className="auth-input-group">
                <label>EMAIL ADDRESS</label>
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="auth-input-group">
                <label>PASSWORD</label>
                <input
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                />
              </div>

              {error && (
                <p className="auth-error">{error}</p>
              )}

              <button
                type="submit"
                className="auth-submit-button"
                disabled={loading}
              >
                {loading
                  ? "Please wait..."
                  : isSignup
                    ? "Create Account"
                    : "Sign In"}

                <span>→</span>
              </button>
            </form>

            <div className="auth-divider">
              <span>SECURE HEALTH ACCESS</span>
            </div>

            <p className="auth-switch">
              {isSignup
                ? "Already have an account?"
                : "Don't have an account?"}

              <button
                type="button"
                onClick={() => {
                  setIsSignup(!isSignup);
                  setError("");
                }}
              >
                {isSignup ? "Login" : "Create Account"}
              </button>
            </p>

            <p className="auth-security-note">
              🔒 Your health information is protected.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Auth;
