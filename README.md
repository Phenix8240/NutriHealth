# NutriHealth

A full-stack health coaching platform combining personalized nutrition planning, AI-assisted symptom triage, and ML-generated fitness programs.

NutriHealth helps users track their health goals through three core AI-powered tools: **NutriDoctor** (symptom triage), a **Fitness Planner** (personalized weekly training splits), and a **Meal Planner** (AI-generated diet plans with recipe suggestions).

---

## Table of Contents

- [Architecture](#architecture)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Frontend Setup](#frontend-setup)
  - [Backend Setup](#backend-setup)
  - [ML Service Setup](#ml-service-setup)
- [Environment Variables](#environment-variables)
- [API Overview](#api-overview)
- [Known Issues](#known-issues)
- [Roadmap](#roadmap)

---

## Architecture

NutriHealth is composed of three independent services:

```
┌─────────────────────┐       ┌──────────────────────┐       ┌───────────────────────┐
│   React Frontend     │──────▶│   Spring Boot API     │──────▶│  Python ML Service      │
│   (Vite + Tailwind)  │       │   (Java, port 8080)   │       │  (FastAPI, port 8000)   │
│   port 5173          │       │                        │       │                         │
└─────────────────────┘       └──────────┬─────────────┘       └───────────────────────┘
                                          │
                                          ▼
                                ┌───────────────────┐
                                │  Google Gemini API  │
                                │  (Spring AI client) │
                                └───────────────────┘
```

- **Frontend** — React SPA handling auth, meal browsing, and the NutriDoctor / Fitness Planner UIs.
- **Spring Boot backend** — REST API for auth, meal plans, fitness plans, and nutrition analysis; proxies ML-heavy requests to the Python service and Gemini.
- **Python ML service** — FastAPI service hosting the diet and fitness recommendation models (`/predict-diet`, `/predict-fitness`).
- **Gemini AI** — Used via Spring AI's `ChatClient` for text/image nutrition analysis and recipe generation.

---

## Features

- 🔐 **Authentication** — Signup/login with persisted session (localStorage-backed, cross-tab sync).
- 🥗 **Nutrition Plans** — Personalized meal recommendations based on goals, diet, budget, and cuisine.
- 📅 **Meal Planner** — Multi-day AI-generated meal plans enriched with recipes.
- 🍳 **Recipe Generator** — Structured recipes generated from natural-language prompts via Gemini.
- 🏋️ **Fitness Planner** — Weekly training splits tailored to goal, experience level, equipment, and injuries, with injury-aware exercise substitutions.
- 🩺 **NutriDoctor (AI-assisted triage)** — Symptom + vitals intake with risk-level triage, red-flag detection, and specialist recommendations.
- 💚 **Health Monitoring** — BMI, calorie, and hydration tracking.
- 📱 **Responsive navbar** — Persistent across all routes, with profile dropdown and mobile menu.

---

## Tech Stack

**Frontend**
- React (Vite)
- React Router
- Tailwind CSS
- Axios

**Backend**
- Spring Boot (Java)
- Spring AI (`spring-ai-google-genai`) — Gemini integration
- WebClient (reactive HTTP client to the ML service)

**ML Service**
- FastAPI (Python)
- scikit-learn (macro-ratio regression model)
- NumPy

**AI / External APIs**
- Google Gemini (via Spring AI `ChatClient`)

---

## Project Structure

```
health-project/
├── health-frontend/          # React + Vite app
│   └── src/
│       ├── components/       # Navbar, AuthContext, ProtectedRoute
│       └── pages/            # Home, Login, Signup, Dashboard, Meals,
│                              # Services, Fitness, NutriDoctor
├── health/                   # Spring Boot backend
│   └── src/main/java/com/healthCoach/health/
│       ├── controller/       # MealController, FitnessController,
│       │                     # NutritionController, UserController...
│       ├── service/          # MealService, NutritionService...
│       ├── dto/               # DietRequest, FitnessRequest, MealPlanResult...
│       ├── entity/            # MealPlan, User...
│       └── config/            # MlServiceClient (WebClient wrapper)
└── ml-service/                # Python FastAPI service
    ├── main.py                # /predict-diet, /predict-fitness, /health
    ├── food_db.py              # Food database + scoring engine
    └── exercise_db.py          # Exercise database + injury substitutions
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- Java 21+ and Maven
- Python 3.10+
- A Google Gemini API key

### Frontend Setup

```bash
cd health-frontend
npm install
npm run dev
```

Runs on `http://localhost:5173`. Configure a proxy in `vite.config.js` so `/api` requests forward to the Spring Boot backend on port 8080:

```js
// vite.config.js
export default {
  server: {
    proxy: {
      "/api": "http://localhost:8080",
    },
  },
};
```

### Backend Setup

```bash
cd health
./mvnw spring-boot:run
```

Runs on `http://localhost:8080`. Requires a `GEMINI_API_KEY` (see [Environment Variables](#environment-variables)).

### ML Service Setup

```bash
cd ml-service
python -m venv venv
venv\Scripts\activate        # Windows — use `source venv/bin/activate` on Mac/Linux
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

Runs on `http://localhost:8000`. Verify it's up with:

```bash
curl http://localhost:8000/health
```

---

## Environment Variables

**Backend (`application.properties` / `application.yml`)**

```properties
# Gemini model — see note below on model deprecations
spring.ai.google.genai.chat.options.model=gemini-3-flash-preview
spring.ai.google.genai.api-key=${GEMINI_API_KEY}

# ML service base URL
ml.service.base-url=http://localhost:8000
```

> **Note:** Google periodically restricts older Gemini model strings (e.g. `gemini-2.5-flash`) for new API keys ahead of their official shutdown dates. If you see a `404 ... no longer available` error, check [Google's deprecation page](https://ai.google.dev/gemini-api/docs/deprecations) and update the model string accordingly.

**Frontend**

No `.env` required by default — API calls are relative (`/api/...`) and rely on the Vite dev proxy pointing to the backend.

---

## API Overview

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/users` | Sign up a new user |
| `GET` | `/api/users/email/{email}` | Look up a user by email (used for login) |
| `POST` | `/api/meal-plan/generate/{healthProfileId}` | Generate an AI meal plan |
| `GET` | `/api/meal-plan/{healthProfileId}` | Fetch a saved meal plan |
| `PUT` | `/api/meal-plan/regenerate/{healthProfileId}` | Regenerate a meal plan |
| `DELETE` | `/api/meal-plan/{healthProfileId}` | Delete a meal plan |
| `POST` | `/api/fitness/predict` | Generate a weekly fitness plan |
| `POST` | `/api/ai-doctor/consult` | Get an AI-assisted symptom triage |
| `POST` | `/api/nutrition/text` | Analyze nutrition from a text description |
| `POST` | `/api/nutrition/image` | Analyze nutrition from a food photo |

> ⚠️ **Security note:** The current login flow (`GET /api/users/email/:email` + client-side password comparison) ships password data to the browser. This should be replaced with a dedicated `POST /api/auth/login` endpoint that performs a hashed password check server-side before any production deployment.

---

## Known Issues

- Login performs password verification client-side — flagged as a pre-production blocker (see security note above).
- Gemini model strings require periodic updates as Google deprecates older versions for new API keys.
- The ML service's macro-ratio model is trained on synthetic data at startup — swap in a real trained model (`joblib.load("model.pkl")`) once labeled data is available.

## Roadmap

- [ ] Server-side authentication with hashed passwords and a real `/api/auth/login` endpoint
- [ ] Persist fitness plans (currently generated on-demand, not saved)
- [ ] User-scoped meal plan history
- [ ] Replace synthetic-data ML model with a trained model on real user outcomes
- [ ] Add automated tests (frontend + backend)

---

## License

This project was built as a final-year academic project. License terms to be determined by the project owner.
