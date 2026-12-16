
import { useState } from "react";
import { Link } from "react-router-dom";

const API = "http://localhost:5000/api";

const internshipList = [
  {
    id: 1,
    title: "Web Development Intern",
    company: "Tech Solutions",
    location: "Mumbai",
    type: "Internship",
    description:
      "Learn frontend development, responsive design and website development.",
    skills: ["HTML", "CSS", "JavaScript"],
  },
  {
    id: 2,
    title: "Python Intern",
    company: "CodeWorks",
    location: "Mumbai",
    type: "Internship",
    description:
      "Work with Python fundamentals, scripts, data handling and problem-solving.",
    skills: ["Python", "Problem Solving"],
  },
  {
    id: 3,
    title: "Java Intern",
    company: "Software Hub",
    location: "Remote",
    type: "Internship",
    description:
      "Practise Java programming, object-oriented concepts and application development.",
    skills: ["Java", "OOP"],
  },
];

export default function Internships() {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [resume, setResume] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  let user = null;

  try {
    user = JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    user = null;
  }

  const filtered = internshipList.filter((internship) =>
    `${internship.title} ${internship.company} ${
      internship.location
    } ${internship.skills.join(" ")}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  async function apply(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!user?.email) {
      setError("Please log in as a student before applying.");
      return;
    }

    if (user.role === "Recruiter") {
      setError("Recruiter accounts cannot apply for internships.");
      return;
    }

    if (!selected) {
      setError("Please select an internship first.");
      return;
    }

    if (!resume) {
      setError("Please select your resume PDF.");
      return;
    }

    if (
      resume.type !== "application/pdf" &&
      !resume.name.toLowerCase().endsWith(".pdf")
    ) {
      setError("Please upload a PDF file only.");
      return;
    }

    if (resume.size > 5 * 1024 * 1024) {
      setError("Resume size must be 5 MB or less.");
      return;
    }

    const formData = new FormData();
    formData.append("resume", resume);
    formData.append("jobTitle", selected.title);
    formData.append("company", selected.company);
    formData.append("location", selected.location);
    formData.append("email", user.email);
    formData.append("name", user.name || "Student");
    formData.append("status", "Applied");

    setSubmitting(true);

    try {
      const response = await fetch(`${API}/applications`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Application submission failed."
        );
      }

      setMessage(`Applied successfully for ${selected.title}!`);
      setResume(null);
      setSelected(null);
    } catch (err) {
      setError(
        err.message || "Unable to submit your application."
      );
    } finally {
      setSubmitting(false);
    }
  }

  function openApplication(internship) {
    setSelected(internship);
    setResume(null);
    setError("");
    setMessage("");
  }

  function closeApplication() {
    if (submitting) return;

    setSelected(null);
    setResume(null);
    setError("");
  }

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
            <Link to="/applications">My applications</Link>
          </nav>
        </header>

        <section className="cc-hero cc-listing-hero">
          <div>
            <span className="cc-kicker">
              LEARN · BUILD · GROW
            </span>

            <h1>Start your career with an internship.</h1>

            <p>
              Build practical skills, gain experience and explore
              your professional interests.
            </p>
          </div>

          <div className="cc-hero-symbol" aria-hidden="true">
            ✳
          </div>
        </section>

        <section className="cc-search-panel">
          <label className="cc-search-field">
            <span aria-hidden="true">⌕</span>

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search internships, skills or locations..."
              aria-label="Search internships"
            />
          </label>
        </section>

        {message && (
          <div className="cc-success" role="status">
            {message}
          </div>
        )}

        {error && !selected && (
          <div className="cc-error" role="alert">
            {error}
          </div>
        )}

        <div className="cc-results-heading">
          <div>
            <span className="cc-kicker">
              EARLY CAREER OPPORTUNITIES
            </span>
            <h2>Explore internships</h2>
          </div>

          <span className="cc-result-count">
            {filtered.length} results
          </span>
        </div>

        {filtered.length === 0 ? (
          <section className="cc-card cc-empty">
            <div className="cc-empty-icon" aria-hidden="true">
              ⌕
            </div>

            <h2>No internships found</h2>

            <p>
              Try searching for a different skill or location.
            </p>
          </section>
        ) : (
          <section className="cc-listing-grid">
            {filtered.map((internship) => (
              <article
                className="cc-listing-card"
                key={internship.id}
              >
                <div className="cc-listing-card-top">
                  <div className="cc-job-avatar cc-large-avatar">
                    {internship.company.charAt(0)}
                  </div>

                  <span className="cc-type-badge">
                    {internship.type}
                  </span>
                </div>

                <h3>{internship.title}</h3>

                <p className="cc-company-name">
                  {internship.company}
                </p>

                <p className="cc-location">
                  <span aria-hidden="true">⌖</span>{" "}
                  {internship.location}
                </p>

                <p className="cc-description">
                  {internship.description}
                </p>

                <div className="cc-skill-list">
                  {internship.skills.map((skill) => (
                    <span key={skill}>{skill}</span>
                  ))}
                </div>

                <button
                  type="button"
                  className="cc-btn cc-btn-primary cc-full-btn"
                  onClick={() => openApplication(internship)}
                >
                  Apply for internship →
                </button>
              </article>
            ))}
          </section>
        )}

        <footer className="cc-footer">
          <strong>CareerConnect</strong>
          <span>Every expert starts somewhere.</span>
        </footer>
      </div>

      {selected && (
        <div
          className="cc-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeApplication();
            }
          }}
        >
          <section
            className="cc-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cc-internship-title"
          >
            <button
              type="button"
              className="cc-modal-close"
              onClick={closeApplication}
              disabled={submitting}
              aria-label="Close application form"
            >
              ×
            </button>

            <span className="cc-kicker">
              INTERNSHIP APPLICATION
            </span>

            <h2 id="cc-internship-title">
              {selected.title}
            </h2>

            <p className="cc-muted">
              {selected.company} · {selected.location}
            </p>

            {!user?.email ? (
              <div className="cc-error">
                Please <Link to="/login">log in</Link> before applying.
              </div>
            ) : (
              <form className="cc-form" onSubmit={apply}>
                <label>
                  Applicant email

                  <input
                    type="email"
                    value={user.email || ""}
                    readOnly
                    required
                  />
                </label>

                <label>
                  Upload Resume (PDF)

                  <input
                    type="file"
                    name="resume"
                    accept=".pdf,application/pdf"
                    required
                    disabled={submitting}
                    onChange={(event) => {
                      const file = event.target.files?.[0] || null;

                      setResume(file);
                      setError("");
                    }}
                  />
                </label>

                <p className="cc-form-note">
                  PDF only · Maximum file size: 5 MB
                  {resume ? ` · Selected: ${resume.name}` : ""}
                </p>

                {error && (
                  <p className="cc-error" role="alert">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="cc-btn cc-btn-primary cc-full-btn"
                  disabled={submitting}
                >
                  {submitting
                    ? "Submitting..."
                    : "Submit application →"}
                </button>
              </form>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
