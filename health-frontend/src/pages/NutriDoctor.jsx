import { useState } from "react";
import axios from "axios";
import { useAuth } from "../components/AuthContext";

const CONSULT_URL = "/api/ai-doctor/consult";

const initialForm = {
  symptomsDescription: "",
  existingConditions: "",
  currentMedications: "",
  allergies: "",
  temperatureCelsius: "",
  spo2Percent: "",
  heartRateBpm: "",
  respiratoryRate: "",
};

// "asthma, mild anxiety" -> ["asthma", "mild anxiety"]
function toList(str) {
  return str
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

const RISK_STYLES = {
  HIGH: "bg-[#FBEAE3] text-[#C05A3B] border-[#C05A3B]/30",
  MEDIUM: "bg-[#FDF3E0] text-[#B4791F] border-[#B4791F]/30",
  LOW: "bg-[var(--color-primary-light)] text-[var(--color-primary-dark)] border-[var(--color-primary)]/30",
};

export default function NutriDoctor() {
  const { user } = useAuth();
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  function handleChange(field) {
    return (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setResult(null);

    if (!user?.id) {
      setError("You need to be logged in to start a consultation.");
      return;
    }

    const payload = {
      userId: user.id,
      symptomsDescription: form.symptomsDescription.trim(),
      existingConditions: toList(form.existingConditions),
      currentMedications: toList(form.currentMedications),
      allergies: toList(form.allergies),
      temperatureCelsius: form.temperatureCelsius === "" ? null : Number(form.temperatureCelsius),
      spo2Percent: form.spo2Percent === "" ? null : Number(form.spo2Percent),
      heartRateBpm: form.heartRateBpm === "" ? null : Number(form.heartRateBpm),
      respiratoryRate: form.respiratoryRate === "" ? null : Number(form.respiratoryRate),
    };

    setLoading(true);
    console.groupCollapsed("[NutriDoctor] POST", CONSULT_URL);
    console.log("Payload:", payload);

    try {
      const response = await axios.post(CONSULT_URL, payload);
      console.log("Status:", response.status);
      console.log("Response data:", response.data);
      console.groupEnd();
      setResult(response.data);
    } catch (err) {
      console.error("Consultation request failed:", err);
      console.error("Server response:", err.response?.data);
      console.groupEnd();

      let message = "Something went wrong. Please try again.";
      if (err.response) {
        const data = err.response.data;
        message =
          (typeof data === "string" && data) ||
          data?.message ||
          `Consultation failed (status ${err.response.status}).`;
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
          AI-assisted triage
        </p>
        <h1 className="font-display text-4xl font-semibold text-center mt-2 text-[var(--color-primary-dark)]">
          NutriDoctor
        </h1>
        <p className="text-center text-[var(--color-text-muted)] mt-3 max-w-xl mx-auto">
          Describe your symptoms and vitals for an automated triage assessment.
          This does not replace professional medical advice — for emergencies,
          contact local emergency services immediately.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-10 bg-white shadow-xl rounded-3xl p-8 border border-[var(--color-border)] space-y-5"
        >
          <div>
            <label className="block text-sm font-semibold text-[var(--color-primary-dark)] mb-1">
              Describe your symptoms
            </label>
            <textarea
              required
              rows={4}
              placeholder="e.g. Persistent dry cough, mild fever, feeling breathless when climbing stairs."
              value={form.symptomsDescription}
              onChange={handleChange("symptomsDescription")}
              className="w-full border border-[var(--color-border)] rounded-lg p-3 focus:border-[var(--color-primary)] outline-none resize-none"
            />
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold text-[var(--color-primary-dark)] mb-1">
                Existing conditions
              </label>
              <input
                type="text"
                placeholder="asthma, diabetes"
                value={form.existingConditions}
                onChange={handleChange("existingConditions")}
                className="w-full border border-[var(--color-border)] rounded-lg p-3 focus:border-[var(--color-primary)] outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[var(--color-primary-dark)] mb-1">
                Current medications
              </label>
              <input
                type="text"
                placeholder="inhaler, metformin"
                value={form.currentMedications}
                onChange={handleChange("currentMedications")}
                className="w-full border border-[var(--color-border)] rounded-lg p-3 focus:border-[var(--color-primary)] outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[var(--color-primary-dark)] mb-1">
                Allergies
              </label>
              <input
                type="text"
                placeholder="penicillin"
                value={form.allergies}
                onChange={handleChange("allergies")}
                className="w-full border border-[var(--color-border)] rounded-lg p-3 focus:border-[var(--color-primary)] outline-none"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-semibold text-[var(--color-primary-dark)] mb-1">
                Temp (°C)
              </label>
              <input
                type="number"
                step="0.1"
                placeholder="38.7"
                value={form.temperatureCelsius}
                onChange={handleChange("temperatureCelsius")}
                className="w-full border border-[var(--color-border)] rounded-lg p-3 focus:border-[var(--color-primary)] outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[var(--color-primary-dark)] mb-1">
                SpO₂ (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                placeholder="93"
                value={form.spo2Percent}
                onChange={handleChange("spo2Percent")}
                className="w-full border border-[var(--color-border)] rounded-lg p-3 focus:border-[var(--color-primary)] outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[var(--color-primary-dark)] mb-1">
                Heart rate (bpm)
              </label>
              <input
                type="number"
                placeholder="112"
                value={form.heartRateBpm}
                onChange={handleChange("heartRateBpm")}
                className="w-full border border-[var(--color-border)] rounded-lg p-3 focus:border-[var(--color-primary)] outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[var(--color-primary-dark)] mb-1">
                Resp. rate
              </label>
              <input
                type="number"
                placeholder="22"
                value={form.respiratoryRate}
                onChange={handleChange("respiratoryRate")}
                className="w-full border border-[var(--color-border)] rounded-lg p-3 focus:border-[var(--color-primary)] outline-none"
              />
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
            {loading ? "Analyzing…" : "Get triage assessment"}
          </button>
        </form>

        {result && (
          <div className="mt-8 bg-white shadow-xl rounded-3xl p-8 border border-[var(--color-border)] space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <h2 className="font-display text-2xl font-semibold text-[var(--color-primary-dark)]">
                Assessment result
              </h2>
              <span
                className={`text-xs font-bold uppercase tracking-wide px-3 py-1.5 rounded-full border ${
                  RISK_STYLES[result.triageRiskLevel] ||
                  "bg-gray-100 text-gray-700 border-gray-300"
                }`}
              >
                {result.triageRiskLevel} risk
              </span>
            </div>

            {result.aiCallSkippedDueToEmergency && (
              <div className="rounded-xl px-4 py-3 text-sm font-medium bg-[#FBEAE3] text-[#C05A3B]">
                🚨 This was flagged as a potential emergency. Please seek
                in-person medical care immediately.
              </div>
            )}

            {result.disclaimer && (
              <p className="text-xs text-[var(--color-text-muted)] italic">
                {result.disclaimer}
              </p>
            )}

            {result.triageRedFlagReasons?.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-[var(--color-primary-dark)] mb-2">
                  Red flags identified
                </h3>
                <ul className="space-y-1">
                  {result.triageRedFlagReasons.map((reason) => (
                    <li
                      key={reason}
                      className="text-sm text-[#C05A3B] flex items-start gap-2"
                    >
                      <span>⚠️</span>
                      <span>{reason}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {result.possibleConditions?.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-[var(--color-primary-dark)] mb-2">
                  Possible conditions
                </h3>
                <div className="space-y-3">
                  {result.possibleConditions.map((cond) => (
                    <div
                      key={cond.conditionName}
                      className="rounded-xl border border-[var(--color-border)] p-4"
                    >
                      <div className="flex items-center justify-between">
                        <p className="font-semibold text-[var(--color-primary-dark)]">
                          {cond.conditionName}
                        </p>
                        <span className="text-xs text-[var(--color-text-muted)]">
                          {Math.round(cond.confidenceScore * 100)}% confidence
                        </span>
                      </div>
                      <p className="text-sm text-[var(--color-text-muted)] mt-1">
                        {cond.reasoning}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.homeCareAdvice && (
              <div>
                <h3 className="text-sm font-semibold text-[var(--color-primary-dark)] mb-2">
                  Home care advice
                </h3>
                <p className="text-sm text-[var(--color-text)]">
                  {result.homeCareAdvice}
                </p>
              </div>
            )}

            {result.symptomsToWatchFor?.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-[var(--color-primary-dark)] mb-2">
                  Watch for
                </h3>
                <div className="flex flex-wrap gap-2">
                  {result.symptomsToWatchFor.map((symptom) => (
                    <span
                      key={symptom}
                      className="text-xs font-medium px-3 py-1.5 rounded-full bg-[var(--color-primary-light)] text-[var(--color-primary-dark)]"
                    >
                      {symptom}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {result.recommendedSpecialist && (
              <div className="rounded-xl bg-[var(--color-primary-light)] px-4 py-3">
                <p className="text-sm text-[var(--color-primary-dark)]">
                  <span className="font-semibold">Recommended specialist: </span>
                  {result.recommendedSpecialist}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}