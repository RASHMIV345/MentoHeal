
import { useState, useEffect } from "react";
import api from "./api";
import Login from "./Login";
import Register from "./Register";
import Journal from "./Journal";
import "./App.css";

const moods = [
  { name: "Happy", emoji: "😊" },
  { name: "Okay", emoji: "🙂" },
  { name: "Anxious", emoji: "😟" },
  { name: "Tired", emoji: "😴" }
];

const features = [
  {
    icon: "🌿",
    title: "Mindful Moments",
    description: "Take a pause and enjoy a moment of calm."
  },
  {
    icon: "📖",
    title: "Daily Journaling",
    description: "Reflect on your thoughts and experiences."
  },
  {
    icon: "🌸",
    title: "Self Care",
    description: "Explore small ways to care for yourself."
  },
  {
    icon: "✨",
    title: "Positive Space",
    description: "Find gentle encouragement for your day."
  }
];

export default function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState("loading");
  const [selectedMood, setSelectedMood] = useState("");
  const [history, setHistory] = useState([]);
  const [feedback, setFeedback] = useState("");
  const [busy, setBusy] = useState(false);

  const checkSession = async () => {
    try {
      const response = await api.get("/auth/me");
      setUser(response.data);
      setPage("dashboard");
    } catch {
      setUser(null);
      setPage("login");
    }
  };

  useEffect(() => {
    checkSession();
  }, []);

  const loadMoods = async () => {
    try {
      const response = await api.get("/moods");
      setHistory(response.data);
    } catch {
      setFeedback("Unable to load your check-in history.");
    }
  };

  useEffect(() => {
    if (page === "dashboard") {
      loadMoods();
    }
  }, [page]);

  const saveMood = async (mood) => {
    setBusy(true);
    setFeedback("");

    try {
      await api.post("/moods", { mood });
      setSelectedMood(mood);
      setFeedback("Your check-in has been saved.");
      await loadMoods();
    } catch (error) {
      setFeedback(
        error.response?.data?.message ||
        "Could not save your check-in. Please try again."
      );
    } finally {
      setBusy(false);
    }
  };

  const logout = async () => {
    try {
      await api.get("/auth/csrf");
      await api.post("/auth/logout", {});
      setUser(null);
      setHistory([]);
      setSelectedMood("");
      setFeedback("");
      setPage("login");
    } catch {
      setFeedback("Logout failed. Please try again.");
    }
  };

  if (page === "loading") {
    return <div className="loading-screen">Loading Mindora...</div>;
  }

  if (page === "login") {
    return (
      <Login
        onLogin={checkSession}
        onShowRegister={() => setPage("register")}
      />
    );
  }

  if (page === "register") {
    return (
      <Register
        onRegistered={() => setPage("login")}
        onShowLogin={() => setPage("login")}
      />
    );
  }

  if (page === "journal") {
    return <Journal onBack={() => setPage("dashboard")} />;
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <span>🌿</span>
          <span>Mindora</span>
        </div>

        <p className="side-label">YOUR SPACE</p>

        <nav className="sidebar-nav">
          <button
            className="nav-item active"
            onClick={() => setPage("dashboard")}
          >
            <span>🏡</span> Home
          </button>

          <button
            className="nav-item"
            onClick={() =>
              document.getElementById("checkin")?.scrollIntoView({
                behavior: "smooth"
              })
            }
          >
            <span>💜</span> Mood check-in
          </button>

          <button
            className="nav-item"
            onClick={() =>
              document.getElementById("history")?.scrollIntoView({
                behavior: "smooth"
              })
            }
          >
            <span>📖</span> My history
          </button>

          <button
            className="nav-item"
            onClick={() =>
              document.getElementById("features")?.scrollIntoView({
                behavior: "smooth"
              })
            }
          >
            <span>🌸</span> Wellness
          </button>

          <button
            className="nav-item"
            onClick={() => setPage("journal")}
          >
            <span>📝</span> My Journal
          </button>
        </nav>

        <div className="sidebar-note">
          <span>REMEMBER</span>
          <p>You deserve kindness, including from yourself.</p>
        </div>
      </aside>

      <main className="content">
        <header className="topbar">
          <div>
            <span className="topbar-label">YOUR PERSONAL WELLNESS SPACE</span>
            <span className="connection-status">
              <span className="status-dot"></span> Connected
            </span>
          </div>

          <button className="logout-button" onClick={logout}>
            Log out
          </button>
        </header>

        <section className="welcome">
          <div className="welcome-copy">
            <span className="eyebrow">A LITTLE SPACE FOR YOU</span>
            <h1>
              Hello, {user?.name || user?.email?.split("@")[0] || "there"} 🌷
            </h1>
            <p>
              Take a breath. You don't have to figure everything out today.
              One small step is enough.
            </p>
          </div>
          <div className="welcome-illustration">🌱</div>
        </section>

        <section className="mood-section" id="checkin">
          <span className="eyebrow">DAILY CHECK-IN</span>
          <h2>How are you feeling today?</h2>
          <p className="section-description">
            There are no right or wrong answers. Just check in with yourself.
          </p>

          <div className="moods">
            {moods.map((mood) => (
              <button
                key={mood.name}
                className={`mood ${
                  selectedMood === mood.name ? "chosen" : ""
                }`}
                onClick={() => saveMood(mood.name)}
                disabled={busy}
              >
                <span className="mood-emoji">{mood.emoji}</span>
                <span>{mood.name}</span>
              </button>
            ))}
          </div>

          {feedback && (
            <p className="feedback" role="status">
              {feedback}
            </p>
          )}
        </section>

        <section className="history-section" id="history">
          <div className="section-heading">
            <div>
              <span className="eyebrow">YOUR JOURNEY</span>
              <h2>Recent check-ins</h2>
            </div>
          </div>

          {history.length === 0 ? (
            <p className="empty-message">
              No check-ins yet. You can add one whenever you're ready.
            </p>
          ) : (
            <div className="history-list">
              {history.map((item) => (
                <div className="history-item" key={item.id}>
                  <strong>{item.mood}</strong>
                  <span>
                    {item.createdAt
                      ? new Date(item.createdAt).toLocaleString()
                      : ""}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="features-section" id="features">
          <div className="section-heading">
            <div>
              <span className="eyebrow">EXPLORE</span>
              <h2>Little things for your wellbeing</h2>
              <p className="section-description">
                Small activities to help you pause, reflect, and recharge.
              </p>
            </div>
          </div>

          <div className="features-grid">
            {features.map((feature) => (
              <article className="feature-card" key={feature.title}>
                <div className="feature-icon">{feature.icon}</div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>

                {feature.title === "Daily Journaling" && (
                  <button
                    className="feature-link"
                    onClick={() => setPage("journal")}
                  >
                    Open journal <span>→</span>
                  </button>
                )}
              </article>
            ))}
          </div>
        </section>

        <section className="companion">
          <div className="companion-icon">🐻</div>
          <div>
            <span className="eyebrow">A GENTLE REMINDER</span>
            <h2>Meet Milo</h2>
            <p>
              Your wellbeing matters. Take things one step at a time.
            </p>
          </div>
        </section>

        <footer className="app-footer">
          Mindora is a wellness support tool, not a replacement for
          professional care. If you need support, consider speaking with
          someone you trust or a qualified professional.
        </footer>
      </main>
    </div>
  );
}
