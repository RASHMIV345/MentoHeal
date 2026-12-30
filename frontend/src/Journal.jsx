import { useEffect, useState } from "react";
import api from "./api";

export default function Journal({ onBack }) {
  const [entries, setEntries] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [busy, setBusy] = useState(false);

  const loadEntries = async () => {
    try {
      const response = await api.get("/journal");
      setEntries(response.data);
    } catch {
      setFeedback("Unable to load your journal entries.");
    }
  };

  useEffect(() => {
    loadEntries();
  }, []);

  const saveEntry = async (event) => {
    event.preventDefault();

    if (!title.trim() || !content.trim()) {
      setFeedback("Please enter both a title and your reflection.");
      return;
    }

    setBusy(true);
    setFeedback("");

    try {
      if (editingId) {
        await api.put(`/journal/${editingId}`, {
          title: title.trim(),
          content: content.trim()
        });
        setFeedback("Your entry has been updated.");
      } else {
        await api.post("/journal", {
          title: title.trim(),
          content: content.trim()
        });
        setFeedback("Your entry has been saved.");
      }

      setTitle("");
      setContent("");
      setEditingId(null);
      await loadEntries();
    } catch (error) {
      setFeedback(
        error.response?.data?.message || "Unable to save your entry. Please try again."
      );
    } finally {
      setBusy(false);
    }
  };

  const editEntry = (entry) => {
    setEditingId(entry.id);
    setTitle(entry.title);
    setContent(entry.content);
    setFeedback("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteEntry = async (id) => {
    if (!window.confirm("Delete this journal entry? This cannot be undone.")) return;

    try {
      await api.delete(`/journal/${id}`);
      setEntries((current) => current.filter((entry) => entry.id !== id));
      if (editingId === id) cancelEdit();
      setFeedback("Your entry has been deleted.");
    } catch {
      setFeedback("Unable to delete this entry. Please try again.");
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setTitle("");
    setContent("");
  };

  return (
    <main className="journal-page">
      <button className="journal-back" onClick={onBack}>← Back to dashboard</button>

      <section className="journal-heading">
        <span className="eyebrow">YOUR PRIVATE SPACE</span>
        <h1>My Journal 📖</h1>
        <p>
          Write freely, reflect gently, and take your time.
          You don't need perfect words.
        </p>
      </section>

      <form className="journal-form" onSubmit={saveEntry}>
        <h2>{editingId ? "Edit your entry" : "Write a new entry"}</h2>

        <label htmlFor="journal-title">Title</label>
        <input
          id="journal-title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          maxLength={120}
          placeholder="Give your reflection a title"
          required
        />

        <label htmlFor="journal-content">Your thoughts</label>
        <textarea
          id="journal-content"
          value={content}
          onChange={(event) => setContent(event.target.value)}
          maxLength={10000}
          rows={7}
          placeholder="What's on your mind today?"
          required
        />

        <p className="journal-count">{content.length}/10000 characters</p>

        <div className="journal-actions">
          <button type="submit" disabled={busy}>
            {busy ? "Saving..." : editingId ? "Update entry" : "Save entry"}
          </button>
          {editingId && (
            <button type="button" className="journal-cancel" onClick={cancelEdit}>
              Cancel
            </button>
          )}
        </div>

        {feedback && <p className="feedback" role="status">{feedback}</p>}
      </form>

      <section className="journal-entries">
        <h2>Previous entries</h2>

        {entries.length === 0 ? (
          <p>Your journal is empty. Start whenever you're ready.</p>
        ) : (
          entries.map((entry) => (
            <article className="journal-entry" key={entry.id}>
              <div className="journal-entry-top">
                <div>
                  <h3>{entry.title}</h3>
                  <small>
                    {entry.updatedAt
                      ? new Date(entry.updatedAt).toLocaleString()
                      : ""}
                  </small>
                </div>
                <div className="journal-actions">
                  <button type="button" onClick={() => editEntry(entry)}>Edit</button>
                  <button
                    type="button"
                    className="journal-cancel"
                    onClick={() => deleteEntry(entry.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
              <p className="journal-entry-content">{entry.content}</p>
            </article>
          ))
        )}
      </section>
    </main>
  );
}
