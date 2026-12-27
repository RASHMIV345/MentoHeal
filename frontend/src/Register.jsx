
import { useState } from "react";
import api from "./api";

export default function Register({ onRegistered, onShowLogin }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const register = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMessage("Creating account...");

    try {
      await api.get("/auth/csrf");

      await api.post("/auth/register", {
        name,
        email,
        password
      });

      setMessage("Account created successfully!");
      onRegistered();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Registration failed."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login-page">
      <form onSubmit={register} className="login-card">
        <h1>Join Mindora</h1>
        <p>Create your account to get started.</p>

        <input
          placeholder="Name"
          value={name}
          onChange={e => setName(e.target.value)}
          required
        />

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password (12–72 characters)"
          value={password}
          onChange={e => setPassword(e.target.value)}
          minLength={12}
          maxLength={72}
          required
        />

        <button type="submit" disabled={busy}>
          {busy ? "Creating..." : "Create account"}
        </button>

        <p>{message}</p>

        <button type="button" onClick={onShowLogin}>
          Back to login
        </button>
      </form>
    </div>
  );
}
