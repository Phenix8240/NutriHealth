import { useState } from "react";
import axios from "axios";

const QUOTES = [
  {
    text: "Let food be thy medicine, and medicine be thy food.",
    author: "Hippocrates",
    role: "Father of Western medicine",
  },
  {
    text: "Eat food. Not too much. Mostly plants.",
    author: "Michael Pollan",
    role: "Food journalist & author",
  },
  {
    text: "Food can be our most powerful medicine — or, eaten carelessly, a slow poison.",
    author: "Ann Wigmore",
    role: "Nutritionist, in her own words (paraphrased)",
  },
  {
    text: "Edison once predicted a future where doctors treat patients with nutrition instead of drugs.",
    author: "Thomas Edison",
    role: "Inventor (paraphrased)",
  },
];

function SectionHeader({ eyebrow, title, description }) {
  return (
    <div className="max-w-2xl mx-auto text-center mb-10">
      <p className="text-xs font-semibold tracking-widest uppercase text-[var(--color-primary)]">
        {eyebrow}
      </p>
      <h2 className="font-display text-3xl font-semibold text-[var(--color-primary-dark)] mt-2">
        {title}
      </h2>
      {description && (
        <p className="mt-3 text-[var(--color-text-muted)]">{description}</p>
      )}
    </div>
  );
}

function ErrorBanner({ message }) {
  if (!message) return null;
  return (
    <div className="rounded-xl px-4 py-3 text-sm font-medium bg-[#FBEAE3] text-[#C05A3B] mb-4">
      ❌ {message}
    </div>
  );
}

function fieldClass() {
  return "w-full border border-[var(--color-border)] rounded-lg p-3 focus:border-[var(--color-primary)] outline-none";
}

/* ---------------------------------------------------------------- */
/* 1. Text nutrition analysis                                        */
/* ---------------------------------------------------------------- */

