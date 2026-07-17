# exercise_db.py
# Expanded exercise library: more equipment tiers, injury-aware substitutions
# (instead of just deleting exercises), warmup/cooldown pools, and per-goal
# rest/RPE guidance so the response reads like a real program, not a list.

EXERCISES = [
    # ---------------- bodyweight / no equipment ----------------
    {"name": "Push-ups", "muscle": "chest/triceps", "equipment": "none", "goal": ["muscle_gain", "fat_loss", "general_fitness"], "level": "beginner"},
    {"name": "Incline push-ups", "muscle": "chest/triceps", "equipment": "none", "goal": ["muscle_gain", "fat_loss", "general_fitness"], "level": "beginner"},
    {"name": "Bodyweight squats", "muscle": "legs", "equipment": "none", "goal": ["muscle_gain", "fat_loss", "general_fitness"], "level": "beginner"},
    {"name": "Lunges", "muscle": "legs", "equipment": "none", "goal": ["muscle_gain", "fat_loss", "general_fitness"], "level": "beginner"},
    {"name": "Step-ups (chair/bench)", "muscle": "legs", "equipment": "none", "goal": ["muscle_gain", "fat_loss", "general_fitness"], "level": "beginner"},
    {"name": "Plank", "muscle": "core", "equipment": "none", "goal": ["fat_loss", "general_fitness", "muscle_gain"], "level": "beginner"},
    {"name": "Side plank", "muscle": "core", "equipment": "none", "goal": ["fat_loss", "general_fitness", "muscle_gain"], "level": "intermediate"},
    {"name": "Glute bridges", "muscle": "glutes/hamstrings", "equipment": "none", "goal": ["muscle_gain", "fat_loss", "general_fitness"], "level": "beginner"},
    {"name": "Burpees", "muscle": "full body", "equipment": "none", "goal": ["fat_loss", "endurance"], "level": "intermediate"},
    {"name": "Mountain climbers", "muscle": "core/cardio", "equipment": "none", "goal": ["fat_loss", "endurance"], "level": "beginner"},
    {"name": "Jumping jacks", "muscle": "cardio", "equipment": "none", "goal": ["fat_loss", "endurance"], "level": "beginner"},
    {"name": "High knees", "muscle": "cardio", "equipment": "none", "goal": ["fat_loss", "endurance"], "level": "beginner"},
    {"name": "Pull-ups", "muscle": "back/biceps", "equipment": "pull_up_bar", "goal": ["muscle_gain"], "level": "intermediate"},
    {"name": "Chin-ups", "muscle": "back/biceps", "equipment": "pull_up_bar", "goal": ["muscle_gain"], "level": "intermediate"},
    {"name": "Hanging knee raises", "muscle": "core", "equipment": "pull_up_bar", "goal": ["muscle_gain", "general_fitness"], "level": "intermediate"},

    # ---------------- resistance bands ----------------
    {"name": "Band rows", "muscle": "back", "equipment": "resistance_band", "goal": ["muscle_gain", "general_fitness"], "level": "beginner"},
    {"name": "Band chest press", "muscle": "chest", "equipment": "resistance_band", "goal": ["muscle_gain", "general_fitness"], "level": "beginner"},
    {"name": "Band lateral walks", "muscle": "glutes", "equipment": "resistance_band", "goal": ["fat_loss", "general_fitness"], "level": "beginner"},
    {"name": "Band pull-aparts", "muscle": "shoulders/back", "equipment": "resistance_band", "goal": ["general_fitness", "muscle_gain"], "level": "beginner"},

    # ---------------- dumbbells ----------------
    {"name": "Dumbbell bench press", "muscle": "chest", "equipment": "dumbbells", "goal": ["muscle_gain"], "level": "intermediate"},
    {"name": "Dumbbell floor press", "muscle": "chest", "equipment": "dumbbells", "goal": ["muscle_gain"], "level": "beginner"},
    {"name": "Dumbbell rows", "muscle": "back", "equipment": "dumbbells", "goal": ["muscle_gain"], "level": "intermediate"},
    {"name": "Dumbbell shoulder press", "muscle": "shoulders", "equipment": "dumbbells", "goal": ["muscle_gain"], "level": "intermediate"},
    {"name": "Lateral raises", "muscle": "shoulders", "equipment": "dumbbells", "goal": ["muscle_gain"], "level": "beginner"},
    {"name": "Goblet squats", "muscle": "legs", "equipment": "dumbbells", "goal": ["muscle_gain", "fat_loss"], "level": "beginner"},
    {"name": "Dumbbell lunges", "muscle": "legs", "equipment": "dumbbells", "goal": ["muscle_gain", "fat_loss"], "level": "intermediate"},
    {"name": "Dumbbell deadlifts", "muscle": "hamstrings/back", "equipment": "dumbbells", "goal": ["muscle_gain"], "level": "intermediate"},
    {"name": "Dumbbell bicep curls", "muscle": "biceps", "equipment": "dumbbells", "goal": ["muscle_gain"], "level": "beginner"},
    {"name": "Dumbbell tricep extensions", "muscle": "triceps", "equipment": "dumbbells", "goal": ["muscle_gain"], "level": "beginner"},

    # ---------------- kettlebell ----------------
    {"name": "Kettlebell swings", "muscle": "full body/cardio", "equipment": "kettlebell", "goal": ["fat_loss", "endurance", "general_fitness"], "level": "intermediate"},
    {"name": "Kettlebell goblet squats", "muscle": "legs", "equipment": "kettlebell", "goal": ["muscle_gain", "fat_loss"], "level": "beginner"},
    {"name": "Kettlebell rows", "muscle": "back", "equipment": "kettlebell", "goal": ["muscle_gain"], "level": "intermediate"},
    {"name": "Turkish get-ups", "muscle": "full body/core", "equipment": "kettlebell", "goal": ["general_fitness"], "level": "advanced"},

    # ---------------- full gym ----------------
    {"name": "Barbell squats", "muscle": "legs", "equipment": "gym", "goal": ["muscle_gain"], "level": "advanced"},
    {"name": "Leg press", "muscle": "legs", "equipment": "gym", "goal": ["muscle_gain"], "level": "beginner"},
    {"name": "Barbell deadlifts", "muscle": "back/legs", "equipment": "gym", "goal": ["muscle_gain"], "level": "advanced"},
    {"name": "Romanian deadlifts", "muscle": "hamstrings", "equipment": "gym", "goal": ["muscle_gain"], "level": "intermediate"},
    {"name": "Bench press", "muscle": "chest", "equipment": "gym", "goal": ["muscle_gain"], "level": "intermediate"},
    {"name": "Incline bench press", "muscle": "chest", "equipment": "gym", "goal": ["muscle_gain"], "level": "intermediate"},
    {"name": "Lat pulldown", "muscle": "back", "equipment": "gym", "goal": ["muscle_gain"], "level": "beginner"},
    {"name": "Seated cable row", "muscle": "back", "equipment": "gym", "goal": ["muscle_gain"], "level": "beginner"},
    {"name": "Leg curl machine", "muscle": "hamstrings", "equipment": "gym", "goal": ["muscle_gain"], "level": "beginner"},
    {"name": "Cable tricep pushdown", "muscle": "triceps", "equipment": "gym", "goal": ["muscle_gain"], "level": "beginner"},
    {"name": "Treadmill intervals", "muscle": "cardio", "equipment": "gym", "goal": ["fat_loss", "endurance"], "level": "beginner"},
    {"name": "Rowing machine", "muscle": "full body/cardio", "equipment": "gym", "goal": ["fat_loss", "endurance"], "level": "beginner"},
    {"name": "Stationary bike intervals", "muscle": "cardio", "equipment": "gym", "goal": ["fat_loss", "endurance"], "level": "beginner"},
]

