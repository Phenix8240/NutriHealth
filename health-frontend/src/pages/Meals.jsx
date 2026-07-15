import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../components/AuthContext";

const GALLERY = [
  {
    key: "breakfast",
    label: "Breakfast",
    tagline: "Start the day with steady energy",
    items: [
      {
        title: "Avocado toast & eggs",
        img: "https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=500&q=80",
      },
      {
        title: "Greek yogurt & berries",
        img: "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=500&q=80",
      },
      {
        title: "Whole-grain pancakes",
        img: "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&w=500&q=80",
      },
    ],
  },
  {
    key: "lunch",
    label: "Lunch",
    tagline: "Balanced plates to power the afternoon",
    items: [
      {
        title: "Grilled chicken salad",
        img: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=80",
      },
      {
        title: "Buddha bowl",
        img: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=500&q=80",
      },
      {
        title: "Veggie wrap",
        img: "https://images.unsplash.com/photo-1600891964599-f61ba0e24092?auto=format&fit=crop&w=500&q=80",
      },
    ],
  },
  {
    key: "dinner",
    label: "Dinner",
    tagline: "Lighter, wholesome plates to wind down",
    items: [
      {
        title: "Baked salmon & greens",
        img: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=500&q=80",
      },
      {
        title: "Vegetable stir-fry",
        img: "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=500&q=80",
      },
      {
        title: "Whole-wheat pasta primavera",
        img: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=500&q=80",
      },
    ],
  },
  {
    key: "snacks",
    label: "Snacks",
    tagline: "Small bites to keep energy steady",
    items: [
      {
        title: "Mixed nuts & trail mix",
        img: "https://www.hamptonfarms.com/cdn/shop/articles/mixed_nuts_trail_mix__snack.jpg?v=1709044815&width=1600",
      },
      {
        title: "Green smoothie",
        img: "https://images.unsplash.com/photo-1502741338009-cac2772e18bc?auto=format&fit=crop&w=500&q=80",
      },
      {
        title: "Fresh fruit bowl",
        img: "https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?auto=format&fit=crop&w=500&q=80",
      },
    ],
  },
];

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
        {minutes && <p className="text-xs text-[var(--color-text-muted)] mt-1">{minutes} min</p>}
      </div>
    </Wrapper>
  );
}

/** Gallery of curated healthy meal images, grouped by time of day. */
function MealGallery() {
  return (
    <div className="space-y-14">
      {GALLERY.map((section) => (
        <div key={section.key}>
          <div className="flex items-baseline justify-between mb-5">
            <h2 className="font-display text-2xl font-semibold text-[var(--color-primary-dark)]">
              {section.label}
            </h2>
            <p className="text-sm text-[var(--color-text-muted)]">{section.tagline}</p>
          </div>
          <div className="grid sm:grid-cols-3 gap-6">
            {section.items.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl overflow-hidden border border-[var(--color-border)] bg-white"
              >
                <img src={item.img} alt={item.title} className="w-full h-40 object-cover" />
                <p className="p-3 text-sm font-medium text-[var(--color-text)]">{item.title}</p>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/** Generator section: builds/regenerates the user's AI meal plan from their health profile. */
function MealPlanGenerator() {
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

    console.groupCollapsed("[Meals] Loading health profile + meal plan");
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
        setNoProfile(true);
      } else {
        setStatus({ type: "error", message: "Could not load your meal plan. Please try again." });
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
    console.groupCollapsed("[Meals] POST", url);

    try {
      const res = await axios.post(url, {}, { timeout: 30000 });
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
    console.groupCollapsed("[Meals] PUT", url);

    try {
      const res = await axios.put(url, {}, { timeout: 30000 });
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

  if (!user) {
    return (
      <div className="bg-white rounded-3xl border border-[var(--color-border)] p-10 text-center">
        <h3 className="font-display text-xl font-semibold text-[var(--color-primary-dark)] mb-2">
          Want a plan built around you?
        </h3>
        <p className="text-sm text-[var(--color-text-muted)] mb-6">
          Log in and set up your health profile to generate a personalized daily meal plan.
        </p>
        <div className="flex justify-center gap-3">
          <Link
            to="/login"
            className="text-sm font-semibold text-[var(--color-primary-dark)] px-5 py-2.5 rounded-full border border-[var(--color-border)]"
          >
            Log in
          </Link>
          <Link
            to="/signup"
            className="text-sm font-semibold text-white bg-[var(--color-primary)] px-5 py-2.5 rounded-full hover:bg-[var(--color-primary-dark)]"
          >
            Sign up
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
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
              <h3 className="font-display text-lg font-semibold text-[var(--color-primary-dark)] mb-2">
                {slot.label}
              </h3>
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
            <button onClick={handleRegenerate} className="underline hover:text-[var(--color-primary)]">
              Regenerate your meal plan
            </button>{" "}
            to reflect the changes.
          </p>
        </div>
      )}
    </div>
  );
}

export default function Meals() {
  return (
    <div className="min-h-screen pt-28 pb-20 px-6 bg-[var(--color-bg)]">
      <div className="max-w-5xl mx-auto">
        {/* Intro */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <p className="text-xs font-semibold tracking-widest uppercase text-[var(--color-primary)]">
            Healthy meals
          </p>
          <h1 className="font-display text-4xl font-semibold text-[var(--color-primary-dark)] mt-2">
            Meals for every part of your day
          </h1>
          <p className="mt-4 text-[var(--color-text-muted)]">
            Browse ideas for breakfast, lunch, dinner, and snacks — or generate a full
            day's plan tailored to your own health profile below.
          </p>
        </div>

        {/* Curated gallery */}
        <MealGallery />

        {/* Divider */}
        <div className="my-16 border-t border-[var(--color-border)]" />

        {/* Personalized generator */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="font-display text-3xl font-semibold text-[var(--color-primary-dark)]">
            Build your own daily plan
          </h2>
          <p className="mt-3 text-[var(--color-text-muted)]">
            Our AI coach turns your height, weight, goal, and preferences into a
            complete meal plan with real recipes.
          </p>
        </div>

        <MealPlanGenerator />
      </div>
    </div>
  );
}