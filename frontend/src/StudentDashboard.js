
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import NotificationBell from "./NotificationBell";

const API = "http://localhost:5000/api";

export default function StudentDashboard() {
  const navigate = useNavigate();

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  let user = null;

  try {
    user = JSON.parse(localStorage.getItem("user"));
  } catch {
    user = null;
  }

  // LOAD APPLICATIONS
  useEffect(() => {
    let active = true;

    async function loadApplications() {
      if (!user?.email) {
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `${API}/applications?email=${encodeURIComponent(user.email)}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to load applications."
          );
        }

        if (active && Array.isArray(data)) {
          setApplications(data);
        }
      } catch (err) {
        if (active) {
          setError(
            err.message || "Could not connect to the server."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadApplications();

    return () => {
      active = false;
    };
  }, [user?.email]);

  // LOGOUT
  function logout() {
    localStorage.removeItem("user");
    navigate("/login");
  }

  // LOGIN REQUIRED
  if (!user) {
    return (
      <main className="dashboard-page">
        <section className="dashboard-empty">
          <div className="dashboard-empty-icon">♙</div>
          <h1>Welcome to CareerConnect</h1>
          <p>
            Log in to manage your profile and track your applications.
          </p>

          <Link to="/login" className="dashboard-primary-btn">
            Log in to continue →
          </Link>
        </section>
      </main>
    );
  }

  // REDIRECT RECRUITERS
  if (
    String(user.role || "").trim().toLowerCase() === "recruiter"
  ) {
    return (
      <main className="dashboard-page">
        <section className="dashboard-empty">
          <h1>Recruiter account detected</h1>
          <p>Opening your recruiter workspace.</p>

          <button
            type="button"
            className="dashboard-primary-btn"
            onClick={() =>
              navigate("/recruiter", { replace: true })
            }
          >
            Go to Recruiter Dashboard →
          </button>
        </section>
      </main>
    );
  }

  const firstName = user.name?.split(" ")[0] || "Student";

  // APPLICATION STATISTICS
  const shortlisted = applications.filter((application) =>
    ["Shortlisted", "Interview Scheduled"].includes(
      application.status
    )
  ).length;

  const pending = applications.filter((application) =>
    ["Applied", "Pending", "Under Review"].includes(
      application.status
    )
  ).length;

  const interviewScheduled = applications.filter(
    (application) =>
      application.status === "Interview Scheduled"
  ).length;

  const recentApplications = [...applications].slice(0, 4);

  return (
    <main className="dashboard-page">
      <div className="dashboard-container">

        {/* TOP BAR */}
        <header
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "16px",
            flexWrap: "wrap",
            padding: "16px 0",
          }}
        >
          <Link
            to="/"
            style={{
              fontSize: "24px",
              fontWeight: "bold",
              color: "inherit",
              textDecoration: "none",
            }}
          >
            CareerConnect
          </Link>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "18px",
            }}
          >
            <Link to="/jobs">Explore Jobs</Link>

            {/* NOTIFICATION BELL */}
            <NotificationBell />

            <button
              type="button"
              onClick={logout}
              className="dashboard-logout-btn"
            >
              Log out
            </button>
          </div>
        </header>

        {/* HERO */}
        <section className="dashboard-hero">
          <div className="dashboard-hero-content">
            <span className="dashboard-eyebrow">
              <span className="dashboard-live-dot" />
              STUDENT WORKSPACE
            </span>

            <h1>
              Welcome back, <span>{firstName}!</span>
            </h1>

            <p>
              Your next opportunity is out there. Keep building your
              future, one application at a time.
            </p>

            <div className="dashboard-hero-actions">
              <Link
                to="/jobs"
                className="dashboard-primary-btn"
              >
                Explore jobs <span>↗</span>
              </Link>

              <Link
                to="/internships"
                className="dashboard-outline-btn"
              >
                Find internships
              </Link>
            </div>
          </div>

          <div
            className="dashboard-hero-art"
            aria-hidden="true"
          >
            <div className="dashboard-art-circle">
              <div className="dashboard-art-document">
                <div className="dashboard-art-logo">CC</div>
                <div className="dashboard-art-line wide" />
                <div className="dashboard-art-line" />
                <div className="dashboard-art-line short" />
                <div className="dashboard-art-check">✓</div>
              </div>

              <div className="dashboard-art-star">✳</div>

              <div className="dashboard-art-badge">
                Your future starts here
              </div>
            </div>
          </div>
        </section>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="dashboard-error" role="alert">
            {error}
          </div>
        )}

        {/* APPLICATION OVERVIEW */}
        <section className="dashboard-section">
          <div className="dashboard-section-heading">
            <div>
              <span className="dashboard-eyebrow">
                YOUR PROGRESS
              </span>
              <h2>Application overview</h2>
            </div>

            <Link
              to="/applications"
              className="dashboard-view-link"
            >
              View all applications →
            </Link>
          </div>

          <div
            className="dashboard-stats"
            style={{
              gridTemplateColumns:
                "repeat(auto-fit, minmax(220px, 1fr))",
            }}
          >
            {/* TOTAL APPLICATIONS */}
            <article className="dashboard-stat-card">
              <div className="dashboard-stat-top">
                <span className="dashboard-stat-icon navy-icon">
                  ▤
                </span>
                <span className="dashboard-stat-caption">
                  ALL TIME
                </span>
              </div>

              <p>Total applications</p>
              <strong>
                {loading ? "—" : applications.length}
              </strong>
              <small>Your submitted applications</small>
            </article>

            {/* PENDING APPLICATIONS */}
            <article className="dashboard-stat-card">
              <div className="dashboard-stat-top">
                <span className="dashboard-stat-icon purple-icon">
                  ◷
                </span>
                <span className="dashboard-stat-caption">
                  IN PROGRESS
                </span>
              </div>

              <p>Pending applications</p>
              <strong>{loading ? "—" : pending}</strong>
              <small>Waiting for an update</small>
            </article>

            {/* SHORTLISTED */}
            <article className="dashboard-stat-card">
              <div className="dashboard-stat-top">
                <span className="dashboard-stat-icon green-icon">
                  ✓
                </span>
                <span className="dashboard-stat-caption">
                  GOOD NEWS
                </span>
              </div>

              <p>Shortlisted</p>
              <strong>{loading ? "—" : shortlisted}</strong>
              <small>
                Shortlisted or interview scheduled
              </small>
            </article>

            {/* INTERVIEW SCHEDULED */}
            <article className="dashboard-stat-card">
              <div className="dashboard-stat-top">
                <span className="dashboard-stat-icon purple-icon">
                  ◷
                </span>
                <span className="dashboard-stat-caption">
                  UPCOMING
                </span>
              </div>

              <p>Interview Scheduled</p>
              <strong>
                {loading ? "—" : interviewScheduled}
              </strong>
              <small>Interviews scheduled</small>
            </article>
          </div>
        </section>

        {/* QUICK ACTIONS AND RECENT APPLICATIONS */}
        <section className="dashboard-main-grid">

          {/* QUICK ACTIONS */}
          <div className="dashboard-panel">
            <div className="dashboard-panel-heading">
              <div>
                <span className="dashboard-eyebrow">
                  KEEP MOVING FORWARD
                </span>
                <h2>Quick actions</h2>
              </div>
            </div>

            <Link
              to="/jobs"
              className="dashboard-action-row"
            >
              <span className="dashboard-action-icon navy-icon">
                ⌕
              </span>

              <span className="dashboard-action-text">
                <strong>Explore jobs</strong>
                <small>
                  Find roles that match your skills.
                </small>
              </span>

              <span className="dashboard-action-arrow">→</span>
            </Link>

            <Link
              to="/internships"
              className="dashboard-action-row"
            >
              <span className="dashboard-action-icon purple-icon">
                ✳
              </span>

              <span className="dashboard-action-text">
                <strong>Explore internships</strong>
                <small>
                  Gain experience and learn new skills.
                </small>
              </span>

              <span className="dashboard-action-arrow">→</span>
            </Link>

            <Link
              to="/applications"
              className="dashboard-action-row"
            >
              <span className="dashboard-action-icon green-icon">
                ▤
              </span>

              <span className="dashboard-action-text">
                <strong>Track applications</strong>
                <small>
                  Check your application status.
                </small>
              </span>

              <span className="dashboard-action-arrow">→</span>
            </Link>
          </div>

          {/* RECENT APPLICATIONS */}
          <div className="dashboard-panel">
            <div className="dashboard-panel-heading">
              <div>
                <span className="dashboard-eyebrow">
                  LATEST UPDATES
                </span>
                <h2>Recent applications</h2>
              </div>
            </div>

            {loading ? (
              <div className="dashboard-message">
                Loading your applications...
              </div>
            ) : recentApplications.length === 0 ? (
              <div className="dashboard-no-applications">
                <div className="dashboard-empty-icon">▤</div>
                <h3>Your journey starts here</h3>

                <p>
                  You haven't applied for any opportunities yet.
                  Explore jobs and submit your first application.
                </p>

                <Link
                  to="/jobs"
                  className="dashboard-view-link"
                >
                  Browse jobs →
                </Link>
              </div>
            ) : (
              <div className="dashboard-recent-list">
                {recentApplications.map(
                  (application, index) => (
                    <article
                      className="dashboard-recent-item"
                      key={
                        application._id ||
                        `${application.jobTitle}-${index}`
                      }
                    >
                      <div className="dashboard-company-avatar">
                        {(application.company || "C")
                          .charAt(0)
                          .toUpperCase()}
                      </div>

                      <div className="dashboard-recent-info">
                        <strong>
                          {application.jobTitle ||
                            "Job application"}
                        </strong>

                        <small>
                          {application.company || "Company"}
                          {application.location
                            ? ` · ${application.location}`
                            : ""}
                        </small>
                      </div>

                      <span
                        className={`dashboard-status status-${String(
                          application.status || "Applied"
                        )
                          .toLowerCase()
                          .replace(/\s+/g, "-")}`}
                      >
                        {application.status || "Applied"}
                      </span>
                    </article>
                  )
                )}
              </div>
            )}

            <Link
              to="/applications"
              className="dashboard-bottom-link"
            >
              Manage all applications →
            </Link>
          </div>
        </section>

        {/* PROFILE */}
        <section className="dashboard-profile">
          <div className="dashboard-profile-left">
            <div className="dashboard-profile-avatar">
              {firstName.charAt(0).toUpperCase()}
            </div>

            <div>
              <span className="dashboard-eyebrow">
                SIGNED IN AS
              </span>
              <h3>{user.name || "Student"}</h3>
              <p>{user.email}</p>
            </div>
          </div>

          <span className="dashboard-role-badge">
            {user.role || "Student"}
          </span>

          <button
            type="button"
            onClick={logout}
            className="dashboard-logout-btn"
          >
            Log out ↗
          </button>
        </section>

        {/* FOOTER */}
        <footer className="dashboard-footer">
          <span>CareerConnect</span>
          <span>
            Build your future, one step at a time.
          </span>
        </footer>
      </div>
    </main>
  );
}