# Days-per-week split templates
SPLITS = {
    2: ["Full Body A", "Full Body B"],
    3: ["Full Body A", "Full Body B", "Full Body C"],
    4: ["Upper Body", "Lower Body", "Upper Body", "Lower Body"],
    5: ["Push", "Pull", "Legs", "Upper Body", "Lower Body"],
    6: ["Push", "Pull", "Legs", "Push", "Pull", "Legs"],
}

# Short, equipment-free warmup/cooldown pools — always usable regardless of what
# equipment the user has, so every plan opens and closes properly.
WARMUP_POOL = [
    {"name": "Arm circles", "duration_sec": 30},
    {"name": "Bodyweight squats (warmup pace)", "duration_sec": 45},
    {"name": "Jumping jacks", "duration_sec": 45},
    {"name": "Hip circles", "duration_sec": 30},
    {"name": "Walking lunges", "duration_sec": 45},
]

COOLDOWN_POOL = [
    {"name": "Standing quad stretch", "duration_sec": 30},
    {"name": "Chest doorway stretch", "duration_sec": 30},
    {"name": "Seated hamstring stretch", "duration_sec": 30},
    {"name": "Child's pose", "duration_sec": 45},
    {"name": "Deep breathing / box breathing", "duration_sec": 60},
]

# Rest time (seconds) between sets, and target RPE (rate of perceived exertion,
# 1-10 scale), per training goal — used instead of a flat "rest 60-90s" note.
REST_SECONDS = {"muscle_gain": 90, "fat_loss": 45, "endurance": 30, "general_fitness": 60}
TARGET_RPE = {"muscle_gain": "7-8", "fat_loss": "6-7", "endurance": "6", "general_fitness": "6-7"}

