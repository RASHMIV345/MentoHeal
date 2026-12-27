
import { useState, useEffect } from "react";
import api from "./api";
import Login from "./Login";
import Register from "./Register";
import "./App.css";

const moods = [
  { name: "Happy", emoji: "😊" },
  { name: "Okay", emoji: "🙂" },
  { name: "Anxious", emoji: "😟" },
  { name: "Tired", emoji: "😴" }
];

const features = [
  { icon: "🌿", title: "Mindful Moments", description: "Take a pause and enjoy a moment of calm." },
  { icon: "📖", title: "Daily Journaling", description: "Reflect on your thoughts and experiences." },
  { icon: "🌸", title: "Self Care", description: "Explore small ways to care for yourself." },
  { icon: "✨", title: "Positive Space", description: "Find gentle encouragement for your day." }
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
      setFeedback("Unable to load mood history.");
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
      setFeedback("Your check-in has been saved. Thank you for taking a moment for yourself.");
      await loadMoods();
    } catch (error) {
      setFeedback(
        error.response?.data?.message || "Could not save your check-in. Please try again."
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
      setPage("login");
    } catch {
      setFeedback("Logout failed. Please try again.");
    }
  };

  if (page === "loading") return <p>Loading Mindora...</p>;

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

  return (
    <div className="app">
      <aside className="sidebar">
        <h2>🌿 Mindora</h2>
        <p className="side-label">YOUR SPACE</p>
        <nav>
          <a className="active" href="#home">🏡 Home</a>
          <a href="#checkin">💜 Mood check-in</a>
          <a href="#history">📖 My history</a>
          <a href="#features">🌸 Wellness</a>
        </nav>

        <div className="sidebar-note">
          <p>Remember</p>
          <strong>You deserve kindness, including from yourself.</strong>
        </div>
      </aside>

      <div className="content" id="home">
        <header>
          <span>YOUR PERSONAL WELLNESS SPACE</span>
          <span className="status">● Connected</span>
          <button onClick={logout}>Log out</button>
        </header>

        <section className="welcome">
          <div>
            <span className="eyebrow">A LITTLE SPACE FOR YOU</span>
            <h1>Hello, {user?.email?.split("@")[0] || "there"} 🌷</h1>
            <p>
              Take a breath. You don't have to figure everything out today.
              One small step is enough.
            </p>
          </div>
          <div className="welcome-icon">🌱</div>
        </section>

        <section className="mood-section" id="checkin">
          <span className="eyebrow">DAILY CHECK-IN</span>
          <h2>How are you feeling today?</h2>
          <p>There are no right or wrong answers. Just check in with yourself.</p>

          <div className="moods">
            {moods.map((mood) => (
              <button
                key={mood.name}
                className={`mood ${selectedMood === mood.name ? "chosen" : ""}`}
                onClick={() => saveMood(mood.name)}
                disabled={busy}
              >
                <span style={{ fontSize: 30 }}>{mood.emoji}</span>
                {mood.name}
              </button>
            ))}
          </div>

          {feedback && <p className="feedback" role="status">{feedback}</p>}
        </section>

        <section className="history" id="history">
          <span className="eyebrow">YOUR JOURNEY</span>
          <h2>Recent check-ins</h2>

          {history.length === 0 ? (
            <p>No check-ins yet. You can add one whenever you feel ready.</p>
          ) : (
            history.map((item) => (
              <div className="history-item" key={item.id}>
                <strong>{item.mood}</strong>
                <span>
                  {item.createdAt
                    ? new Date(item.createdAt).toLocaleString()
                    : ""}
                </span>
              </div>
            ))
          )}
        </section>

        <section id="features">
          <span className="eyebrow">EXPLORE</span>
          <h2>Little things for your wellbeing</h2>
          <div className="features">
            {features.map((feature) => (
              <article className="feature" key={feature.title}>
                <div className="feature-icon" style={{ fontSize: 25 }}>
                  {feature.icon}
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="companion">
          <span style={{ fontSize: 35 }}>🐻</span>
          <div>
            <h2>Meet Milo</h2>
            <p>
              A gentle reminder: your wellbeing matters.
              Take things one step at a time.
            </p>
          </div>
        </section>

        <footer>
          Mindora is a wellness support tool, not a replacement for
          professional care.
        </footer>
      </div>
    </div>
  );
}
