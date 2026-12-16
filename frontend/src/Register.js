
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Student");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  async function handleRegister(e) {
    e.preventDefault();
    setError("");

    const selectedRole = role.trim();
    const normalizedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedName) {
      setError("Please enter your full name.");
      return;
    }

    if (!normalizedEmail) {
      setError("Please enter your email address.");
      return;
    }

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (!["Student", "Recruiter"].includes(selectedRole)) {
      setError("Please select a valid account type.");
      return;
    }

    setLoading(true);

    try {
      // Check the selected role in the browser console.
      console.log("Selected registration role:", selectedRole);

      const response = await fetch(
        "http://localhost:5000/api/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: normalizedName,
            email: normalizedEmail,
            password,
            role: selectedRole,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed.");
      }

      const savedRole = data.user?.role;

      if (
        savedRole &&
        !["Student", "Recruiter"].includes(savedRole)
      ) {
        throw new Error("Invalid role received from the server.");
      }

      // Keep the role returned by the backend for verification.
      navigate("/login", {
        state: {
          registered: true,
          role: savedRole || selectedRole,
        },
      });
    } catch (err) {
      setError(
        err.message ||
          "Could not connect to the server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-aside register-aside">
        <Link to="/" className="auth-logo">
          <span className="auth-logo-mark">CC</span>
          <span>CareerConnect</span>
        </Link>

        <div className="auth-aside-content">
          <span className="auth-tag">
            YOUR FUTURE STARTS HERE
          </span>

          <h1>
            Every great career starts with <span>one step.</span>
          </h1>

          <p>
            Create your account, explore new opportunities and
            take charge of your career journey.
          </p>

          <div className="auth-benefits">
            <p><span>✓</span> Discover jobs and internships</p>
            <p><span>✓</span> Keep track of applications</p>
            <p><span>✓</span> Connect your skills with opportunities</p>
          </div>
        </div>

        <div className="auth-aside-footer">
          YOUR AMBITION. YOUR NEXT CHAPTER.
        </div>

        <span className="auth-decoration">✳</span>
      </section>

      <section className="auth-main">
        <div className="auth-form-wrap">
          <span className="auth-tag">
            GET STARTED — IT'S FREE
          </span>

          <h2>Create your account</h2>

          <p className="auth-subtitle">
            Join CareerConnect and take your next step.
          </p>

          {error && (
            <div className="auth-error" role="alert">
              {error}
            </div>
          )}

          <form className="modern-form" onSubmit={handleRegister}>
            <label>
              Full name
              <input
                type="text"
                autoComplete="name"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </label>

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
                  autoComplete="new-password"
                  placeholder="At least 6 characters"
                  minLength={6}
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

              <small className="auth-hint">
                Use at least 6 characters.
              </small>
            </label>

            <label>
              I want to join as

              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                required
              >
                <option value="Student">Student / Job seeker</option>
                <option value="Recruiter">Recruiter</option>
              </select>
            </label>

            <button
              className="auth-submit"
              type="submit"
              disabled={loading}
            >
              {loading ? "Creating account..." : "Create account →"}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Log in</Link>
          </p>

          <Link to="/" className="auth-back">
            ← Back to home
          </Link>
        </div>
      </section>
    </main>
  );
}
