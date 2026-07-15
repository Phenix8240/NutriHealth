import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../components/AuthContext";

const LOGIN_LOOKUP_URL = "/api/users/email";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus(null);
    setLoading(true);

    const url = `${LOGIN_LOOKUP_URL}/${encodeURIComponent(email.trim())}`;
    console.groupCollapsed("[Login] GET", url);

    try {
      const response = await axios.get(url);
      const user = response.data;

      console.log("Status:", response.status);
      console.log("User fetched:", user);
      console.groupEnd();

      // NOTE: comparing the password in the browser only works because
      // there is no dedicated /api/auth/login endpoint yet. Replace this
      // with a real server-side login call (hashed password check) before
      // going to production — and stop returning `password` from the API.
      if (user.password === password) {
        const { password: _omit, ...safeUser } = user;
        login(safeUser);

        setStatus({ type: "success", message: "Login successful! Redirecting…" });
        setTimeout(() => navigate("/dashboard"), 800);
      } else {
        setStatus({ type: "error", message: "Invalid email or password." });
      }
    } catch (err) {
      console.error("Login lookup failed:", err);
      console.error("Server response:", err.response?.data);
      console.groupEnd();

      let message = "Something went wrong. Please try again.";
      if (err.response) {
        if (err.response.status === 404) {
          message = "Invalid email or password.";
        } else {
          const data = err.response.data;
          message =
            (typeof data === "string" && data) ||
            data?.message ||
            `Login failed (status ${err.response.status}).`;
        }
      } else if (err.request) {
        message = "Cannot connect to the server. Is Spring Boot running on port 8080?";
      }

      setStatus({ type: "error", message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-28 bg-gradient-to-b from-[var(--color-primary-light)] to-[var(--color-bg)]">
      <div className="bg-white shadow-xl rounded-3xl w-full max-w-md p-10 border border-[var(--color-border)]">
        <h2 className="font-display text-3xl font-semibold text-center text-[var(--color-primary-dark)] mb-2">
          Welcome back
        </h2>
        <p className="text-center text-sm text-[var(--color-text-muted)] mb-8">
          Log in to continue your health journey.
        </p>

        {status && (
          <div
            role="status"
            className={`mb-6 rounded-xl px-4 py-3 text-sm font-medium ${
              status.type === "success"
                ? "bg-[var(--color-primary-light)] text-[var(--color-primary-dark)]"
                : "bg-[#FBEAE3] text-[#C05A3B]"
            }`}
          >
            {status.type === "success" ? "✅ " : "❌ "}
            {status.message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            placeholder="Email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-[var(--color-border)] rounded-lg p-3 focus:border-[var(--color-primary)] outline-none"
          />

          <input
            type="password"
            placeholder="Password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border border-[var(--color-border)] rounded-lg p-3 focus:border-[var(--color-primary)] outline-none"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[var(--color-primary)] text-white py-3 rounded-lg font-semibold hover:bg-[var(--color-primary-dark)] transition-colors disabled:opacity-60"
          >
            {loading ? "Logging in…" : "Log in"}
          </button>
        </form>

        <p className="text-center mt-6 text-sm text-[var(--color-text-muted)]">
          Don't have an account?{" "}
          <Link to="/signup" className="text-[var(--color-primary)] font-semibold">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}