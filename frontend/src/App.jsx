import { useEffect, useState } from "react";
import axios from "axios";
import {
  Heart, Sparkles, Moon, BookHeart, Wind,
  CalendarCheck, Sun, Cloud, CloudRain
} from "lucide-react";
import "./App.css";

const moods = [
  { name: "Happy", icon: Sun, color: "#fff0cf" },
  { name: "Okay", icon: Cloud, color: "#e8eaff" },
  { name: "Anxious", icon: CloudRain, color: "#e9e2ff" },
  { name: "Tired", icon: Moon, color: "#e0f3ef" }
];

const features = [
  { title: "Mood Journal", desc: "Understand your emotions.", icon: BookHeart, color: "#f9e8ee" },
  { title: "Calm Space", desc: "Take a mindful break.", icon: Wind, color: "#e3f2ed" },
  { title: "Daily Goals", desc: "Make small steps forward.", icon: CalendarCheck, color: "#f8efdc" },
  { title: "AI Companion", desc: "Reflect and find helpful next steps.", icon: Sparkles, color: "#ebe6fb" }
];

export default function App() {
  const [apiStatus, setApiStatus] = useState("Checking...");
  const [selectedMood, setSelectedMood] = useState("");
  const [history, setHistory] = useState([]);
  const [message, setMessage] = useState("");

  const loadMoods = async () => {
    try {
      const response = await axios.get("/api/moods");
      setHistory(response.data);
      setApiStatus("Connected");
    } catch {
      setApiStatus("Offline");
    }
  };

  useEffect(() => {
    loadMoods();
  }, []);

  const saveMood = async (mood) => {
    setSelectedMood(mood);
    setMessage("Saving...");

    try {
      await axios.post("/api/moods", { mood });
      setMessage("Your check-in was saved successfully!");
      await loadMoods();
    } catch {
      setMessage("Couldn't save your check-in. Please try again.");
    }
  };

  return (
    <main className="app">
      <aside className="sidebar">
        <h2><Heart /> mindora</h2>
        <p className="side-label">YOUR SPACE</p>
        <nav>
          <a className="active" href="#">Overview</a>
          <a href="#mood">Mood check-in</a>
          <a href="#history">Mood history</a>
          <a href="#features">Explore</a>
        </nav>
        <div className="sidebar-note">
          <Sparkles />
          <p>Small steps matter. Be gentle with yourself.</p>
        </div>
      </aside>

      <section className="content">
        <header>
          <span>Your personal wellness space</span>
          <span className="status">● {apiStatus}</span>
        </header>

        <section className="welcome">
          <div>
            <span className="eyebrow">A LITTLE SPACE FOR YOU</span>
            <h1>Welcome to your<br />safe space.</h1>
            <p>No pressure to be perfect. Take today one step at a time.</p>
          </div>
          <div className="welcome-icon"><Heart size={75} /></div>
        </section>

        <section id="mood" className="mood-section">
          <h2>How are you feeling today?</h2>
          <p>There are no wrong answers.</p>
          <div className="moods">
            {moods.map(({ name, icon: Icon, color }) => (
              <button
                key={name}
                onClick={() => saveMood(name)}
                className={selectedMood === name ? "mood chosen" : "mood"}
                style={{ background: color }}
              >
                <Icon size={27} />
                <span>{name}</span>
              </button>
            ))}
          </div>
          {message && <p className="feedback" role="status">{message}</p>}
        </section>

        <section id="history" className="history">
          <h2>Your recent check-ins</h2>
          {history.length === 0 ? (
            <p>No check-ins yet. Your first one can start here.</p>
          ) : (
            history.slice().reverse().slice(0, 5).map(item => (
              <article className="history-item" key={item.id}>
                <strong>{item.mood}</strong>
                <span>{new Date(item.createdAt).toLocaleString()}</span>
              </article>
            ))
          )}
        </section>

        <section id="features">
          <h2>Your wellness toolkit</h2>
          <div className="features">
            {features.map(({ title, desc, icon: Icon, color }) => (
              <article className="feature" key={title}>
                <div className="feature-icon" style={{ background: color }}>
                  <Icon size={25} />
                </div>
                <h3>{title}</h3>
                <p>{desc}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="companion">
          <Sparkles size={30} />
          <div>
            <h2>Meet Milo, your AI companion</h2>
            <p>A supportive space to reflect, organize your thoughts and explore helpful next steps.</p>
          </div>
        </section>

        <footer>Mindora · Your feelings matter. Your pace matters.</footer>
      </section>
    </main>
  );
}