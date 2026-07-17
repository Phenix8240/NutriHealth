import { useState } from "react";
import axios from "axios";

// Adjust this to match your actual Spring Boot controller mapping —
// assumed to accept the FitnessRequest body directly and proxy to
// MlServiceClient.getFitnessPlan() under the hood.
const FITNESS_URL = "/api/fitness/predict";

// ======================
// FITNESS GOALS
// ======================
const GOALS = [
  { value: "fat_loss", label: "Fat Loss" },
  { value: "muscle_gain", label: "Muscle Gain" },
  { value: "weight_gain", label: "Weight Gain" },
  { value: "strength", label: "Strength" },
  { value: "endurance", label: "Endurance" },
  { value: "general_fitness", label: "General Fitness" },
  { value: "athletic_performance", label: "Athletic Performance" },
  { value: "flexibility", label: "Flexibility & Mobility" },
  { value: "rehabilitation", label: "Rehabilitation" },
  { value: "posture", label: "Improve Posture" },
];

// ======================
// EXPERIENCE LEVEL
// ======================
const LEVELS = [
  "beginner",
  "novice",
  "intermediate",
  "advanced",
  "professional",
];

// ======================
// AVAILABLE EQUIPMENT
// ======================
const EQUIPMENT_OPTIONS = [
  { value: "none", label: "Bodyweight Only" },
  { value: "dumbbells", label: "Dumbbells" },
  { value: "barbell", label: "Barbell" },
  { value: "kettlebell", label: "Kettlebell" },
  { value: "resistance_band", label: "Resistance Band" },
  { value: "medicine_ball", label: "Medicine Ball" },
  { value: "pull_up_bar", label: "Pull-up Bar" },
  { value: "cable_machine", label: "Cable Machine" },
  { value: "smith_machine", label: "Smith Machine" },
  { value: "bench", label: "Workout Bench" },
  { value: "treadmill", label: "Treadmill" },
  { value: "exercise_bike", label: "Exercise Bike" },
  { value: "rowing_machine", label: "Rowing Machine" },
  { value: "elliptical", label: "Elliptical" },
  { value: "gym", label: "Full Gym Access" },
];

const INJURY_OPTIONS = [
  { value: "none", label: "No Injury" },
  { value: "knee", label: "Knee Injury" },
  { value: "shoulder", label: "Shoulder Injury" },
  { value: "lower_back", label: "Lower Back Pain" },
  { value: "neck", label: "Neck Pain" },
  { value: "wrist", label: "Wrist Injury" },
  { value: "elbow", label: "Elbow Injury" },
  { value: "ankle", label: "Ankle Injury" },
  { value: "hip", label: "Hip Pain" },
  { value: "hamstring", label: "Hamstring Injury" },
  { value: "acl", label: "ACL Recovery" },
];

const initialForm = {
  goal: "general_fitness",
  experienceLevel: "beginner",
  daysPerWeek: 3,
  sessionMinutes: 45,
  equipment: ["none"],
  injuries: [],
};

