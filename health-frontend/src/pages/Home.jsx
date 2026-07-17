import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../components/AuthContext";

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Tell us about you",
    description: "Share your goals, preferences, and dietary needs in a quick setup.",
  },
  {
    step: "02",
    title: "Get your plan",
    description: "Our AI builds a personalized nutrition and meal plan just for you.",
  },
  {
    step: "03",
    title: "Track your progress",
    description: "Monitor your BMI, calories, and habits as you move toward your goals.",
  },
];

const SERVICES = [
  {
    title: "Nutrition plans",
    description: "Personalized meal recommendations built around your goals.",
    icon: "🥗",
  },
  {
    title: "Meal planner",
    description: "Plan your week's meals in advance, tailored to your goals and preferences.",
    icon: "📅",
  },
  {
    title: "Recipe generator",
    description: "Get instant, personalized recipes based on what you have and what you need.",
    icon: "🍳",
  },
  {
    title: "Health monitoring",
    description: "Track BMI, calories, hydration, and progress over time.",
    icon: "💚",
  },
   {
    title: "AI Workout Planner",
    description: "Receive personalized workout routines based on your fitness goal, experience level, equipment, and injuries.",
    icon: "🏋️",
  }
];

const MEALS = [
  {
    title: "Green salad",
    description: "Rich in vitamins and minerals.",
    img: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80",
  },
  {
    title: "Fruit bowl",
    description: "A natural energy booster.",
    img: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=600&q=80",
  },
  {
    title: "Protein breakfast",
    description: "A protein-rich start to the morning.",
    img: "https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&w=600&q=80",
  },
];

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();

  function handleStartJourney() {
    navigate(user ? "/dashboard" : "/signup");
  }

  function handleLearnMore(e) {
    e.preventDefault();
    document.getElementById("services")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <>
      {/* Hero */}
      <section className="pt-36 pb-24 bg-gradient-to-b from-[var(--color-primary-light)] to-[var(--color-bg)]">
        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <p className="text-xs font-semibold tracking-widest uppercase text-[var(--color-primary)]">
              Personalized health coaching
            </p>
            <h1 className="font-display text-5xl md:text-6xl font-semibold leading-[1.05] mt-4 text-[var(--color-primary-dark)]">
              Eat well.
              <br />
              Live better.
            </h1>
            <p className="mt-6 text-lg text-[var(--color-text-muted)] max-w-md">
              Personalized nutrition plans, BMI tracking, and healthy meal
              recommendations to help you reach your goals — with an AI
              coach in your corner.
            </p>

            <div className="mt-10 flex flex-wrap gap-4">
  <button
    onClick={handleStartJourney}
    className="bg-[var(--color-primary)] text-white px-8 py-4 rounded-full font-semibold hover:bg-[var(--color-primary-dark)] transition-colors"
  >
    {user ? "Go to your dashboard" : "Start your journey"}
  </button>

  <a
    href="#services"
    onClick={handleLearnMore}
    className="border-2 border-[var(--color-primary)] text-[var(--color-primary-dark)] px-8 py-4 rounded-full font-semibold hover:bg-[var(--color-primary-light)] transition-colors"
  >
    Learn more
  </a>
</div>
          </div>

          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=900&q=80"
              alt="Fresh, healthy ingredients"
              className="rounded-3xl shadow-2xl w-full h-[420px] object-cover"
            />
            <div className="absolute -bottom-6 -left-6 bg-white rounded-2xl shadow-xl border border-[var(--color-border)] px-6 py-4 hidden sm:block">
              <p className="font-display text-3xl font-semibold text-[var(--color-primary)]">
                98%
              </p>
              <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
                Success rate
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="font-display text-4xl font-semibold text-center mb-16 text-[var(--color-primary-dark)]">
            How it works
          </h2>
          <div className="grid md:grid-cols-3 gap-10 text-center">
            {HOW_IT_WORKS.map((item) => (
              <div key={item.step}>
                <p className="font-display text-3xl font-semibold text-[var(--color-primary)]">
                  {item.step}
                </p>
                <h3 className="font-display text-xl font-semibold mt-3 text-[var(--color-primary-dark)]">
                  {item.title}
                </h3>
                <p className="mt-2 text-[var(--color-text-muted)]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="py-24">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="font-display text-4xl font-semibold text-center mb-16 text-[var(--color-primary-dark)]">
            Our services
          </h2>

          <div className="grid md:grid-cols-3 gap-8">
            {SERVICES.map((service) => (
              <div
                key={service.title}
                className="bg-white rounded-3xl p-8 border border-[var(--color-border)] hover:shadow-lg transition-shadow"
              >
                <span className="text-4xl">{service.icon}</span>
                <h3 className="font-display text-xl font-semibold mt-4 text-[var(--color-primary-dark)]">
                  {service.title}
                </h3>
                <p className="mt-2 text-[var(--color-text-muted)]">
                  {service.description}
                </p>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link
              to="/services"
              className="inline-block text-sm font-semibold text-[var(--color-primary-dark)] px-6 py-3 rounded-full border border-[var(--color-primary)] hover:bg-[var(--color-primary-light)] transition-colors"
            >
              Try our AI nutrition tools
            </Link>
          </div>
        </div>
      </section>

      {/* Meals */}
      <section id="meals" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="font-display text-4xl font-semibold text-center mb-16 text-[var(--color-primary-dark)]">
            Healthy meals
          </h2>

          <div className="grid md:grid-cols-3 gap-8">
            {MEALS.map((meal) => (
              <div
                key={meal.title}
                className="rounded-3xl overflow-hidden border border-[var(--color-border)]"
              >
                <img
                  src={meal.img}
                  alt={meal.title}
                  className="w-full h-48 object-cover"
                />
                <div className="p-6">
                  <h3 className="font-display text-lg font-semibold text-[var(--color-primary-dark)]">
                    {meal.title}
                  </h3>
                  <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                    {meal.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link
              to="/meals"
              className="inline-block text-sm font-semibold text-white bg-[var(--color-primary)] px-6 py-3 rounded-full hover:bg-[var(--color-primary-dark)] transition-colors"
            >
              See all meals & build your plan
            </Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-[var(--color-primary-dark)] text-white">
        <div className="text-center max-w-3xl mx-auto px-6">
          <h2 className="font-display text-4xl md:text-5xl font-semibold">
            Ready to transform your health?
          </h2>
          <p className="mt-6 text-lg text-white/80">
            Join thousands of people already reaching their health goals.
          </p>
          <button
            onClick={handleStartJourney}
            className="inline-block mt-10 bg-white text-[var(--color-primary-dark)] px-10 py-4 rounded-full font-semibold hover:bg-[var(--color-primary-light)] transition-colors"
          >
            {user ? "Go to your dashboard" : "Create your free account"}
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="bg-[#12241D] text-white/70 py-12 text-center">
        <h2 className="font-display text-2xl font-semibold text-white">
          NutriHealth
        </h2>
        <p className="mt-3 text-sm">© 2026 NutriHealth. All rights reserved.</p>
      </footer>
    </>
  );
}