import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../components/AuthContext";

const MEAL_SLOTS = [
  { key: "breakfast", label: "Breakfast" },
  { key: "lunch", label: "Lunch" },
  { key: "dinner", label: "Dinner" },
  { key: "snacks", label: "Snacks" },
];

function StatusBanner({ status }) {
  if (!status) return null;
  return (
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
  );
}

function RecipeCard({ recipe }) {
  // Field names from Spoonacular can vary slightly by endpoint —
  // fall back gracefully so a missing field never breaks the UI.
  const title = recipe.title || recipe.name || "Suggested recipe";
  const image = recipe.image || recipe.imageUrl;
  const url = recipe.sourceUrl || recipe.url;
  const minutes = recipe.readyInMinutes;

  const Wrapper = url ? "a" : "div";
  const wrapperProps = url ? { href: url, target: "_blank", rel: "noreferrer" } : {};

  return (
    <Wrapper
      {...wrapperProps}
      className="block rounded-2xl border border-[var(--color-border)] overflow-hidden hover:shadow-md transition-shadow bg-white"
    >
      {image && <img src={image} alt={title} className="w-full h-32 object-cover" />}
      <div className="p-3">
        <p className="text-sm font-medium text-[var(--color-text)] line-clamp-2">{title}</p>
        {minutes && (
          <p className="text-xs text-[var(--color-text-muted)] mt-1">{minutes} min</p>
        )}
      </div>
    </Wrapper>
  );
}