# Injury-aware SUBSTITUTIONS rather than deletions: when an exercise is risky
# for a given injury, we swap it for a named, generally safer alternative
# instead of just dropping it and shrinking the workout.
INJURY_SUBSTITUTES = {
    "knee": {
        "Bodyweight squats": "Glute bridges",
        "Lunges": "Glute bridges",
        "Dumbbell lunges": "Dumbbell deadlifts",
        "Goblet squats": "Dumbbell deadlifts",
        "Kettlebell goblet squats": "Kettlebell rows",
        "Barbell squats": "Leg press (light, pain-free range only)",
        "Leg press": "Seated cable row",
        "Step-ups (chair/bench)": "Glute bridges",
    },
    "shoulder": {
        "Dumbbell shoulder press": "Band pull-aparts",
        "Bench press": "Dumbbell floor press (light, pain-free range)",
        "Dumbbell bench press": "Dumbbell floor press (light, pain-free range)",
        "Push-ups": "Incline push-ups",
        "Lateral raises": "Band pull-aparts",
        "Incline bench press": "Dumbbell floor press (light, pain-free range)",
    },
    "lower_back": {
        "Barbell deadlifts": "Glute bridges",
        "Dumbbell deadlifts": "Glute bridges",
        "Barbell squats": "Leg press (light load)",
        "Romanian deadlifts": "Leg curl machine",
        "Kettlebell swings": "Glute bridges",
        "Turkish get-ups": "Glute bridges",
    },
}


def get_split(days_per_week):
    days_per_week = max(2, min(6, days_per_week))
    return SPLITS.get(days_per_week, SPLITS[3])


def filter_exercises(goal, equipment, level):
    equipment_available = set(equipment or ["none"])
    if "gym" in equipment_available:
        equipment_available.update(["dumbbells", "pull_up_bar", "kettlebell", "resistance_band", "none"])
    if "dumbbells" in equipment_available:
        equipment_available.update(["none"])
    if "kettlebell" in equipment_available:
        equipment_available.update(["none"])
    if "resistance_band" in equipment_available:
        equipment_available.update(["none"])

    level_order = {"beginner": 1, "intermediate": 2, "advanced": 3}
    max_level = level_order.get(level, 1)

    results = [
        e for e in EXERCISES
        if goal in e["goal"]
        and e["equipment"] in equipment_available
        and level_order.get(e["level"], 1) <= max_level
    ]
    # Fallback 1: drop the level cap if too few matches
    if len(results) < 6:
        results = [e for e in EXERCISES if goal in e["goal"] and e["equipment"] in equipment_available]
    # Fallback 2: if still too few, include all equipment tiers
    if len(results) < 6:
        results = [e for e in EXERCISES if goal in e["goal"]]
    return results


def apply_injury_substitutions(exercise_names, injuries):
    """
    Given a list of exercise names and the user's injuries, return a mapping
    {original_name: replacement_name_or_None}. None means no substitution was
    needed. This keeps the workout at full length instead of just deleting moves.
    """
    substitutions = {}
    for injury in injuries or []:
        sub_map = INJURY_SUBSTITUTES.get(injury, {})
        for name in exercise_names:
            if name in sub_map:
                substitutions[name] = sub_map[name]
    return substitutions


def build_warmup(count=3):
    return WARMUP_POOL[:count]


def build_cooldown(count=3):
    return COOLDOWN_POOL[:count]
