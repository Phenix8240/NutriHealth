import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

const initialForm = {
  fullName: "",
  email: "",
  password: "",
  phone: "",
  gender: "Male",
  dateOfBirth: "",
};

const SIGNUP_URL = "/api/users";

export default function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null); // { type: "success" | "error", message }

  function handleChange(field) {
    return (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus(null);
    setLoading(true);

    const payload = {
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      password: form.password,
      phone: form.phone.trim(),
      gender: form.gender,
      dateOfBirth: form.dateOfBirth,
      role: "USER",
    };

    console.groupCollapsed("[Signup] POST", SIGNUP_URL);
    console.log("Payload:", { ...payload, password: "••••••" });

    try {
      const response = await axios.post(SIGNUP_URL, payload);

      console.log("Status:", response.status);
      console.log("Response data:", response.data);
      console.groupEnd();

      setStatus({ type: "success", message: "Account created! Redirecting to login…" });
      setForm(initialForm);
      setTimeout(() => navigate("/login"), 1200);
    } catch (err) {
      console.error("Signup request failed:", err);
      console.error("Server response:", err.response?.data);
      console.groupEnd();

      let message = "Something went wrong. Please try again.";
      if (err.response) {
        const data = err.response.data;
        message =
          (typeof data === "string" && data) ||
          data?.message ||
          `Registration failed (status ${err.response.status}).`;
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
      <div className="bg-white shadow-xl rounded-3xl w-full max-w-lg p-10 border border-[var(--color-border)]">
        <h2 className="font-display text-3xl font-semibold text-center text-[var(--color-primary-dark)] mb-2">
          Create your account
        </h2>
        <p className="text-center text-sm text-[var(--color-text-muted)] mb-8">
          Start your personalized health journey today.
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
            type="text"
            placeholder="Full name"
            required
            value={form.fullName}
            onChange={handleChange("fullName")}
            className="w-full border border-[var(--color-border)] rounded-lg p-3 focus:border-[var(--color-primary)] outline-none"
          />

          <input
            type="email"
            placeholder="Email"
            required
            value={form.email}
            onChange={handleChange("email")}
            className="w-full border border-[var(--color-border)] rounded-lg p-3 focus:border-[var(--color-primary)] outline-none"
          />

          <input
            type="password"
            placeholder="Password"
            required
            minLength={6}
            value={form.password}
            onChange={handleChange("password")}
            className="w-full border border-[var(--color-border)] rounded-lg p-3 focus:border-[var(--color-primary)] outline-none"
          />

          <input
            type="text"
            placeholder="Phone"
            value={form.phone}
            onChange={handleChange("phone")}
            className="w-full border border-[var(--color-border)] rounded-lg p-3 focus:border-[var(--color-primary)] outline-none"
          />

          <select
            value={form.gender}
            onChange={handleChange("gender")}
            className="w-full border border-[var(--color-border)] rounded-lg p-3 focus:border-[var(--color-primary)] outline-none"
          >
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </select>

          <input
            type="date"
            value={form.dateOfBirth}
            onChange={handleChange("dateOfBirth")}
            className="w-full border border-[var(--color-border)] rounded-lg p-3 focus:border-[var(--color-primary)] outline-none"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[var(--color-primary)] text-white py-3 rounded-lg font-semibold hover:bg-[var(--color-primary-dark)] transition-colors disabled:opacity-60"
          >
            {loading ? "Creating account…" : "Sign up"}
          </button>
        </form>

        <p className="text-center mt-6 text-sm text-[var(--color-text-muted)]">
          Already have an account?{" "}
          <Link to="/login" className="text-[var(--color-primary)] font-semibold">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}