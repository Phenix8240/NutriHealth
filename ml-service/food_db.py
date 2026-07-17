# food_db.py
# Expanded food database: 5 cuisines, tags for dietary patterns, prep time,
# and a weighted scoring engine instead of naive "closest calorie" matching.
#
# In production, swap FOODS for a real table (Postgres/Mongo) and this module
# becomes a thin repository/query layer instead of an in-memory list.

FOODS = [
    # ---------------- BREAKFAST ----------------
    {"id": 1, "name": "Oats with banana and peanut butter", "meal": "breakfast", "diet": ["vegetarian", "vegan"], "cuisine": "any", "cost": 1, "cal": 350, "protein": 12, "carbs": 55, "fat": 10, "fiber": 7, "allergens": ["nuts"], "prep_min": 5, "tags": ["quick", "high_fiber", "meal_prep_friendly"]},
    {"id": 2, "name": "Boiled eggs and whole wheat toast", "meal": "breakfast", "diet": ["non_veg", "vegetarian"], "cuisine": "any", "cost": 1, "cal": 320, "protein": 18, "carbs": 30, "fat": 12, "fiber": 4, "allergens": ["egg", "gluten"], "prep_min": 10, "tags": ["quick", "high_protein"]},
    {"id": 3, "name": "Greek yogurt with berries and granola", "meal": "breakfast", "diet": ["vegetarian"], "cuisine": "any", "cost": 2, "cal": 300, "protein": 15, "carbs": 40, "fat": 8, "fiber": 5, "allergens": ["dairy"], "prep_min": 5, "tags": ["quick", "high_protein"]},
    {"id": 4, "name": "Poha with peanuts", "meal": "breakfast", "diet": ["vegetarian", "vegan"], "cuisine": "indian", "cost": 1, "cal": 280, "protein": 8, "carbs": 45, "fat": 8, "fiber": 3, "allergens": ["nuts"], "prep_min": 15, "tags": ["budget", "quick"]},
    {"id": 5, "name": "Smoked salmon avocado toast", "meal": "breakfast", "diet": ["non_veg"], "cuisine": "western", "cost": 3, "cal": 400, "protein": 22, "carbs": 30, "fat": 20, "fiber": 6, "allergens": ["fish", "gluten"], "prep_min": 10, "tags": ["high_protein", "premium"]},
    {"id": 6, "name": "Idli with sambar", "meal": "breakfast", "diet": ["vegetarian", "vegan"], "cuisine": "indian", "cost": 1, "cal": 260, "protein": 9, "carbs": 48, "fat": 3, "fiber": 5, "allergens": [], "prep_min": 20, "tags": ["budget", "low_fat"]},
    {"id": 7, "name": "Shakshuka (eggs poached in tomato)", "meal": "breakfast", "diet": ["non_veg", "vegetarian"], "cuisine": "mediterranean", "cost": 2, "cal": 340, "protein": 19, "carbs": 20, "fat": 20, "fiber": 5, "allergens": ["egg"], "prep_min": 20, "tags": ["high_protein"]},
    {"id": 8, "name": "Tofu scramble with vegetables", "meal": "breakfast", "diet": ["vegetarian", "vegan"], "cuisine": "asian", "cost": 2, "cal": 280, "protein": 18, "carbs": 15, "fat": 16, "fiber": 4, "allergens": ["soy"], "prep_min": 15, "tags": ["high_protein", "low_carb"]},
    {"id": 9, "name": "Breakfast burrito (beans, egg, salsa)", "meal": "breakfast", "diet": ["non_veg", "vegetarian"], "cuisine": "mexican", "cost": 2, "cal": 420, "protein": 20, "carbs": 45, "fat": 16, "fiber": 8, "allergens": ["egg", "gluten"], "prep_min": 15, "tags": ["meal_prep_friendly"]},
    {"id": 10, "name": "Overnight chia pudding with mango", "meal": "breakfast", "diet": ["vegetarian", "vegan"], "cuisine": "any", "cost": 2, "cal": 290, "protein": 8, "carbs": 38, "fat": 11, "fiber": 10, "allergens": [], "prep_min": 5, "tags": ["quick", "high_fiber", "meal_prep_friendly"]},

    # ---------------- LUNCH ----------------
    {"id": 20, "name": "Grilled chicken salad", "meal": "lunch", "diet": ["non_veg"], "cuisine": "any", "cost": 2, "cal": 450, "protein": 40, "carbs": 20, "fat": 18, "fiber": 6, "allergens": [], "prep_min": 20, "tags": ["high_protein", "low_carb"]},
    {"id": 21, "name": "Rajma chawal (kidney beans & rice)", "meal": "lunch", "diet": ["vegetarian", "vegan"], "cuisine": "indian", "cost": 1, "cal": 500, "protein": 18, "carbs": 80, "fat": 8, "fiber": 12, "allergens": [], "prep_min": 30, "tags": ["budget", "meal_prep_friendly"]},
    {"id": 22, "name": "Paneer tikka with roti", "meal": "lunch", "diet": ["vegetarian"], "cuisine": "indian", "cost": 2, "cal": 480, "protein": 24, "carbs": 45, "fat": 20, "fiber": 5, "allergens": ["dairy", "gluten"], "prep_min": 25, "tags": ["high_protein"]},
    {"id": 23, "name": "Quinoa chickpea bowl", "meal": "lunch", "diet": ["vegetarian", "vegan"], "cuisine": "any", "cost": 2, "cal": 420, "protein": 16, "carbs": 60, "fat": 12, "fiber": 9, "allergens": [], "prep_min": 20, "tags": ["meal_prep_friendly", "high_fiber"]},
    {"id": 24, "name": "Steak with roasted vegetables", "meal": "lunch", "diet": ["non_veg"], "cuisine": "western", "cost": 3, "cal": 550, "protein": 45, "carbs": 25, "fat": 25, "fiber": 6, "allergens": [], "prep_min": 30, "tags": ["high_protein", "premium"]},
    {"id": 25, "name": "Dal (lentil soup) with brown rice", "meal": "lunch", "diet": ["vegetarian", "vegan"], "cuisine": "indian", "cost": 1, "cal": 400, "protein": 16, "carbs": 65, "fat": 6, "fiber": 10, "allergens": [], "prep_min": 25, "tags": ["budget", "meal_prep_friendly"]},
    {"id": 26, "name": "Falafel wrap with hummus", "meal": "lunch", "diet": ["vegetarian", "vegan"], "cuisine": "mediterranean", "cost": 2, "cal": 460, "protein": 15, "carbs": 55, "fat": 20, "fiber": 9, "allergens": ["gluten"], "prep_min": 20, "tags": ["quick"]},
    {"id": 27, "name": "Chicken burrito bowl", "meal": "lunch", "diet": ["non_veg"], "cuisine": "mexican", "cost": 2, "cal": 520, "protein": 38, "carbs": 55, "fat": 15, "fiber": 8, "allergens": [], "prep_min": 20, "tags": ["meal_prep_friendly", "high_protein"]},
    {"id": 28, "name": "Teriyaki salmon with rice", "meal": "lunch", "diet": ["non_veg"], "cuisine": "asian", "cost": 3, "cal": 540, "protein": 36, "carbs": 55, "fat": 18, "fiber": 3, "allergens": ["fish", "soy"], "prep_min": 25, "tags": ["premium", "high_protein"]},
    {"id": 29, "name": "Sushi bowl with edamame", "meal": "lunch", "diet": ["vegetarian", "non_veg"], "cuisine": "asian", "cost": 3, "cal": 460, "protein": 22, "carbs": 60, "fat": 12, "fiber": 6, "allergens": ["soy", "fish"], "prep_min": 20, "tags": ["premium"]},
    {"id": 30, "name": "Greek chickpea salad", "meal": "lunch", "diet": ["vegetarian", "vegan"], "cuisine": "mediterranean", "cost": 1, "cal": 380, "protein": 14, "carbs": 45, "fat": 15, "fiber": 10, "allergens": [], "prep_min": 15, "tags": ["budget", "quick", "high_fiber"]},

    # ---------------- DINNER ----------------
    {"id": 40, "name": "Vegetable stir fry with tofu", "meal": "dinner", "diet": ["vegetarian", "vegan"], "cuisine": "asian", "cost": 2, "cal": 380, "protein": 20, "carbs": 35, "fat": 15, "fiber": 7, "allergens": ["soy"], "prep_min": 20, "tags": ["quick", "high_protein"]},
    {"id": 41, "name": "Grilled fish with steamed veggies", "meal": "dinner", "diet": ["non_veg"], "cuisine": "any", "cost": 2, "cal": 400, "protein": 35, "carbs": 20, "fat": 15, "fiber": 5, "allergens": ["fish"], "prep_min": 20, "tags": ["high_protein", "low_carb"]},
    {"id": 42, "name": "Vegetable soup with quinoa", "meal": "dinner", "diet": ["vegetarian", "vegan"], "cuisine": "any", "cost": 1, "cal": 300, "protein": 10, "carbs": 40, "fat": 8, "fiber": 8, "allergens": [], "prep_min": 25, "tags": ["budget", "low_fat"]},
    {"id": 43, "name": "Chicken curry with roti", "meal": "dinner", "diet": ["non_veg"], "cuisine": "indian", "cost": 2, "cal": 480, "protein": 32, "carbs": 40, "fat": 18, "fiber": 4, "allergens": ["gluten"], "prep_min": 35, "tags": ["high_protein"]},
    {"id": 44, "name": "Lentil pasta with vegetables", "meal": "dinner", "diet": ["vegetarian", "vegan"], "cuisine": "western", "cost": 1, "cal": 420, "protein": 18, "carbs": 60, "fat": 10, "fiber": 9, "allergens": ["gluten"], "prep_min": 20, "tags": ["budget", "quick"]},
    {"id": 45, "name": "Butter chicken (lighter version) with rice", "meal": "dinner", "diet": ["non_veg"], "cuisine": "indian", "cost": 2, "cal": 550, "protein": 34, "carbs": 50, "fat": 22, "fiber": 4, "allergens": ["dairy"], "prep_min": 35, "tags": ["high_protein"]},
    {"id": 46, "name": "Mediterranean grilled vegetable platter", "meal": "dinner", "diet": ["vegetarian", "vegan"], "cuisine": "mediterranean", "cost": 2, "cal": 350, "protein": 10, "carbs": 45, "fat": 14, "fiber": 11, "allergens": [], "prep_min": 25, "tags": ["low_fat", "high_fiber"]},
    {"id": 47, "name": "Beef and vegetable stir fry", "meal": "dinner", "diet": ["non_veg"], "cuisine": "asian", "cost": 3, "cal": 500, "protein": 38, "carbs": 30, "fat": 22, "fiber": 5, "allergens": ["soy"], "prep_min": 25, "tags": ["high_protein", "premium"]},
    {"id": 48, "name": "Vegetarian enchiladas", "meal": "dinner", "diet": ["vegetarian"], "cuisine": "mexican", "cost": 2, "cal": 460, "protein": 18, "carbs": 55, "fat": 18, "fiber": 8, "allergens": ["dairy", "gluten"], "prep_min": 35, "tags": ["meal_prep_friendly"]},
    {"id": 49, "name": "Shrimp fajitas", "meal": "dinner", "diet": ["non_veg"], "cuisine": "mexican", "cost": 3, "cal": 440, "protein": 32, "carbs": 40, "fat": 15, "fiber": 6, "allergens": ["shellfish"], "prep_min": 25, "tags": ["premium", "high_protein"]},

    # ---------------- SNACK ----------------
    {"id": 60, "name": "Mixed nuts and fruit", "meal": "snack", "diet": ["vegetarian", "vegan"], "cuisine": "any", "cost": 2, "cal": 200, "protein": 6, "carbs": 20, "fat": 12, "fiber": 4, "allergens": ["nuts"], "prep_min": 2, "tags": ["quick"]},
    {"id": 61, "name": "Protein shake", "meal": "snack", "diet": ["vegetarian", "non_veg"], "cuisine": "any", "cost": 2, "cal": 180, "protein": 25, "carbs": 8, "fat": 3, "fiber": 1, "allergens": ["dairy"], "prep_min": 2, "tags": ["quick", "high_protein"]},
    {"id": 62, "name": "Roasted chickpeas", "meal": "snack", "diet": ["vegetarian", "vegan"], "cuisine": "any", "cost": 1, "cal": 150, "protein": 8, "carbs": 22, "fat": 3, "fiber": 6, "allergens": [], "prep_min": 5, "tags": ["budget", "quick"]},
    {"id": 63, "name": "Hummus with carrot sticks", "meal": "snack", "diet": ["vegetarian", "vegan"], "cuisine": "mediterranean", "cost": 1, "cal": 170, "protein": 6, "carbs": 18, "fat": 9, "fiber": 5, "allergens": [], "prep_min": 3, "tags": ["budget", "quick"]},
    {"id": 64, "name": "Cottage cheese with pineapple", "meal": "snack", "diet": ["vegetarian"], "cuisine": "any", "cost": 2, "cal": 160, "protein": 16, "carbs": 15, "fat": 3, "fiber": 1, "allergens": ["dairy"], "prep_min": 2, "tags": ["quick", "high_protein"]},
    {"id": 65, "name": "Edamame with sea salt", "meal": "snack", "diet": ["vegetarian", "vegan"], "cuisine": "asian", "cost": 1, "cal": 140, "protein": 12, "carbs": 11, "fat": 5, "fiber": 5, "allergens": ["soy"], "prep_min": 5, "tags": ["budget", "high_protein"]},
]


