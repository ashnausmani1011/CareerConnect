
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const API = "http://localhost:5000/api";

export default function Applications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  let user = null;

  try {
    user = JSON.parse(localStorage.getItem("user"));
  } catch {
    user = null;
  }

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
          throw new Error(data.message || "Unable to load applications.");
        }

        if (active) {
          setApplications(Array.isArray(data) ? data : []);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Could not connect to the server.");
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

  const filteredApplications = applications.filter((application) =>
    `${application.jobTitle || ""} ${application.company || ""} ${
      application.location || ""
    } ${application.status || ""}`
      .toLowerCase()
      .includes(search.toLowerCase().trim())
  );

  function getStatusClass(status) {
    const normalized = String(status || "Applied")
      .toLowerCase()
      .replace(/\s+/g, "-");

    if (normalized === "shortlisted" || normalized === "accepted") {
      return "cc-status cc-status-success";
    }

    if (normalized === "rejected") {
      return "cc-status cc-status-rejected";
    }

    if (
      normalized === "under-review" ||
      normalized === "pending" ||
      normalized === "interview-scheduled"
    ) {
      return "cc-status cc-status-pending";
    }

    return "cc-status";
  }

  if (!user) {
    return (
      <main className="cc-page">
        <section className="cc-empty">
          <h2>Please log in</h2>
          <p>Log in to see your submitted applications.</p>
          <Link to="/login" className="cc-btn cc-btn-primary">
            Go to login
          </Link>
        </section>
      </main>
    );
  }

  if (String(user.role || "").trim().toLowerCase() === "recruiter") {
    return (
      <main className="cc-page">
        <section className="cc-empty">
          <h2>Recruiter account detected</h2>
          <p>Application tracking for students is available in the student account.</p>
          <Link to="/recruiter" className="cc-btn cc-btn-primary">
            Go to Recruiter Dashboard →
          </Link>
        </section>
      </main>
    );
  }

  const shortlistedCount = applications.filter(
    (item) => item.status === "Shortlisted"
  ).length;

  const interviewCount = applications.filter(
    (item) => item.status === "Interview Scheduled"
  ).length;

  return (
    <main className="cc-page">
      <div className="cc-container">
        <header className="cc-topbar">
          <Link to="/" className="cc-brand">
            Career<span>Connect</span>
          </Link>

          <nav className="cc-nav">
            <Link to="/dashboard">Dashboard</Link>
            <Link to="/jobs">Jobs</Link>
            <Link to="/internships">Internships</Link>
          </nav>
        </header>

        <section className="cc-hero cc-listing-hero">
          <div>
            <span className="cc-kicker">YOUR CAREER JOURNEY</span>
            <h1>Keep track of your applications.</h1>
            <p>
              Review the opportunities you've applied for and check the
              latest status available in the system.
            </p>
          </div>

          <div className="cc-hero-symbol" aria-hidden="true">
            ▤
          </div>
        </section>

        <section className="cc-stat-grid">
          <article className="cc-stat">
            <span>Total applications</span>
            <strong>{loading ? "—" : applications.length}</strong>
            <small>Applications submitted using your account</small>
          </article>

          <article className="cc-stat">
            <span>Shortlisted</span>
            <strong>{loading ? "—" : shortlistedCount}</strong>
            <small>Applications marked as shortlisted</small>
          </article>

          <article className="cc-stat">
            <span>Interviews</span>
            <strong>{loading ? "—" : interviewCount}</strong>
            <small>Interviews scheduled by recruiters</small>
          </article>
        </section>

        <section className="cc-card cc-applications-card">
          <div className="cc-results-heading">
            <div>
              <span className="cc-kicker">APPLICATION HISTORY</span>
              <h2>My applications</h2>
            </div>

            <span className="cc-result-count">
              {filteredApplications.length} results
            </span>
          </div>

          <label className="cc-search-field cc-application-search">
            <span>⌕</span>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by job, company or status..."
            />
          </label>

          {error && (
            <div className="cc-error" role="alert">
              {error}
            </div>
          )}

          {loading ? (
            <p className="cc-muted">Loading your applications...</p>
          ) : filteredApplications.length === 0 ? (
            <div className="cc-empty-inline">
              <div className="cc-empty-icon">▤</div>
              <h3>No applications found</h3>

              <p>
                {applications.length === 0
                  ? "You haven't applied for any opportunities yet."
                  : "Try a different search term."}
              </p>

              {applications.length === 0 && (
                <div className="cc-empty-actions">
                  <Link to="/jobs" className="cc-btn cc-btn-primary">
                    Explore jobs
                  </Link>

                  <Link to="/internships" className="cc-btn cc-btn-secondary">
                    Explore internships
                  </Link>
                </div>
              )}
            </div>
          ) : (
            <div className="cc-application-list">
              {filteredApplications.map((application, index) => (
                <article
                  className="cc-application-row"
                  key={application._id || index}
                >
                  <div className="cc-job-avatar cc-large-avatar">
                    {(application.company || "C").charAt(0).toUpperCase()}
                  </div>

                  <div className="cc-application-info">
                    <h3>{application.jobTitle || "Job application"}</h3>

                    <p>{application.company || "Company not specified"}</p>

                    <small>
                      {application.location || "Location not specified"}
                    </small>

                    {application.resume && (
                      <small className="cc-resume-name">
                        Resume: {application.resume}
                      </small>
                    )}

                    {application.status === "Interview Scheduled" && (
                      <div
                        style={{
                          marginTop: "12px",
                          padding: "12px",
                          borderRadius: "8px",
                          background: "#f0f7ff",
                          color: "#1e3a5f",
                        }}
                      >
                        <strong>Interview details</strong>

                        {application.interviewDate && (
                          <p>
                            Date:{" "}
                            {new Date(
                              application.interviewDate
                            ).toLocaleDateString()}
                          </p>
                        )}

                        {application.interviewTime && (
                          <p>Time: {application.interviewTime}</p>
                        )}

                        {application.interviewMode && (
                          <p>Mode: {application.interviewMode}</p>
                        )}

                        {application.interviewNotes && (
                          <p>Notes: {application.interviewNotes}</p>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="cc-application-status">
                    <span className={getStatusClass(application.status)}>
                      {application.status || "Applied"}
                    </span>

                    <small>
                      {application.createdAt
                        ? new Date(
                            application.createdAt
                          ).toLocaleDateString()
                        : "Date unavailable"}
                    </small>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <footer className="cc-footer">
          <strong>CareerConnect</strong>
          <span>Keep learning. Keep applying. Keep growing.</span>
        </footer>
      </div>
    </main>
  );
}