export default function MealPlanPage() {
  const { user } = useAuth();

  const [healthProfileId, setHealthProfileId] = useState(null);
  const [mealPlan, setMealPlan] = useState(null);
  const [suggestions, setSuggestions] = useState({});
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [status, setStatus] = useState(null);
  const [noProfile, setNoProfile] = useState(false);

  const loadEverything = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    setStatus(null);

    console.groupCollapsed("[MealPlan] Loading health profile + meal plan");
    try {
      const profileRes = await axios.get(`/api/health-profile/user/${user.id}`);
      const profileId = profileRes.data.id;
      console.log("Health profile:", profileRes.data);
      setHealthProfileId(profileId);
      setNoProfile(false);

      try {
        const mealRes = await axios.get(`/api/meal-plan/${profileId}`);
        console.log("Existing meal plan:", mealRes.data);
        setMealPlan(mealRes.data);
      } catch (mealErr) {
        if (mealErr.response?.status === 404) {
          console.log("No meal plan yet — user can generate one.");
          setMealPlan(null);
        } else {
          throw mealErr;
        }
      }
    } catch (err) {
      console.error("Failed to load:", err);
      if (err.response?.status === 404) {
        // No health profile yet at all
        setNoProfile(true);
      } else {
        setStatus({
          type: "error",
          message: "Could not load your meal plan. Please try again.",
        });
      }
    } finally {
      console.groupEnd();
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadEverything();
  }, [loadEverything]);

  async function handleGenerate() {
    if (!healthProfileId) return;
    setGenerating(true);
    setStatus(null);

    const url = `/api/meal-plan/generate/${healthProfileId}`;
    console.groupCollapsed("[MealPlan] POST", url);

    try {
      const res = await axios.post(url);
      console.log("Response:", res.data);
      console.groupEnd();

      setMealPlan(res.data.mealPlan);
      setSuggestions(res.data.suggestions || {});
      setStatus({ type: "success", message: "Your meal plan is ready!" });
    } catch (err) {
      console.error("Failed to generate meal plan:", err);
      console.groupEnd();

      if (err.response?.status === 409) {
        setStatus({ type: "error", message: "A meal plan already exists — try regenerating instead." });
        loadEverything();
      } else {
        setStatus({
          type: "error",
          message: err.response?.data || "Could not generate a meal plan. Please try again.",
        });
      }
    } finally {
      setGenerating(false);
    }
  }

  async function handleRegenerate() {
    if (!healthProfileId) return;
    setGenerating(true);
    setStatus(null);

    const url = `/api/meal-plan/regenerate/${healthProfileId}`;
    console.groupCollapsed("[MealPlan] PUT", url);

    try {
      const res = await axios.put(url);
      console.log("Response:", res.data);
      console.groupEnd();

      setMealPlan(res.data.mealPlan);
      setSuggestions(res.data.suggestions || {});
      setStatus({ type: "success", message: "Meal plan regenerated based on your latest profile." });
    } catch (err) {
      console.error("Failed to regenerate meal plan:", err);
      console.groupEnd();
      setStatus({
        type: "error",
        message: err.response?.data || "Could not regenerate your meal plan. Please try again.",
      });
    } finally {
      setGenerating(false);
    }
  }

  if (!user) return null;

  return (
    <div className="min-h-screen pt-28 pb-20 px-6 bg-[var(--color-bg)]">
      <div className="max-w-4xl mx-auto">
        <p className="text-xs font-semibold tracking-widest uppercase text-[var(--color-primary)]">
          AI meal plan
        </p>
        <h1 className="font-display text-3xl font-semibold text-[var(--color-primary-dark)] mt-1 mb-8">
          Your personalized meal plan
        </h1>

        <StatusBanner status={status} />

        {loading ? (
          <p className="text-sm text-[var(--color-text-muted)]">Loading…</p>
        ) : noProfile ? (
          <div className="bg-white rounded-3xl border border-[var(--color-border)] p-8 text-center">
            <p className="text-[var(--color-text-muted)]">
              You need a health profile before we can build a meal plan for you.
            </p>
            <Link
              to="/dashboard"
              className="inline-block mt-4 bg-[var(--color-primary)] text-white px-6 py-2.5 rounded-full font-semibold hover:bg-[var(--color-primary-dark)]"
            >
              Set up health profile
            </Link>
          </div>
        ) : !mealPlan ? (
          <div className="bg-white rounded-3xl border border-[var(--color-border)] p-8 text-center">
            <p className="text-[var(--color-text-muted)]">
              No meal plan yet. Generate one based on your current health profile.
            </p>
            <button
              onClick={handleGenerate}
              disabled={generating}
              className="inline-block mt-4 bg-[var(--color-primary)] text-white px-6 py-2.5 rounded-full font-semibold hover:bg-[var(--color-primary-dark)] disabled:opacity-60"
            >
              {generating ? "Generating…" : "Generate meal plan"}
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl border border-[var(--color-border)] p-8">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-sm text-[var(--color-text-muted)]">Total calories</p>
                  <p className="font-display text-3xl font-semibold text-[var(--color-primary)]">
                    {mealPlan.totalCalories ? Math.round(mealPlan.totalCalories) : "—"} kcal
                  </p>
                </div>
                <button
                  onClick={handleRegenerate}
                  disabled={generating}
                  className="text-sm font-semibold text-[var(--color-primary-dark)] px-4 py-2 rounded-full border border-[var(--color-border)] hover:bg-[var(--color-primary-light)] disabled:opacity-60"
                >
                  {generating ? "Regenerating…" : "Regenerate"}
                </button>
              </div>

              {mealPlan.aiSuggestion && (
                <div className="bg-[var(--color-primary-light)] rounded-xl p-4 text-sm text-[var(--color-primary-dark)]">
                  💡 {mealPlan.aiSuggestion}
                </div>
              )}
            </div>

            {MEAL_SLOTS.map((slot) => (
              <div key={slot.key} className="bg-white rounded-3xl border border-[var(--color-border)] p-8">
                <h2 className="font-display text-xl font-semibold text-[var(--color-primary-dark)] mb-2">
                  {slot.label}
                </h2>
                <p className="text-sm text-[var(--color-text)] mb-4">
                  {mealPlan[slot.key] || "Not specified"}
                </p>

                {suggestions[slot.key]?.length > 0 && (
                  <div className="grid sm:grid-cols-3 gap-4">
                    {suggestions[slot.key].map((recipe, i) => (
                      <RecipeCard key={recipe.id || i} recipe={recipe} />
                    ))}
                  </div>
                )}
              </div>
            ))}

            <p className="text-xs text-[var(--color-text-muted)] text-center">
              Edited your health profile?{" "}
              <button
                onClick={handleRegenerate}
                className="underline hover:text-[var(--color-primary)]"
              >
                Regenerate your meal plan
              </button>{" "}
              to reflect the changes.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}