# main.py
# Run with: uvicorn main:app --host 0.0.0.0 --port 8000 --reload
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List
import numpy as np
from sklearn.linear_model import LinearRegression

from food_db import pick_best_food, recommended_water_liters
from exercise_db import (
    filter_exercises, get_split, apply_injury_substitutions,
    build_warmup, build_cooldown, REST_SECONDS, TARGET_RPE,
)

app = FastAPI(title="Diet & Fitness ML Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# Macro-ratio "ML" model — trained on synthetic data at startup. Swap for a
# real joblib.load("model.pkl") once you have a labeled dataset.
# ---------------------------------------------------------------------------
def _train_macro_model():
    rng = np.random.default_rng(42)
    n = 500
    age = rng.integers(18, 60, n)
    weight = rng.uniform(45, 110, n)
    bmi = weight / (rng.uniform(1.5, 1.95, n) ** 2)
    goal_gain = rng.integers(0, 2, n)

    protein = 25 + goal_gain * 10 - (bmi - 22) * 0.3
    fat = 30 - goal_gain * 5
    carbs = 100 - protein - fat

    X = np.column_stack([age, weight, bmi, goal_gain])
    y = np.column_stack([protein, carbs, fat])

    model = LinearRegression()
    model.fit(X, y)
    return model


macro_model = _train_macro_model()


# ---------------------------------------------------------------------------
# Diet Planner
# ---------------------------------------------------------------------------
class DietRequest(BaseModel):
    age: int
    weightKg: float
    heightCm: float
    activityLevel: str          # sedentary | light | moderate | active | very_active
    goal: str                   # lose_weight | maintain | gain_muscle
    dietaryPref: str            # vegetarian | vegan | non_veg
    cuisine: str = "any"        # indian | western | asian | mediterranean | mexican | any
    budget: str = "medium"      # low | medium | high
    mealsPerDay: int = 3        # 2-5
    daysCount: int = 1          # 1-7 — generates a varied multi-day plan, not just one day repeated
    quickMealsOnly: bool = False  # prioritize foods tagged "quick" (busy schedule)
    allergies: List[str] = Field(default_factory=list)


BUDGET_TIER = {"low": 1, "medium": 2, "high": 3}
ACTIVITY_MULTIPLIER = {
    "sedentary": 1.2, "light": 1.375, "moderate": 1.55, "active": 1.725, "very_active": 1.9,
}


@app.post("/predict-diet")
def predict_diet(req: DietRequest):
    bmi = req.weightKg / ((req.heightCm / 100) ** 2)

    bmr = 10 * req.weightKg + 6.25 * req.heightCm - 5 * req.age
    tdee = bmr * ACTIVITY_MULTIPLIER.get(req.activityLevel, 1.375)

    if req.goal == "lose_weight":
        target_calories = tdee - 500
    elif req.goal == "gain_muscle":
        target_calories = tdee + 300
    else:
        target_calories = tdee
    target_calories = max(1200, round(target_calories))

    goal_gain_flag = 1 if req.goal == "gain_muscle" else 0
    X = np.array([[req.age, req.weightKg, bmi, goal_gain_flag]])
    protein_pct, carbs_pct, fat_pct = macro_model.predict(X)[0]
    protein_pct, carbs_pct, fat_pct = [max(10, min(60, v)) for v in (protein_pct, carbs_pct, fat_pct)]
    total = protein_pct + carbs_pct + fat_pct
    protein_pct, carbs_pct, fat_pct = [round(v / total * 100, 1) for v in (protein_pct, carbs_pct, fat_pct)]

    budget_tier = BUDGET_TIER.get(req.budget, 2)
    meal_slots = _meal_slots_for_count(req.mealsPerDay)
    calories_per_meal = round(target_calories / len(meal_slots))

    # Tags to bias food selection toward, based on the user's goal/preferences
    prefer_tags = set()
    if req.goal == "gain_muscle":
        prefer_tags.add("high_protein")
    if req.goal == "lose_weight":
        prefer_tags.update({"low_fat", "high_fiber"})
    if req.budget == "low":
        prefer_tags.add("budget")
    if req.quickMealsOnly:
        prefer_tags.add("quick")

    days_count = max(1, min(7, req.daysCount))
    recently_used_ids = set()  # tracked across the whole plan so days 2+ don't repeat day 1's meals
    daily_plans = []

    for day_num in range(1, days_count + 1):
        day_meals = []
        for slot in meal_slots:
            best = pick_best_food(
                slot, req.dietaryPref, req.cuisine, budget_tier, req.allergies,
                calories_per_meal, prefer_tags=prefer_tags, recently_used_ids=recently_used_ids,
            )
            if best:
                recently_used_ids.add(best["id"])
                day_meals.append({
                    "slot": slot,
                    "name": best["name"],
                    "calories": best["cal"],
                    "protein_g": best["protein"],
                    "carbs_g": best["carbs"],
                    "fat_g": best["fat"],
                    "fiber_g": best.get("fiber"),
                    "prep_min": best.get("prep_min"),
                    "cuisine": best["cuisine"],
                    "estimated_cost_tier": best["cost"],
                })
            else:
                day_meals.append({
                    "slot": slot, "name": "No matching option — widen your preferences",
                    "calories": 0, "protein_g": 0, "carbs_g": 0, "fat_g": 0,
                })
        daily_plans.append({"day": day_num, "meals": day_meals})

        # Loosen the "no repeats" pressure every 5 days so a 7-day plan doesn't
        # run out of unique options and start returning fallback placeholders.
        if day_num % 5 == 0:
            recently_used_ids.clear()

    return {
        "bmi": round(bmi, 1),
        "bmr": round(bmr),
        "tdee": round(tdee),
        "target_calories": target_calories,
        "macros": {
            "protein_pct": protein_pct,
            "carbs_pct": carbs_pct,
            "fat_pct": fat_pct,
            "protein_g": round(target_calories * protein_pct / 100 / 4),
            "carbs_g": round(target_calories * carbs_pct / 100 / 4),
            "fat_g": round(target_calories * fat_pct / 100 / 9),
        },
        "hydration_liters_per_day": recommended_water_liters(req.weightKg, req.activityLevel),
        "budget_tier": req.budget,
        "days_count": days_count,
        "daily_plans": daily_plans,
    }


def _meal_slots_for_count(n):
    n = max(2, min(5, n))
    if n == 2:
        return ["breakfast", "dinner"]
    if n == 3:
        return ["breakfast", "lunch", "dinner"]
    if n == 4:
        return ["breakfast", "lunch", "snack", "dinner"]
    return ["breakfast", "snack", "lunch", "snack", "dinner"]


# ---------------------------------------------------------------------------
# Fitness Planner
# ---------------------------------------------------------------------------
class FitnessRequest(BaseModel):
    goal: str                    # fat_loss | muscle_gain | endurance | general_fitness
    experienceLevel: str         # beginner | intermediate | advanced
    daysPerWeek: int = 3
    equipment: List[str] = Field(default_factory=lambda: ["none"])  # none | dumbbells | kettlebell | resistance_band | pull_up_bar | gym
    injuries: List[str] = Field(default_factory=list)  # knee | shoulder | lower_back
    sessionMinutes: int = 45     # used to size how many exercises fit per session


@app.post("/predict-fitness")
def predict_fitness(req: FitnessRequest):
    split = get_split(req.daysPerWeek)
    candidates = filter_exercises(req.goal, req.equipment, req.experienceLevel)

    # Work out substitutions up front (name -> replacement), applied per day below,
    # instead of deleting exercises outright — keeps every session full length.
    all_names = [e["name"] for e in candidates]
    substitutions = apply_injury_substitutions(all_names, req.injuries)

    exercises_per_session = max(3, min(7, req.sessionMinutes // 8))

    rest_sec = REST_SECONDS.get(req.goal, 60)
    rpe = TARGET_RPE.get(req.goal, "6-7")

    weekly_plan = []
    for i, day_name in enumerate(split):
        day_exercises = _pick_for_day(candidates, day_name, count=exercises_per_session, substitutions=substitutions)
        exercise_entries = []
        for ex in day_exercises:
            exercise_entries.append({
                "name": ex["name"],
                "substituted_for_injury": ex["substituted_for_injury"],
                "muscle": ex["muscle"],
                "sets": _sets_for_goal(req.goal),
                "reps": _reps_for_goal(req.goal),
                "rest_seconds": rest_sec,
                "target_rpe": rpe,
            })
        weekly_plan.append({
            "day": f"Day {i + 1}",
            "focus": day_name,
            "warmup": build_warmup(),
            "exercises": exercise_entries,
            "cooldown": build_cooldown(),
        })

    return {
        "goal": req.goal,
        "experience_level": req.experienceLevel,
        "days_per_week": req.daysPerWeek,
        "session_minutes": req.sessionMinutes,
        "weekly_plan": weekly_plan,
        "notes": _fitness_notes(req, substitutions),
    }


MUSCLE_PRIORITY = {
    "push": ["chest", "triceps", "shoulders"],
    "pull": ["back", "biceps"],
    "legs": ["legs", "hamstrings", "glutes"],
    "lower": ["legs", "hamstrings", "glutes", "core"],
    "upper": ["chest", "back", "shoulders", "biceps", "triceps", "core"],
    "full": ["chest", "back", "legs", "shoulders", "hamstrings", "glutes", "biceps", "triceps", "core"],
}


def _priority_for_day(day_name):
    key = day_name.lower()
    for k, groups in MUSCLE_PRIORITY.items():
        if k in key:
            return groups
    return MUSCLE_PRIORITY["full"]


def _pick_for_day(candidates, day_name, count, substitutions):
    """
    Balanced pick: walk target muscle groups in priority order for this day
    type, preferring exercises that use actual equipment (dumbbells/kettlebell/
    gym/pull_up_bar) over bodyweight when the user has that equipment, so
    equipment they told us about actually gets used. Applies injury
    substitutions during selection (not after) and dedupes on the *final*
    (post-substitution) name so a swap never creates a duplicate.
    """
    muscle_groups = _priority_for_day(day_name)
    chosen = []
    chosen_final_names = set()

    def try_add(exercise):
        final_name = substitutions.get(exercise["name"], exercise["name"])
        if final_name in chosen_final_names:
            return False
        chosen_final_names.add(final_name)
        chosen.append({
            "name": final_name,
            "substituted_for_injury": exercise["name"] if final_name != exercise["name"] else None,
            "muscle": exercise["muscle"],
        })
        return True

    # Pass 1: one best exercise per muscle group, equipped exercises preferred over bodyweight
    for group in muscle_groups:
        if len(chosen) >= count:
            break
        group_matches = [e for e in candidates if group in e["muscle"]]
        group_matches.sort(key=lambda e: 0 if e["equipment"] != "none" else 1)
        for e in group_matches:
            if try_add(e):
                break

    # Pass 2: fill any remaining slots from the full candidate pool
    if len(chosen) < count:
        remaining = sorted(candidates, key=lambda e: 0 if e["equipment"] != "none" else 1)
        for e in remaining:
            if len(chosen) >= count:
                break
            try_add(e)

    return chosen


def _sets_for_goal(goal):
    return {"muscle_gain": 4, "fat_loss": 3, "endurance": 3, "general_fitness": 3}.get(goal, 3)


def _reps_for_goal(goal):
    return {"muscle_gain": "8-10", "fat_loss": "12-15", "endurance": "15-20", "general_fitness": "10-12"}.get(goal, "10-12")


def _fitness_notes(req: FitnessRequest, substitutions: dict):
    notes = []
    if req.experienceLevel == "beginner":
        notes.append("Focus on form before adding weight or intensity.")
    if req.goal == "fat_loss":
        notes.append("Pair this with a calorie deficit for best results — see the Diet Planner.")
    if req.goal == "muscle_gain":
        notes.append("Pair this with a calorie surplus and adequate protein intake.")
    if substitutions:
        swapped = ", ".join(f"{orig} → {new}" for orig, new in substitutions.items())
        notes.append(f"Substituted for your injury: {swapped}. Stop any move that causes pain and consult a physiotherapist.")
    return notes


@app.get("/health")
def health():
    return {"status": "ok"}
#       python -m venv venv
# venv\Scripts\activate        # Windows, use `source venv/bin/activate` on Mac/Linux
# pip install -r requirements.txt
# uvicorn main:app --host 0.0.0.0 --port 8000 --reload



# deactivate
# Remove-Item -Recurse -Force venv