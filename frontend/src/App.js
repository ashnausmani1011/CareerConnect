
import "./App.css";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useLocation,
} from "react-router-dom";

import Jobs from "./Jobs";
import Internships from "./Internships";
import Login from "./Login";
import Register from "./Register";
import StudentDashboard from "./StudentDashboard";
import Applications from "./Applications";
import RecruiterDashboard from "./RecruiterDashboard";

function Navbar() {
  const location = useLocation();

  let user = null;
  try {
    user = JSON.parse(localStorage.getItem("user"));
  } catch {
    user = null;
  }

  const active = (path) =>
    location.pathname === path ? "nav-link active" : "nav-link";

  function logout() {
    localStorage.removeItem("user");
    window.location.href = "/login";
  }

  return (
    <header className="site-header">
      <nav className="site-nav">
        <Link className="brand" to="/">
          <span className="brand-mark">CC</span>
          <span>
            Career<span className="brand-accent">Connect</span>
            <small>YOUR NEXT STEP STARTS HERE</small>
          </span>
        </Link>

        <div className="nav-links">
          <Link className={active("/")} to="/">Home</Link>
          <Link className={active("/jobs")} to="/jobs">Find Jobs</Link>
          <Link
            className={active("/internships")}
            to="/internships"
          >
            Internships
          </Link>

          {user ? (
            <>
              <Link
                className={active(
                  user.role === "Recruiter" ? "/recruiter" : "/dashboard"
                )}
                to={
                  user.role === "Recruiter" ? "/recruiter" : "/dashboard"
                }
              >
                Dashboard
              </Link>
              <button className="nav-cta" onClick={logout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <Link className={active("/login")} to="/login">
                Log in
              </Link>
              <Link className="nav-cta" to="/register">
                Get started ↗
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}

function Home() {
  return (
    <main className="home-page">
      <section className="hero-section">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            YOUR CAREER JOURNEY, SIMPLIFIED
          </div>

          <h1>
            Find work that
            <br />
            moves you <span>forward.</span>
          </h1>

          <p className="hero-description">
            Discover opportunities, build experience, and take
            the next confident step in your career — all in one place.
          </p>

          <div className="hero-actions">
            <Link className="button button-primary" to="/jobs">
              Explore opportunities ↗
            </Link>
            <Link className="button button-secondary" to="/internships">
              Browse internships
            </Link>
          </div>

          <div className="hero-proof">
            <div className="avatar-stack">
              <span>A</span>
              <span>R</span>
              <span>S</span>
              <span>+</span>
            </div>
            <div>
              <strong>Built for your next chapter</strong>
              <small>Students · Graduates · Recruiters</small>
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <div className="visual-orbit orbit-one" />
          <div className="visual-orbit orbit-two" />

          <div className="visual-card main-visual-card">
            <div className="visual-card-top">
              <span className="mini-icon">✦</span>
              <span className="live-pill">
                <i /> OPPORTUNITIES AWAIT
              </span>
            </div>

            <p className="visual-kicker">YOUR NEXT OPPORTUNITY</p>
            <h3>
              Make your potential
              <br />
              your profession.
            </h3>

            <div className="visual-progress">
              <span /><span /><span /><span /><span /><span /><span />
            </div>

            <div className="visual-card-bottom">
              <span>Explore roles that fit you</span>
              <span className="round-arrow">↗</span>
            </div>
          </div>

          <div className="floating-card floating-top">
            <span className="floating-icon purple">✧</span>
            <div>
              <strong>New possibilities</strong>
              <small>Start exploring today</small>
            </div>
          </div>

          <div className="floating-card floating-bottom">
            <span className="floating-icon green">✓</span>
            <div>
              <strong>Your journey, your pace</strong>
              <small>Track your applications</small>
            </div>
          </div>

          <div className="hero-sparkle sparkle-one">✳</div>
          <div className="hero-sparkle sparkle-two">✦</div>
        </div>
      </section>

      <section className="trust-strip">
        <div>
          <strong>One platform</strong>
          <span>for your career search</span>
        </div>
        <div className="trust-divider" />
        <div>
          <strong>Real opportunities</strong>
          <span>jobs and internships</span>
        </div>
        <div className="trust-divider" />
        <div>
          <strong>Stay organised</strong>
          <span>follow your applications</span>
        </div>
      </section>

      <section className="section-block opportunities-section">
        <div className="section-heading">
          <div>
            <div className="eyebrow">FIND YOUR FIT</div>
            <h2>
              Where will you go <span>next?</span>
            </h2>
          </div>
          <p>
            Whether you're starting out or ready for a change,
            your next opportunity could be closer than you think.
          </p>
        </div>

        <div className="opportunity-grid">
          <article className="opportunity-card jobs-opportunity">
            <div className="opportunity-icon">↗</div>
            <div className="card-label">CAREER OPPORTUNITIES</div>
            <h3>Find your next job</h3>
            <p>
              Explore roles, discover opportunities, and find
              a place where your skills can shine.
            </p>
            <Link to="/jobs" className="text-link">
              Explore jobs →
            </Link>
            <div className="card-decoration decoration-jobs">✳</div>
          </article>

          <article className="opportunity-card internship-opportunity">
            <div className="opportunity-icon">✦</div>
            <div className="card-label">LEARN BY DOING</div>
            <h3>Start with an internship</h3>
            <p>
              Build real-world experience, grow your confidence,
              and turn learning into action.
            </p>
            <Link to="/internships" className="text-link">
              Find internships →
            </Link>
            <div className="card-decoration decoration-intern">✧</div>
          </article>

          <article className="opportunity-card recruiter-opportunity">
            <div className="opportunity-icon">◎</div>
            <div className="card-label">FOR EMPLOYERS</div>
            <h3>Meet future talent</h3>
            <p>
              Share an opening and connect with motivated
              students and professionals.
            </p>
            <Link to="/register" className="text-link">
              Join as a recruiter →
            </Link>
            <div className="card-decoration decoration-recruiter">◌</div>
          </article>
        </div>
      </section>

      <section className="how-section">
        <div className="how-intro">
          <div className="eyebrow">A CLEARER WAY FORWARD</div>
          <h2>
            Your next step,
            <br />
            <span>made simpler.</span>
          </h2>
          <p>
            Spend less time figuring out where to start and
            more time moving toward what matters.
          </p>
          <Link className="button button-primary" to="/register">
            Create your free account ↗
          </Link>
        </div>

        <div className="steps-list">
          <div className="step-row">
            <div className="step-number">01</div>
            <div>
              <h3>Create your profile</h3>
              <p>Register as a student or recruiter and get started.</p>
            </div>
            <span className="step-symbol">◈</span>
          </div>

          <div className="step-row">
            <div className="step-number">02</div>
            <div>
              <h3>Discover opportunities</h3>
              <p>Browse jobs and internships for your next career move.</p>
            </div>
            <span className="step-symbol">⌕</span>
          </div>

          <div className="step-row">
            <div className="step-number">03</div>
            <div>
              <h3>Apply and stay updated</h3>
              <p>Submit applications and track your progress.</p>
            </div>
            <span className="step-symbol">↗</span>
          </div>
        </div>
      </section>

      <section className="bottom-cta">
        <div>
          <div className="eyebrow light-eyebrow">
            THE NEXT CHAPTER STARTS NOW
          </div>
          <h2>Your future won't find itself.</h2>
          <p>Take the first step toward something great.</p>
        </div>
        <Link to="/jobs" className="button button-light">
          Explore opportunities ↗
        </Link>
        <div className="cta-shape">✳</div>
      </section>

      <footer className="site-footer">
        <Link className="footer-brand" to="/">
          <span className="brand-mark">CC</span>
          CareerConnect
        </Link>
        <span>Connecting ambition with opportunity.</span>
        <span>© {new Date().getFullYear()} CareerConnect</span>
      </footer>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/jobs" element={<Jobs />} />
        <Route path="/internships" element={<Internships />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<StudentDashboard />} />
        <Route path="/applications" element={<Applications />} />
        <Route path="/recruiter" element={<RecruiterDashboard />} />
      </Routes>
    </BrowserRouter>
  );
}
