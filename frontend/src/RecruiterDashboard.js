
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import NotificationBell from "./NotificationBell";

const API = "http://localhost:5000/api";
const SERVER = "http://localhost:5000";

export default function RecruiterDashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(undefined);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [appLoading, setAppLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [interviewForms, setInterviewForms] = useState({});

  const [form, setForm] = useState({
    title: "",
    company: "",
    location: "",
    type: "Full-time",
    description: "",
  });

  // LOAD LOGGED-IN USER

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem("user");
      setUser(savedUser ? JSON.parse(savedUser) : null);
    } catch {
      setUser(null);
    }
  }, []);

  // READ SERVER RESPONSE

  async function readResponse(response) {
    const text = await response.text();

    try {
      return text ? JSON.parse(text) : {};
    } catch {
      return {
        message: text || "Unexpected server response.",
      };
    }
  }

  // LOAD JOBS

  async function loadJobs() {
    setLoading(true);

    try {
      const response = await fetch(`${API}/jobs`);
      const data = await readResponse(response);

      if (!response.ok) {
        throw new Error(data.message || "Unable to load jobs.");
      }

      setJobs(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Unable to connect to the backend.");
    } finally {
      setLoading(false);
    }
  }

  // LOAD APPLICATIONS

  async function loadApplications() {
    setAppLoading(true);

    try {
      const response = await fetch(`${API}/recruiter/applications`);
      const data = await readResponse(response);

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to load applications."
        );
      }

      setApplications(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Unable to load applications.");
    } finally {
      setAppLoading(false);
    }
  }

  // LOAD INITIAL DATA

  useEffect(() => {
    loadJobs();
    loadApplications();
  }, []);

  // JOB FORM INPUTS

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // INTERVIEW FORM INPUTS

  function handleInterviewChange(applicationId, field, value) {
    setInterviewForms((previous) => ({
      ...previous,
      [applicationId]: {
        ...previous[applicationId],
        [field]: value,
      },
    }));
  }

  // POST A NEW JOB

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setMessage("");

    if (!user?.email) {
      setError("Please log in again.");
      return;
    }

    try {
      const response = await fetch(`${API}/jobs`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          postedBy: user.email.trim().toLowerCase(),
        }),
      });

      const data = await readResponse(response);

      if (!response.ok) {
        throw new Error(data.message || "Unable to post job.");
      }

      setMessage("Job posted successfully!");

      setForm({
        title: "",
        company: "",
        location: "",
        type: "Full-time",
        description: "",
      });

      await loadJobs();
    } catch (err) {
      setError(err.message || "Unable to post job.");
    }
  }

  // UPDATE APPLICATION STATUS

  async function updateStatus(applicationId, status, details = {}) {
    setError("");
    setMessage("");
    setUpdatingId(applicationId);

    try {
      const response = await fetch(
        `${API}/recruiter/applications/${applicationId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status,
            ...details,
          }),
        }
      );

      const data = await readResponse(response);

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to update application."
        );
      }

      if (!data.application) {
        throw new Error(
          "Server did not return the updated application."
        );
      }

      setApplications((previous) =>
        previous.map((application) =>
          application._id === applicationId
            ? { ...application, ...data.application }
            : application
        )
      );

      setMessage(
        data.message || "Application updated successfully!"
      );
    } catch (err) {
      console.error("Application update failed:", err);
      setError(err.message || "Unable to update application.");
    } finally {
      setUpdatingId(null);
    }
  }

  // SCHEDULE INTERVIEW

  function scheduleInterview(applicationId) {
    setError("");
    setMessage("");

    const details = interviewForms[applicationId] || {};

    const application = applications.find(
      (item) => item._id === applicationId
    );

    const interviewDate =
      details.interviewDate ?? application?.interviewDate ?? "";

    const interviewTime =
      details.interviewTime ?? application?.interviewTime ?? "";

    const interviewMode =
      details.interviewMode ?? application?.interviewMode ?? "Online";

    const interviewNotes =
      details.interviewNotes ?? application?.interviewNotes ?? "";

    if (!interviewDate || !interviewTime) {
      setError("Please select both interview date and interview time.");
      return;
    }

    const selectedDateTime = new Date(
      `${interviewDate}T${interviewTime}:00`
    );

    if (
      Number.isNaN(selectedDateTime.getTime()) ||
      selectedDateTime <= new Date()
    ) {
      setError("Please select a valid future interview date and time.");
      return;
    }

    if (!["Online", "In-person"].includes(interviewMode)) {
      setError("Please select a valid interview mode.");
      return;
    }

    updateStatus(applicationId, "Interview Scheduled", {
      interviewDate,
      interviewTime,
      interviewMode,
      interviewNotes,
    });
  }

  // LOGOUT

  function logout() {
    localStorage.removeItem("user");
    navigate("/login");
  }

  // FILTER APPLICATIONS

  const filteredApplications =
    filter === "All"
      ? applications
      : applications.filter(
          (application) =>
            (application.status || "Applied") === filter
        );

  // STATISTICS

  const shortlistedCount = applications.filter(
    (application) => application.status === "Shortlisted"
  ).length;

  const interviewCount = applications.filter(
    (application) => application.status === "Interview Scheduled"
  ).length;

  const rejectedCount = applications.filter(
    (application) => application.status === "Rejected"
  ).length;

  // LOGIN CHECK

  if (user === undefined) {
    return (
      <main className="cc-page">
        <p>Loading dashboard...</p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="cc-page">
        <section className="cc-container cc-empty">
          <h2>Please log in</h2>
          <Link to="/login" className="cc-btn cc-btn-primary">
            Go to login
          </Link>
        </section>
      </main>
    );
  }

  if (
    String(user.role || "").trim().toLowerCase() !== "recruiter"
  ) {
    return (
      <main className="cc-page">
        <section className="cc-container cc-empty">
          <h2>Recruiter account required</h2>
          <p>Please log in with a recruiter account.</p>
          <Link to="/login" className="cc-btn cc-btn-primary">
            Go to login
          </Link>
        </section>
      </main>
    );
  }

  // DASHBOARD UI

  return (
    <main className="cc-page">
      <div className="cc-container">

        {/* HEADER */}

        <header className="cc-topbar">
          <Link to="/" className="cc-brand">
            Career<span>Connect</span>
          </Link>

          <nav
            className="cc-nav"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "18px",
            }}
          >
            <Link to="/jobs">Browse jobs</Link>

            <NotificationBell />

            <button
              type="button"
              className="cc-text-btn"
              onClick={logout}
            >
              Log out
            </button>
          </nav>
        </header>

        {/* HERO */}

        <section className="cc-hero">
          <div>
            <span className="cc-kicker">RECRUITER WORKSPACE</span>
            <h1>Manage your talent pipeline.</h1>
            <p>
              Post jobs, review applications and schedule interviews.
            </p>
          </div>

          <div className="cc-hero-symbol" aria-hidden="true">
            ✦
          </div>
        </section>

        {/* SUCCESS AND ERROR MESSAGES */}

        {message && (
          <div className="cc-success" role="status">
            {message}
          </div>
        )}

        {error && (
          <div className="cc-error" role="alert">
            {error}
          </div>
        )}

        {/* STATISTICS */}

        <section className="cc-stat-grid">
          <article className="cc-stat">
            <span>Jobs listed</span>
            <strong>{jobs.length}</strong>
          </article>

          <article className="cc-stat">
            <span>Total applications</span>
            <strong>{applications.length}</strong>
          </article>

          <article className="cc-stat">
            <span>Shortlisted</span>
            <strong>{shortlistedCount}</strong>
          </article>

          <article className="cc-stat">
            <span>Interviews scheduled</span>
            <strong>{interviewCount}</strong>
          </article>

          <article className="cc-stat">
            <span>Rejected</span>
            <strong>{rejectedCount}</strong>
          </article>
        </section>

        {/* POST JOB AND RECENT JOBS */}

        <section className="cc-content-grid">
          <div className="cc-card">
            <div className="cc-card-heading">
              <span className="cc-kicker">CREATE OPPORTUNITY</span>
              <h2>Post a new job</h2>
            </div>

            <form onSubmit={handleSubmit} className="cc-form">
              <label>
                Job title
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="Frontend Developer"
                  required
                />
              </label>

              <label>
                Company name
                <input
                  name="company"
                  value={form.company}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Location
                <input
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  placeholder="Mumbai or Remote"
                  required
                />
              </label>

              <label>
                Employment type
                <select
                  name="type"
                  value={form.type}
                  onChange={handleChange}
                >
                  <option>Full-time</option>
                  <option>Part-time</option>
                  <option>Internship</option>
                  <option>Contract</option>
                  <option>Remote</option>
                </select>
              </label>

              <label>
                Job description
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows="5"
                  required
                />
              </label>

              <button
                type="submit"
                className="cc-btn cc-btn-primary"
              >
                Publish job
              </button>
            </form>
          </div>

          {/* RECENTLY LISTED JOBS */}

          <div className="cc-card">
            <div className="cc-card-heading">
              <span className="cc-kicker">OPPORTUNITIES</span>
              <h2>Recently listed jobs</h2>
            </div>

            {loading ? (
              <p>Loading jobs...</p>
            ) : jobs.length === 0 ? (
              <p>No jobs listed yet.</p>
            ) : (
              <div className="cc-job-list">
                {jobs.slice(0, 8).map((job) => (
                  <article className="cc-job-row" key={job._id}>
                    <div className="cc-job-avatar">
                      {(job.company || "C").charAt(0).toUpperCase()}
                    </div>

                    <div className="cc-job-info">
                      <strong>{job.title}</strong>
                      <span>{job.company}</span>
                      <small>
                        {job.location} · {job.type}
                      </small>
                    </div>
                  </article>
                ))}
              </div>
            )}

            <Link to="/jobs" className="cc-bottom-link">
              View all jobs
            </Link>
          </div>
        </section>

        {/* STUDENT APPLICATIONS */}

        <section className="cc-card cc-applications-section">
          <div className="cc-card-heading">
            <span className="cc-kicker">CANDIDATE MANAGEMENT</span>
            <h2>Student applications</h2>
            <p>Review applications and schedule interviews.</p>
          </div>

          {/* FILTER BUTTONS */}

          <div className="cc-filter-row">
            {[
              "All",
              "Applied",
              "Shortlisted",
              "Interview Scheduled",
              "Rejected",
            ].map((status) => {
              const count =
                status === "All"
                  ? applications.length
                  : applications.filter(
                      (application) =>
                        (application.status || "Applied") === status
                    ).length;

              return (
                <button
                  type="button"
                  key={status}
                  className={
                    filter === status
                      ? "cc-filter-button active"
                      : "cc-filter-button"
                  }
                  onClick={() => setFilter(status)}
                >
                  {status} ({count})
                </button>
              );
            })}

            <button
              type="button"
              className="cc-filter-button"
              onClick={() => {
                setError("");
                setMessage("");
                loadApplications();
              }}
            >
              Refresh
            </button>
          </div>

          {/* APPLICATION LIST */}

          {appLoading ? (
            <p>Loading applications...</p>
          ) : filteredApplications.length === 0 ? (
            <div className="cc-empty-inline">
              <h3>No applications found</h3>
              <p>
                Applications matching this filter will appear here.
              </p>
            </div>
          ) : (
            <div className="cc-applications-list">
              {filteredApplications.map((application) => {
                const status = application.status || "Applied";
                const interview =
                  interviewForms[application._id] || {};

                const resumeUrl = application.resumePath
                  ? `${SERVER}/uploads/${encodeURIComponent(
                      application.resumePath
                    )}`
                  : "";

                return (
                  <article
                    className="cc-application-card"
                    key={application._id}
                  >
                    {/* STUDENT DETAILS */}

                    <div className="cc-application-details">
                      <h3>{application.name || "Student"}</h3>
                      <p>{application.email}</p>

                      <strong>{application.jobTitle}</strong>

                      <p>
                        {application.company}
                        {application.location
                          ? ` · ${application.location}`
                          : ""}
                      </p>

                      <span
                        className={`cc-status-badge cc-status-${status
                          .toLowerCase()
                          .replace(/\s+/g, "-")}`}
                      >
                        {status}
                      </span>

                      <p className="cc-help-text">
                        Applied:{" "}
                        {application.appliedAt
                          ? new Date(
                              application.appliedAt
                            ).toLocaleDateString()
                          : "Date unavailable"}
                      </p>

                      {/* SAVED INTERVIEW DETAILS */}

                      {status === "Interview Scheduled" && (
                        <div className="cc-interview-details">
                          <h4>Interview Details</h4>

                          <p>
                            <strong>Date:</strong>{" "}
                            {application.interviewDate || "Not available"}
                          </p>

                          <p>
                            <strong>Time:</strong>{" "}
                            {application.interviewTime || "Not available"}
                          </p>

                          <p>
                            <strong>Mode:</strong>{" "}
                            {application.interviewMode || "Online"}
                          </p>

                          {application.interviewNotes && (
                            <p>
                              <strong>Notes:</strong>{" "}
                              {application.interviewNotes}
                            </p>
                          )}
                        </div>
                      )}

                      {/* RESUME */}

                      {resumeUrl ? (
                        <p>
                          <a
                            className="cc-resume-link"
                            href={resumeUrl}
                            target="_blank"
                            rel="noreferrer"
                          >
                            View / Download Resume
                          </a>
                        </p>
                      ) : (
                        <p className="cc-help-text">
                          No resume uploaded
                        </p>
                      )}
                    </div>

                    {/* APPLICATION ACTIONS */}

                    <div className="cc-application-actions">
                      <button
                        type="button"
                        className="cc-btn cc-btn-primary"
                        disabled={
                          updatingId === application._id ||
                          status === "Shortlisted" ||
                          status === "Interview Scheduled" ||
                          status === "Rejected"
                        }
                        onClick={() =>
                          updateStatus(application._id, "Shortlisted")
                        }
                      >
                        {status === "Shortlisted"
                          ? "Shortlisted"
                          : "Shortlist"}
                      </button>

                      <button
                        type="button"
                        className="cc-btn cc-btn-danger"
                        disabled={
                          updatingId === application._id ||
                          status === "Rejected"
                        }
                        onClick={() =>
                          updateStatus(application._id, "Rejected")
                        }
                      >
                        {status === "Rejected" ? "Rejected" : "Reject"}
                      </button>

                      {/* INTERVIEW SCHEDULING */}

                      {status !== "Rejected" && (
                        <div className="cc-interview-form">
                          <h4>Schedule Interview</h4>

                          <label>
                            Interview Date
                            <input
                              type="date"
                              min={new Date().toLocaleDateString("en-CA")}
                              value={
                                interview.interviewDate ??
                                application.interviewDate ??
                                ""
                              }
                              onChange={(event) =>
                                handleInterviewChange(
                                  application._id,
                                  "interviewDate",
                                  event.target.value
                                )
                              }
                              required
                            />
                          </label>

                          <label>
                            Interview Time
                            <input
                              type="time"
                              value={
                                interview.interviewTime ??
                                application.interviewTime ??
                                ""
                              }
                              onChange={(event) =>
                                handleInterviewChange(
                                  application._id,
                                  "interviewTime",
                                  event.target.value
                                )
                              }
                              required
                            />
                          </label>

                          <label>
                            Interview Mode
                            <select
                              value={
                                interview.interviewMode ??
                                application.interviewMode ??
                                "Online"
                              }
                              onChange={(event) =>
                                handleInterviewChange(
                                  application._id,
                                  "interviewMode",
                                  event.target.value
                                )
                              }
                            >
                              <option value="Online">Online</option>
                              <option value="In-person">In-person</option>
                            </select>
                          </label>

                          <label>
                            Interview Notes
                            <textarea
                              rows="3"
                              placeholder="Meeting link, venue or instructions"
                              value={
                                interview.interviewNotes ??
                                application.interviewNotes ??
                                ""
                              }
                              onChange={(event) =>
                                handleInterviewChange(
                                  application._id,
                                  "interviewNotes",
                                  event.target.value
                                )
                              }
                            />
                          </label>

                          <button
                            type="button"
                            className="cc-btn cc-btn-primary"
                            disabled={updatingId === application._id}
                            onClick={() =>
                              scheduleInterview(application._id)
                            }
                          >
                            {updatingId === application._id
                              ? "Saving..."
                              : status === "Interview Scheduled"
                              ? "Update Interview"
                              : "Schedule Interview"}
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* FOOTER */}

        <footer className="cc-footer">
          <strong>CareerConnect</strong>
          <span>Connecting people with opportunities.</span>
        </footer>
      </div>
    </main>
  );
}