function toggleInList(list, value) {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

export default function Fitness() {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  function handleField(field) {
    return (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));
  }

  function handleEquipmentToggle(value) {
    setForm((prev) => {
      // "none" is exclusive — picking real equipment clears it, and vice versa
      if (value === "none") {
        return { ...prev, equipment: ["none"] };
      }
      const next = toggleInList(prev.equipment.filter((v) => v !== "none"), value);
      return { ...prev, equipment: next.length ? next : ["none"] };
    });
  }

  function handleInjuryToggle(value) {
    setForm((prev) => ({ ...prev, injuries: toggleInList(prev.injuries, value) }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setResult(null);

    const payload = {
      goal: form.goal,
      experienceLevel: form.experienceLevel,
      daysPerWeek: Number(form.daysPerWeek),
      sessionMinutes: Number(form.sessionMinutes),
      equipment: form.equipment,
      injuries: form.injuries,
    };

    setLoading(true);
    console.groupCollapsed("[Fitness] POST", FITNESS_URL);
    console.log("Payload:", payload);

    try {
      const response = await axios.post(FITNESS_URL, payload);
      console.log("Status:", response.status);
      console.log("Response data:", response.data);
      console.groupEnd();
      setResult(response.data);
    } catch (err) {
      console.error("Fitness plan request failed:", err);
      console.error("Server response:", err.response?.data);
      console.groupEnd();

      let message = "Something went wrong. Please try again.";
      if (err.response) {
        const data = err.response.data;
        message =
          (typeof data === "string" && data) ||
          data?.message ||
          `Plan generation failed (status ${err.response.status}).`;
      } else if (err.request) {
        message = "Cannot connect to the server. Is Spring Boot running on port 8080?";
      }
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen px-6 py-16 bg-gradient-to-b from-[var(--color-primary-light)] to-[var(--color-bg)]">
      <div className="max-w-3xl mx-auto">
        <p className="text-xs font-semibold tracking-widest uppercase text-[var(--color-primary)] text-center">
          AI-generated program
        </p>
        <h1 className="font-display text-4xl font-semibold text-center mt-2 text-[var(--color-primary-dark)]">
          Fitness Planner
        </h1>
        <p className="text-center text-[var(--color-text-muted)] mt-3 max-w-xl mx-auto">
          Tell us your goal, experience, and what you have access to — we'll
          build a weekly training split around it.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-10 bg-white shadow-xl rounded-3xl p-8 border border-[var(--color-border)] space-y-6"
        >
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-[var(--color-primary-dark)] mb-1">
                Goal
              </label>
              <select
                value={form.goal}
                onChange={handleField("goal")}
                className="w-full border border-[var(--color-border)] rounded-lg p-3 focus:border-[var(--color-primary)] outline-none"
              >
                {GOALS.map((g) => (
                  <option key={g.value} value={g.value}>
                    {g.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[var(--color-primary-dark)] mb-1">
                Experience level
              </label>
              <select
                value={form.experienceLevel}
                onChange={handleField("experienceLevel")}
                className="w-full border border-[var(--color-border)] rounded-lg p-3 focus:border-[var(--color-primary)] outline-none"
              >
                {LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl.charAt(0).toUpperCase() + lvl.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-[var(--color-primary-dark)] mb-1">
                Days per week
              </label>
              <input
                type="number"
                min={2}
                max={6}
                value={form.daysPerWeek}
                onChange={handleField("daysPerWeek")}
                className="w-full border border-[var(--color-border)] rounded-lg p-3 focus:border-[var(--color-primary)] outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[var(--color-primary-dark)] mb-1">
                Session length (minutes)
              </label>
              <input
                type="number"
                min={15}
                max={120}
                step={5}
                value={form.sessionMinutes}
                onChange={handleField("sessionMinutes")}
                className="w-full border border-[var(--color-border)] rounded-lg p-3 focus:border-[var(--color-primary)] outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[var(--color-primary-dark)] mb-2">
              Available equipment
            </label>
            <div className="flex flex-wrap gap-2">
              {EQUIPMENT_OPTIONS.map((opt) => {
                const active = form.equipment.includes(opt.value);
                return (
                  <button
                    type="button"
                    key={opt.value}
                    onClick={() => handleEquipmentToggle(opt.value)}
                    className={`text-sm font-medium px-4 py-2 rounded-full border transition-colors ${
                      active
                        ? "bg-[var(--color-primary)] text-white border-[var(--color-primary)]"
                        : "border-[var(--color-border)] text-[var(--color-text-muted)] hover:bg-[var(--color-primary-light)]"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[var(--color-primary-dark)] mb-2">
              Any injuries to work around?
            </label>
            <div className="flex flex-wrap gap-2">
              {INJURY_OPTIONS.map((opt) => {
                const active = form.injuries.includes(opt.value);
                return (
                  <button
                    type="button"
                    key={opt.value}
                    onClick={() => handleInjuryToggle(opt.value)}
                    className={`text-sm font-medium px-4 py-2 rounded-full border transition-colors ${
                      active
                        ? "bg-[#C05A3B] text-white border-[#C05A3B]"
                        : "border-[var(--color-border)] text-[var(--color-text-muted)] hover:bg-[#FBEAE3]"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <div
              role="status"
              className="rounded-xl px-4 py-3 text-sm font-medium bg-[#FBEAE3] text-[#C05A3B]"
            >
              ❌ {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[var(--color-primary)] text-white py-3 rounded-lg font-semibold hover:bg-[var(--color-primary-dark)] transition-colors disabled:opacity-60"
          >
            {loading ? "Building your plan…" : "Generate weekly plan"}
          </button>
        </form>

        {result && (
          <div className="mt-8 space-y-6">
            <div className="bg-white shadow-xl rounded-3xl p-8 border border-[var(--color-border)]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-semibold text-[var(--color-primary-dark)]">
                  Your weekly plan
                </h2>
                <span className="text-xs font-bold uppercase tracking-wide px-3 py-1.5 rounded-full bg-[var(--color-primary-light)] text-[var(--color-primary-dark)]">
                  {result.days_per_week} days · {result.session_minutes} min
                </span>
              </div>

              {result.notes?.length > 0 && (
                <div className="mt-4 space-y-2">
                  {result.notes.map((note) => (
                    <p
                      key={note}
                      className="text-sm text-[var(--color-text-muted)] flex items-start gap-2"
                    >
                      <span>💡</span>
                      <span>{note}</span>
                    </p>
                  ))}
                </div>
              )}
            </div>

            {result.weekly_plan?.map((day) => (
              <div
                key={day.day}
                className="bg-white shadow-xl rounded-3xl p-8 border border-[var(--color-border)]"
              >
                <div className="flex items-baseline justify-between flex-wrap gap-2">
                  <h3 className="font-display text-xl font-semibold text-[var(--color-primary-dark)]">
                    {day.day}
                  </h3>
                  <span className="text-sm font-medium text-[var(--color-primary)]">
                    {day.focus}
                  </span>
                </div>

                {day.warmup?.length > 0 && (
                  <div className="mt-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)] mb-2">
                      Warm-up
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {day.warmup.map((w) => (
                        <span
                          key={w.name}
                          className="text-xs font-medium px-3 py-1.5 rounded-full bg-[var(--color-primary-light)] text-[var(--color-primary-dark)]"
                        >
                          {w.name} · {w.duration_sec}s
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-5 space-y-3">
                  {day.exercises?.map((ex) => (
                    <div
                      key={ex.name}
                      className="rounded-xl border border-[var(--color-border)] p-4 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div>
                        <p className="font-semibold text-[var(--color-primary-dark)]">
                          {ex.name}
                        </p>
                        <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
                          {ex.muscle}
                        </p>
                        {ex.substituted_for_injury && (
                          <p className="text-xs text-[#C05A3B] mt-1">
                            Swapped from {ex.substituted_for_injury} (injury-aware)
                          </p>
                        )}
                      </div>
                      <div className="flex gap-4 text-sm text-[var(--color-text)]">
                        <span>
                          <span className="font-semibold">{ex.sets}</span> sets
                        </span>
                        <span>
                          <span className="font-semibold">{ex.reps}</span> reps
                        </span>
                        <span>{ex.rest_seconds}s rest</span>
                        <span>RPE {ex.target_rpe}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {day.cooldown?.length > 0 && (
                  <div className="mt-5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)] mb-2">
                      Cool-down
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {day.cooldown.map((c) => (
                        <span
                          key={c.name}
                          className="text-xs font-medium px-3 py-1.5 rounded-full bg-gray-100 text-[var(--color-text-muted)]"
                        >
                          {c.name} · {c.duration_sec}s
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}