function NutritionAnalysisResult({ data }) {
  return (
    <div className="mt-6 bg-[var(--color-primary-light)] rounded-2xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display text-xl font-semibold text-[var(--color-primary-dark)]">
          {data.foodName}
        </h3>
        {data.healthRating && (
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-white text-[var(--color-primary-dark)]">
            {data.healthRating}
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
        <div>
          <p className="text-xs text-[var(--color-text-muted)]">Calories</p>
          <p className="font-semibold">{Math.round(data.estimatedCalories ?? 0)}</p>
        </div>
        <div>
          <p className="text-xs text-[var(--color-text-muted)]">Protein</p>
          <p className="font-semibold">{data.proteinGrams ?? 0} g</p>
        </div>
        <div>
          <p className="text-xs text-[var(--color-text-muted)]">Carbs</p>
          <p className="font-semibold">{data.carbsGrams ?? 0} g</p>
        </div>
        <div>
          <p className="text-xs text-[var(--color-text-muted)]">Fat</p>
          <p className="font-semibold">{data.fatGrams ?? 0} g</p>
        </div>
      </div>

      {data.keyNutrients?.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-3">
          {data.keyNutrients.map((n) => (
            <span
              key={n}
              className="text-xs font-medium px-3 py-1 rounded-full bg-white text-[var(--color-primary-dark)] border border-[var(--color-border)]"
            >
              {n}
            </span>
          ))}
        </div>
      )}

      {data.dietaryNotes && (
        <p className="text-sm text-[var(--color-text)]">{data.dietaryNotes}</p>
      )}
    </div>
  );
}

function TextNutritionTool() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!text.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    console.groupCollapsed("[Nutrition] POST /v1/nutrition");
    console.log("Payload:", text);

    try {
      const res = await axios.post("/v1/nutrition", JSON.stringify(text), {
        headers: { "Content-Type": "application/json" },
      });
      console.log("Response:", res.data);
      console.groupEnd();
      setResult(res.data);
    } catch (err) {
      console.error("Failed:", err);
      console.groupEnd();
      setError(err.response?.data?.message || "Could not analyze that food. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <label className="block text-sm font-medium text-[var(--color-text)] mb-2">
        Describe what you ate
      </label>
      <textarea
        rows={3}
        placeholder="e.g. Grilled chicken breast with steamed broccoli and a cup of brown rice"
        value={text}
        onChange={(e) => setText(e.target.value)}
        className={fieldClass()}
        required
      />
      <button
        type="submit"
        disabled={loading}
        className="mt-4 bg-[var(--color-primary)] text-white px-6 py-2.5 rounded-full font-semibold hover:bg-[var(--color-primary-dark)] disabled:opacity-60"
      >
        {loading ? "Analyzing…" : "Analyze nutrition"}
      </button>

      <div className="mt-4">
        <ErrorBanner message={error} />
      </div>
      {result && <NutritionAnalysisResult data={result} />}
    </form>
  );
}

/* ---------------------------------------------------------------- */
/* 2. Image nutrition analysis                                       */
/* ---------------------------------------------------------------- */

function ImageNutritionTool() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  function handleFileChange(e) {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
    setResult(null);
    setError(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!file) return;

    setLoading(true);
    setError(null);
    setResult(null);

    const formData = new FormData();
    formData.append("image", file);
    if (notes.trim()) formData.append("notes", notes.trim());

    console.groupCollapsed("[ImageNutrition] POST /v1/imagetextnutrition");
    console.log("File:", file.name, "Notes:", notes);

    try {
      const res = await axios.post("/v1/imagetextnutrition", formData, { timeout: 30000 });
      console.log("Response:", res.data);
      console.groupEnd();
      setResult(res.data);
    } catch (err) {
      console.error("Failed:", err);
      console.groupEnd();
      setError(err.response?.data?.message || "Could not analyze that image. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <label className="block text-sm font-medium text-[var(--color-text)] mb-2">
        Upload a photo of your meal
      </label>

      <div className="flex items-center gap-4">
        <label className="cursor-pointer inline-block text-sm font-semibold text-[var(--color-primary-dark)] px-4 py-2.5 rounded-full border border-[var(--color-border)] hover:bg-[var(--color-primary-light)]">
          Choose photo
          <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
        </label>
        {file && <span className="text-sm text-[var(--color-text-muted)]">{file.name}</span>}
      </div>

      {preview && (
        <img
          src={preview}
          alt="Selected meal"
          className="mt-4 w-full max-w-xs h-40 object-cover rounded-xl border border-[var(--color-border)]"
        />
      )}

      <label className="block text-sm font-medium text-[var(--color-text)] mt-4 mb-2">
        Notes (optional)
      </label>
      <input
        type="text"
        placeholder="e.g. Portion is about 1.5 cups"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        className={fieldClass()}
      />

      <button
        type="submit"
        disabled={loading || !file}
        className="mt-4 bg-[var(--color-primary)] text-white px-6 py-2.5 rounded-full font-semibold hover:bg-[var(--color-primary-dark)] disabled:opacity-60"
      >
        {loading ? "Analyzing photo…" : "Analyze photo"}
      </button>

      <div className="mt-4">
        <ErrorBanner message={error} />
      </div>
      {result && <NutritionAnalysisResult data={result} />}
    </form>
  );
}

/* ---------------------------------------------------------------- */
/* 3. Recipe generator                                                */
/* ---------------------------------------------------------------- */

function RecipeResult({ data }) {
  return (
    <div className="mt-6 bg-[var(--color-primary-light)] rounded-2xl p-6">
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-display text-xl font-semibold text-[var(--color-primary-dark)]">
          {data.title}
        </h3>
        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-white text-[var(--color-primary-dark)] whitespace-nowrap">
          {data.readyInMinutes} min
        </span>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {data.dietaryLabels?.map((label) => (
          <span
            key={label}
            className="text-xs font-medium px-3 py-1 rounded-full bg-white text-[var(--color-primary-dark)] border border-[var(--color-border)]"
          >
            {label}
          </span>
        ))}
      </div>

      <p className="text-sm text-[var(--color-text-muted)] mb-4">
        Serves {data.servings} · {Math.round(data.caloriesPerServing ?? 0)} kcal per serving
      </p>

      <div className="grid sm:grid-cols-2 gap-6">
        <div>
          <h4 className="font-semibold text-sm text-[var(--color-text)] mb-2">Ingredients</h4>
          <ul className="text-sm text-[var(--color-text)] space-y-1 list-disc list-inside">
            {data.ingredients?.map((ing, i) => (
              <li key={i}>{ing}</li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-sm text-[var(--color-text)] mb-2">Instructions</h4>
          <ol className="text-sm text-[var(--color-text)] space-y-1 list-decimal list-inside">
            {data.instructions?.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}

function RecipeTool() {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!prompt.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    console.groupCollapsed("[Recipe] POST /v1/recipe");
    console.log("Payload:", prompt);

    try {
      const res = await axios.post("/v1/recipe", JSON.stringify(prompt), {
        headers: { "Content-Type": "application/json" },
        timeout: 30000,
      });
      console.log("Response:", res.data);
      console.groupEnd();
      setResult(res.data);
    } catch (err) {
      console.error("Failed:", err);
      console.groupEnd();
      setError(err.response?.data?.message || "Could not generate that recipe. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <label className="block text-sm font-medium text-[var(--color-text)] mb-2">
        Describe what you're craving
      </label>
      <input
        type="text"
        placeholder="e.g. High-protein, low-carb dinner under 30 minutes"
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        className={fieldClass()}
        required
      />
      <button
        type="submit"
        disabled={loading}
        className="mt-4 bg-[var(--color-primary)] text-white px-6 py-2.5 rounded-full font-semibold hover:bg-[var(--color-primary-dark)] disabled:opacity-60"
      >
        {loading ? "Cooking up ideas…" : "Generate recipe"}
      </button>

      <div className="mt-4">
        <ErrorBanner message={error} />
      </div>
      {result && <RecipeResult data={result} />}
    </form>
  );
}

/* ---------------------------------------------------------------- */
/* Page                                                               */
/* ---------------------------------------------------------------- */

export default function Services() {
  return (
    <div className="min-h-screen pb-24 px-6 bg-[var(--color-bg)]">
      {/* Hero */}
      <div className="relative overflow-hidden pt-32 pb-20 -mx-6 px-6 mb-16">
        <div
          className="absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(60% 50% at 50% 0%, var(--color-primary-light) 0%, var(--color-bg) 70%)",
          }}
        />
        <div
          aria-hidden
          className="absolute -top-24 -right-24 w-72 h-72 rounded-full -z-10"
          style={{ background: "var(--color-accent)", opacity: 0.12 }}
        />
        <div
          aria-hidden
          className="absolute top-10 -left-16 w-56 h-56 rounded-full -z-10"
          style={{ background: "var(--color-primary)", opacity: 0.1 }}
        />

        <div className="max-w-3xl mx-auto text-center">
          <span className="inline-block text-xs font-semibold tracking-widest uppercase text-[var(--color-primary)] bg-white px-4 py-1.5 rounded-full border border-[var(--color-border)]">
            AI-powered tools
          </span>
          <h1 className="font-display text-4xl md:text-5xl font-semibold text-[var(--color-primary-dark)] mt-5 leading-tight">
            Everything you need to
            <br />
            eat smarter
          </h1>
          <p className="mt-5 text-[var(--color-text-muted)] text-lg">
            Describe a meal, snap a photo, or ask for a recipe — our AI coach handles the rest.
          </p>

          {/* Quick nav */}
          <div className="flex flex-wrap justify-center gap-3 mt-8">
            <a
              href="#nutrition-analysis"
              className="text-sm font-semibold text-[var(--color-primary-dark)] bg-white px-5 py-2.5 rounded-full border border-[var(--color-border)] hover:bg-[var(--color-primary-light)] transition-colors"
            >
              Nutrition analysis
            </a>
            <a
              href="#photo-analysis"
              className="text-sm font-semibold text-[var(--color-primary-dark)] bg-white px-5 py-2.5 rounded-full border border-[var(--color-border)] hover:bg-[var(--color-primary-light)] transition-colors"
            >
              Photo analysis
            </a>
            <a
              href="#recipe-generator"
              className="text-sm font-semibold text-[var(--color-primary-dark)] bg-white px-5 py-2.5 rounded-full border border-[var(--color-border)] hover:bg-[var(--color-primary-light)] transition-colors"
            >
              Recipe generator
            </a>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto">
        {/* Quotes */}
        <div className="mb-24">
          <p className="text-center text-xs font-semibold tracking-widest uppercase text-[var(--color-primary)] mb-8">
            Words worth eating by
          </p>
          <div className="grid sm:grid-cols-2 gap-6">
            {QUOTES.map((q, i) => (
              <blockquote
                key={q.author}
                className={`relative bg-white rounded-2xl border border-[var(--color-border)] p-7 pl-8 border-l-4 ${
                  i % 2 === 0 ? "" : "sm:mt-6"
                }`}
                style={{ borderLeftColor: "var(--color-primary)" }}
              >
                <span
                  aria-hidden
                  className="absolute top-4 left-4 font-display text-5xl leading-none select-none"
                  style={{ color: "var(--color-primary-light)" }}
                >
                  "
                </span>
                <p className="relative font-display text-lg text-[var(--color-text)] leading-snug pl-6">
                  {q.text}
                </p>
                <footer className="mt-4 pl-6">
                  <p className="text-sm font-semibold text-[var(--color-primary-dark)]">
                    {q.author}
                  </p>
                  <p className="text-xs text-[var(--color-text-muted)]">{q.role}</p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>

        {/* Section 1: Text nutrition */}
        <section id="nutrition-analysis" className="mb-20 scroll-mt-28">
          <SectionHeader
            eyebrow="Nutrition analysis"
            title="Know what's in your meal"
            description="Type in what you ate and get an instant breakdown of calories, macros, and key nutrients."
          />
          <div className="grid md:grid-cols-2 gap-8 items-start bg-white rounded-3xl border border-[var(--color-border)] p-8">
            <img
              src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80"
              alt="Healthy plate"
              className="rounded-2xl w-full h-64 object-cover"
            />
            <TextNutritionTool />
          </div>
        </section>

        {/* Section 2: Image nutrition */}
        <section id="photo-analysis" className="mb-20 scroll-mt-28">
          <SectionHeader
            eyebrow="Photo analysis"
            title="Snap a photo, get the numbers"
            description="Upload a picture of your plate and our vision model estimates the nutritional content for you."
          />
          <div className="grid md:grid-cols-2 gap-8 items-start bg-white rounded-3xl border border-[var(--color-border)] p-8">
            <img
              src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=600&q=80"
              alt="Meal ready to be photographed"
              className="rounded-2xl w-full h-64 object-cover"
            />
            <ImageNutritionTool />
          </div>
        </section>

        {/* Section 3: Recipe generator */}
        <section id="recipe-generator" className="scroll-mt-28">
          <SectionHeader
            eyebrow="Recipe generator"
            title="Get a recipe built around you"
            description="Tell us your goals, cravings, or restrictions — get a complete, structured recipe in seconds."
          />
          <div className="grid md:grid-cols-2 gap-8 items-start bg-white rounded-3xl border border-[var(--color-border)] p-8">
            <img
              src="https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=600&q=80"
              alt="Home-cooked healthy dinner"
              className="rounded-2xl w-full h-64 object-cover"
            />
            <RecipeTool />
          </div>
        </section>
      </div>
    </div>
  );
}