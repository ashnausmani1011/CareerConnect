
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("http://localhost:5000/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Invalid email or password.");
      }

      const user = data.user || data;

      if (!user || !user.role) {
        throw new Error(
          "User role was not returned by the server. Please check the login API."
        );
      }

      const role = String(user.role).trim().toLowerCase();

      if (role !== "student" && role !== "recruiter") {
        throw new Error("Invalid account role. Please contact support.");
      }

      // Save the logged-in user's information.
      localStorage.setItem("user", JSON.stringify(user));

      // Redirect according to the account role.
      if (role === "recruiter") {
        navigate("/recruiter", { replace: true });
      } else {
        navigate("/dashboard", { replace: true });
      }
    } catch (err) {
      setError(
        err.message || "Unable to connect to the server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-aside login-aside">
        <Link to="/" className="auth-logo">
          <span className="auth-logo-mark">CC</span>
          <span>CareerConnect</span>
        </Link>

        <div className="auth-aside-content">
          <span className="auth-tag">WELCOME BACK</span>

          <h1>
            Your next opportunity is <span>waiting.</span>
          </h1>

          <p>
            Sign in to explore opportunities, manage your applications,
            and keep moving toward your career goals.
          </p>

          <div className="auth-benefits">
            <p><span>✓</span> Explore jobs and internships</p>
            <p><span>✓</span> Track your application progress</p>
            <p><span>✓</span> Continue your career journey</p>
          </div>
        </div>

        <div className="auth-aside-footer">
          YOUR AMBITION. YOUR NEXT CHAPTER.
        </div>

        <span className="auth-decoration">✳</span>
      </section>

      <section className="auth-main">
        <div className="auth-form-wrap">
          <span className="auth-tag">YOUR JOURNEY CONTINUES</span>

          <h2>Welcome back!</h2>

          <p className="auth-subtitle">
            Enter your details to access your account.
          </p>

          {location.state?.registered && (
            <div className="auth-success" role="status">
              Account created successfully! Please log in.
            </div>
          )}

          {error && (
            <div className="auth-error" role="alert">
              {error}
            </div>
          )}

          <form className="modern-form" onSubmit={handleLogin}>
            <label>
              Email address
              <input
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>

            <label>
              Password

              <div className="auth-password">
                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowPassword((previous) => !previous)
                  }
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </label>

            <button
              className="auth-submit"
              type="submit"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign in →"}
            </button>
          </form>

          <p className="auth-switch">
            Don't have an account?{" "}
            <Link to="/register">Create account</Link>
          </p>

          <Link to="/" className="auth-back">
            ← Back to home
          </Link>
        </div>
      </section>
    </main>
  );
}
