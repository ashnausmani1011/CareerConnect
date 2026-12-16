
import React, { useEffect, useState } from "react";

const API = "http://localhost:5000";

function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "null");

  useEffect(() => {
    async function loadJobs() {
      try {
        const response = await fetch(`${API}/api/jobs`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load jobs.");
        }

        setJobs(Array.isArray(data) ? data : []);
      } catch (err) {
        setError("Unable to load jobs. Please check whether the backend is running.");
      } finally {
        setLoading(false);
      }
    }

    loadJobs();
  }, []);

  async function submitApplication(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!user || !user.email) {
      setError("Please log in before applying.");
      return;
    }

    if (!resume) {
      setError("Please select your resume PDF.");
      return;
    }

    if (resume.type !== "application/pdf" &&
        !resume.name.toLowerCase().endsWith(".pdf")) {
      setError("Please upload a PDF file only.");
      return;
    }

    if (resume.size > 5 * 1024 * 1024) {
      setError("Resume size must be 5 MB or less.");
      return;
    }

    const formData = new FormData();
    formData.append("resume", resume);
    formData.append("name", user.name || "Student");
    formData.append("email", user.email);
    formData.append("jobTitle", selectedJob.title);
    formData.append("company", selectedJob.company);
    formData.append("location", selectedJob.location || "");
    formData.append("status", "Applied");

    setSubmitting(true);

    try {
      const response = await fetch(`${API}/api/applications`, {
        method: "POST",
        body: formData
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Application submission failed.");
      }

      setSuccess("Application submitted and resume uploaded successfully!");
      setResume(null);
      event.target.reset();

      setTimeout(() => {
        setSelectedJob(null);
        setSuccess("");
      }, 1800);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="cc-page">
      <section className="cc-container">
        <div className="cc-page-heading">
          <p className="cc-eyebrow">CAREERCONNECT</p>
          <h1>Find Your Next Opportunity</h1>
          <p>Explore jobs and apply by uploading your resume.</p>
        </div>

        {error && !selectedJob && (
          <p className="cc-error" role="alert">{error}</p>
        )}

        {loading ? (
          <p>Loading jobs...</p>
        ) : jobs.length === 0 ? (
          <div className="cc-empty">
            <h2>No jobs available yet</h2>
            <p>Please check again later.</p>
          </div>
        ) : (
          <div className="cc-job-grid">
            {jobs.map((job) => (
              <article className="cc-job-card" key={job._id || job.title}>
                <p className="cc-eyebrow">{job.type || "JOB OPPORTUNITY"}</p>
                <h2>{job.title}</h2>
                <p className="cc-job-company">
                  {job.company} · {job.location}
                </p>
                <p className="cc-job-description">
                  {job.description || "Explore this opportunity with the company."}
                </p>

                <button
                  type="button"
                  className="cc-primary-button"
                  onClick={() => {
                    setSelectedJob(job);
                    setResume(null);
                    setError("");
                    setSuccess("");
                  }}
                >
                  Apply now →
                </button>
              </article>
            ))}
          </div>
        )}
      </section>

      {selectedJob && (
        <div
          className="cc-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !submitting) {
              setSelectedJob(null);
              setError("");
              setSuccess("");
            }
          }}
        >
          <section
            className="cc-application-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="application-title"
          >
            <button
              type="button"
              className="cc-modal-close"
              aria-label="Close application form"
              disabled={submitting}
              onClick={() => {
                setSelectedJob(null);
                setError("");
                setSuccess("");
              }}
            >
              ×
            </button>

            <p className="cc-eyebrow">JOB APPLICATION</p>
            <h2 id="application-title">{selectedJob.title}</h2>
            <p className="cc-job-company">
              {selectedJob.company} · {selectedJob.location}
            </p>

            <form onSubmit={submitApplication}>
              <label className="cc-form-label">
                Applicant email
                <input
                  className="cc-input"
                  type="email"
                  value={user?.email || ""}
                  readOnly
                  required
                />
              </label>

              <label className="cc-form-label">
                Upload Resume (PDF)
                <input
                  className="cc-input"
                  type="file"
                  accept=".pdf,application/pdf"
                  required
                  onChange={(event) => {
                    setResume(event.target.files?.[0] || null);
                    setError("");
                  }}
                />
              </label>

              <p className="cc-help-text">
                PDF only · Maximum file size: 5 MB
                {resume ? ` · Selected: ${resume.name}` : ""}
              </p>

              {error && <p className="cc-error" role="alert">{error}</p>}
              {success && <p className="cc-success" role="status">{success}</p>}

              <button
                type="submit"
                className="cc-primary-button"
                disabled={submitting}
              >
                {submitting ? "Submitting..." : "Submit application →"}
              </button>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}

export default Jobs;
