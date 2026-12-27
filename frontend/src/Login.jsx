
import { useState } from "react";
import api from "./api";

export default function Login({ onLogin, onShowRegister }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const login = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMessage("Logging in...");

    try {
      await api.get("/auth/csrf");

      await api.post("/auth/login", {
        email,
        password
      });

      await onLogin();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Login failed. Check your details."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login-page">
      <form onSubmit={login} className="login-card">
        <h1>Welcome to Mindora</h1>
        <p>Your space to pause, reflect and grow.</p>

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
        />

        <button type="submit" disabled={busy}>
          {busy ? "Please wait..." : "Log in"}
        </button>

        <p>{message}</p>

        <button type="button" onClick={onShowRegister}>
          Create an account
        </button>
      </form>
    </div>
  );
}
