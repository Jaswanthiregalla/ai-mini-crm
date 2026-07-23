import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import api from "../../services/api";
import "./CustomerDetails.css";

function CustomerDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [customer, setCustomer] = useState(null);
  const [notes, setNotes] = useState([]);
  const [noteContent, setNoteContent] = useState("");

  const [loading, setLoading] = useState(true);
  const [noteSubmitting, setNoteSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [error, setError] = useState("");
  const [noteError, setNoteError] = useState("");

  const [aiSummary, setAiSummary] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");

  const formatStatus = (status = "") => {
    return status
      .replaceAll("_", " ")
      .replace(/\b\w/g, (character) => character.toUpperCase());
  };

  const formatDate = (dateValue) => {
    if (!dateValue) {
      return "Date unavailable";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return "Date unavailable";
    }

    return date.toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const getErrorMessage = (requestError, fallbackMessage) => {
    const detail = requestError.response?.data?.detail;

    if (typeof detail === "string") {
      return detail;
    }

    if (Array.isArray(detail)) {
      return detail.map((item) => item.msg || "Invalid request").join(", ");
    }

    return fallbackMessage;
  };

  const fetchCustomer = async () => {
    const response = await api.get(`/customers/${id}`);
    setCustomer(response.data);
  };

  const fetchNotes = async () => {
    try {
      const response = await api.get(`/notes/${id}`);

      const notesData = Array.isArray(response.data) ? response.data : [];

      setNotes(notesData);
    } catch (requestError) {
      console.error("Failed to fetch notes:", requestError);
      setNotes([]);
    }
  };

  useEffect(() => {
    const loadCustomerDetails = async () => {
      try {
        setLoading(true);
        setError("");

        await Promise.all([fetchCustomer(), fetchNotes()]);
      } catch (requestError) {
        console.error("Failed to fetch customer details:", requestError);

        setError(
          getErrorMessage(requestError, "Unable to load customer details."),
        );
      } finally {
        setLoading(false);
      }
    };

    loadCustomerDetails();
  }, [id]);

  const handleAddNote = async (event) => {
    event.preventDefault();

    const trimmedNote = noteContent.trim();

    if (!trimmedNote) {
      setNoteError("Please enter a note.");
      return;
    }

    try {
      setNoteSubmitting(true);
      setNoteError("");
      setAiError("");

      await api.post("/notes", {
        customer_id: Number(id),
        content: trimmedNote,
      });

      setNoteContent("");
      setAiSummary("");

      await fetchNotes();
    } catch (requestError) {
      console.error("Failed to create note:", requestError);

      setNoteError(getErrorMessage(requestError, "Unable to add the note."));
    } finally {
      setNoteSubmitting(false);
    }
  };

  const handleDeleteCustomer = async () => {
    if (!customer) {
      return;
    }

    const shouldDelete = window.confirm(
      `Are you sure you want to delete ${customer.name}?`,
    );

    if (!shouldDelete) {
      return;
    }

    try {
      setDeleting(true);
      setError("");

      await api.delete(`/customers/${id}`);

      navigate("/customers", {
        replace: true,
        state: {
          message: "Customer deleted successfully.",
        },
      });
    } catch (requestError) {
      console.error("Failed to delete customer:", requestError);

      setError(getErrorMessage(requestError, "Unable to delete the customer."));

      setDeleting(false);
    }
  };

  const handleSummarizeNotes = async () => {
    if (notes.length === 0) {
      setAiError("Add at least one note before generating a summary.");
      return;
    }

    try {
      setAiLoading(true);
      setAiError("");
      setAiSummary("");

      const response = await api.post("/ai/summarize-notes", {
        customer_id: Number(id),
      });

      setAiSummary(response.data.summary || "");
    } catch (requestError) {
      console.error("Failed to summarize notes:", requestError);

      setAiError(
        getErrorMessage(requestError, "Unable to generate the AI summary."),
      );
    } finally {
      setAiLoading(false);
    }
  };

  if (loading) {
    return (
      <main className="customer-details-page">
        <div className="customer-details-state">
          <div className="customer-details-spinner" />
          <p>Loading customer details...</p>
        </div>
      </main>
    );
  }

  if (error && !customer) {
    return (
      <main className="customer-details-page">
        <div className="customer-details-state customer-details-error-state">
          <h2>Unable to load customer</h2>
          <p>{error}</p>

          <Link to="/customers" className="customer-details-primary-button">
            Back to customers
          </Link>
        </div>
      </main>
    );
  }

  if (!customer) {
    return (
      <main className="customer-details-page">
        <div className="customer-details-state">
          <h2>Customer not found</h2>

          <Link to="/customers" className="customer-details-primary-button">
            Back to customers
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="customer-details-page">
      <div className="customer-details-container">
        <header className="customer-details-header">
          <div>
            <Link to="/customers" className="customer-details-back-link">
              ← Back to customers
            </Link>

            <h1>{customer.name}</h1>

            <p>View customer information, notes, timeline and AI insights.</p>
          </div>

          <div className="customer-details-header-actions">
            <Link
              to={`/customers/${id}/edit`}
              className="customer-details-secondary-button"
            >
              Edit customer
            </Link>

            <button
              type="button"
              className="customer-details-delete-button"
              onClick={handleDeleteCustomer}
              disabled={deleting}
            >
              {deleting ? "Deleting..." : "Delete customer"}
            </button>
          </div>
        </header>

        {error && (
          <div className="customer-details-alert customer-details-alert-error">
            {error}
          </div>
        )}

        <section className="customer-details-grid">
          <article className="customer-details-card">
            <div className="customer-details-card-header">
              <h2>Customer information</h2>

              <span
                className={`customer-details-status customer-details-status-${customer.status}`}
              >
                {formatStatus(customer.status)}
              </span>
            </div>

            <div className="customer-details-information-grid">
              <div className="customer-details-information-item">
                <span className="customer-details-label">Full name</span>

                <strong>{customer.name || "Not provided"}</strong>
              </div>

              <div className="customer-details-information-item">
                <span className="customer-details-label">Email</span>

                {customer.email ? (
                  <a href={`mailto:${customer.email}`}>{customer.email}</a>
                ) : (
                  <strong>Not provided</strong>
                )}
              </div>

              <div className="customer-details-information-item">
                <span className="customer-details-label">Phone</span>

                {customer.phone ? (
                  <a href={`tel:${customer.phone}`}>{customer.phone}</a>
                ) : (
                  <strong>Not provided</strong>
                )}
              </div>

              <div className="customer-details-information-item">
                <span className="customer-details-label">Company</span>

                <strong>{customer.company || "Not provided"}</strong>
              </div>

              <div className="customer-details-information-item">
                <span className="customer-details-label">Created</span>

                <strong>{formatDate(customer.created_at)}</strong>
              </div>

              <div className="customer-details-information-item">
                <span className="customer-details-label">Last updated</span>

                <strong>
                  {formatDate(customer.updated_at || customer.created_at)}
                </strong>
              </div>
            </div>
          </article>

          <aside className="customer-details-card customer-details-note-form-card">
            <h2>Add note</h2>

            <p>Record calls, meetings, requirements and customer follow-ups.</p>

            <form onSubmit={handleAddNote}>
              <label htmlFor="noteContent">Note</label>

              <textarea
                id="noteContent"
                name="noteContent"
                rows="6"
                value={noteContent}
                onChange={(event) => {
                  setNoteContent(event.target.value);

                  if (noteError) {
                    setNoteError("");
                  }
                }}
                placeholder="Example: Customer requested a follow-up call on Monday."
              />

              {noteError && (
                <p className="customer-details-field-error">{noteError}</p>
              )}

              <button
                type="submit"
                className="customer-details-primary-button customer-details-full-button"
                disabled={noteSubmitting}
              >
                {noteSubmitting ? "Adding note..." : "Add note"}
              </button>
            </form>
          </aside>
        </section>

        <section className="customer-details-card customer-details-ai-section">
          <div className="customer-details-ai-header">
            <div>
              <span className="customer-details-ai-label">AI Assistant</span>

              <h2>Customer notes summary</h2>

              <p>
                Generate a concise sales summary and recommended next action
                from the customer notes.
              </p>
            </div>

            <button
              type="button"
              className="customer-details-ai-button"
              onClick={handleSummarizeNotes}
              disabled={aiLoading || notes.length === 0}
            >
              {aiLoading ? "Generating..." : "Summarize notes"}
            </button>
          </div>

          {notes.length === 0 && (
            <div className="customer-details-ai-placeholder">
              Add at least one note to enable AI summarization.
            </div>
          )}

          {aiError && (
            <div className="customer-details-alert customer-details-alert-error">
              {aiError}
            </div>
          )}

          {aiSummary && (
            <div className="customer-details-ai-result">
              <div className="customer-details-ai-result-heading">
                <strong>AI-generated summary</strong>
                <span>Review before using</span>
              </div>

              <p>{aiSummary}</p>
            </div>
          )}
        </section>

        <section className="customer-details-card customer-details-timeline-section">
          <div className="customer-details-card-header">
            <div>
              <h2>Customer timeline</h2>

              <p>
                {notes.length} {notes.length === 1 ? "note" : "notes"} recorded
              </p>
            </div>
          </div>

          {notes.length === 0 ? (
            <div className="customer-details-empty-state">
              <h3>No notes added</h3>

              <p>Add the first note to start the customer timeline.</p>
            </div>
          ) : (
            <div className="customer-details-timeline">
              {notes.map((note) => (
                <article
                  className="customer-details-timeline-item"
                  key={note.id}
                >
                  <div className="customer-details-timeline-marker" />

                  <div className="customer-details-timeline-content">
                    <div className="customer-details-timeline-heading">
                      <strong>Customer note</strong>

                      <time>{formatDate(note.created_at)}</time>
                    </div>

                    <p>{note.content}</p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default CustomerDetails;