def _matches_diet(food, diet):
    return diet in food["diet"]


def _matches_cuisine(food, cuisine):
    return cuisine == "any" or food["cuisine"] in ("any", cuisine)


def _is_allergen_safe(food, allergies):
    return not (allergies & set(food["allergens"]))


def _score_food(food, target_calories, budget_tier, prefer_tags, recently_used_ids):
    """
    Lower score = better fit. Weighted on:
      - calorie distance from the per-meal target (primary driver)
      - budget: reward foods at/under the user's tier, lightly penalize cheaper-than-necessary picks
        so a "high" budget user still sees variety instead of always the cheapest option
      - matching preferred tags (e.g. high_protein for muscle_gain, quick for busy users)
      - variety: penalize foods used earlier in the week's plan so the plan doesn't repeat
    """
    score = abs(food["cal"] - target_calories) * 1.0

    cost_gap = budget_tier - food["cost"]
    score += cost_gap * 8  # picking well below budget still costs a little, to encourage variety

    matched_tags = len(prefer_tags & set(food.get("tags", [])))
    score -= matched_tags * 25  # reward tag matches

    if food["id"] in recently_used_ids:
        score += 200  # strongly discourage repeats within the same plan

    return score


def filter_foods(meal_type, diet, cuisine, budget_tier, allergies):
    """Return all foods matching hard constraints (diet, allergens, budget, meal slot)."""
    allergies = set(a.lower() for a in (allergies or []))
    results = [
        f for f in FOODS
        if f["meal"] == meal_type
        and _matches_diet(f, diet)
        and f["cost"] <= budget_tier
        and _matches_cuisine(f, cuisine)
        and _is_allergen_safe(f, allergies)
    ]
    if not results:  # relax cuisine first — most common reason for an empty result
        results = [
            f for f in FOODS
            if f["meal"] == meal_type and _matches_diet(f, diet)
            and f["cost"] <= budget_tier and _is_allergen_safe(f, allergies)
        ]
    if not results:  # relax budget as a last resort so the user always gets a plan
        results = [
            f for f in FOODS
            if f["meal"] == meal_type and _matches_diet(f, diet) and _is_allergen_safe(f, allergies)
        ]
    return results


def pick_best_food(meal_type, diet, cuisine, budget_tier, allergies, target_calories,
                    prefer_tags=None, recently_used_ids=None):
    """Score-based pick: not just closest-calorie, but calorie fit + budget fit + goal tags + variety."""
    options = filter_foods(meal_type, diet, cuisine, budget_tier, allergies)
    if not options:
        return None
    prefer_tags = prefer_tags or set()
    recently_used_ids = recently_used_ids or set()
    return min(
        options,
        key=lambda f: _score_food(f, target_calories, budget_tier, prefer_tags, recently_used_ids),
    )


def recommended_water_liters(weight_kg, activity_level):
    """Simple, commonly-used hydration heuristic: ~35ml/kg, plus more for higher activity."""
    base_liters = (weight_kg * 35) / 1000
    activity_bonus = {
        "sedentary": 0, "light": 0.3, "moderate": 0.5, "active": 0.8, "very_active": 1.2,
    }
    return round(base_liters + activity_bonus.get(activity_level, 0.3), 1)
