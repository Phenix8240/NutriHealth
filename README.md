# NutriHealth

A full-stack AI-powered health coaching platform combining personalized nutrition planning, AI-assisted symptom triage, adaptive fitness planning, and intelligent health analytics.

NutriHealth helps users improve their lifestyle through three AI-powered modules:

- 🩺 NutriDoctor (AI Symptom Triage)
- 🏋️ AI Fitness Planner
- 🥗 AI Meal Planner

The system uses Spring Boot, React, FastAPI, PostgreSQL, and Google Gemini AI to deliver personalized healthcare recommendations.

---

# Table of Contents

- Architecture
- Features
- Tech Stack
- Project Structure
- Getting Started
- Environment Variables
- Database Configuration
- API Overview
- Known Issues
- Roadmap

---

# Architecture

```
                         +-----------------------+
                         |     React Frontend    |
                         |   (Vite + Tailwind)   |
                         |      Port 5173        |
                         +-----------+-----------+
                                     |
                                     |
                              REST API (JSON)
                                     |
                                     ▼
                    +--------------------------------+
                    |     Spring Boot Backend        |
                    |           Port 8080            |
                    +---------------+----------------+
                                    |
          +-------------------------+-----------------------+
          |                         |                       |
          ▼                         ▼                       ▼
   PostgreSQL Database       Google Gemini API       Python ML Service
      (NeonDB / Local)        (Spring AI Client)         (FastAPI)
            5432                                          Port 8000
```

---

# Features

## Authentication

- User Signup
- User Login
- JWT Authentication (Future)
- Secure Session Management

---

## AI Nutrition

- Personalized Meal Plans
- Budget-based Meals
- Indian Cuisine Support
- AI Recipe Generation
- Food Nutrition Analysis

---

## Fitness Planner

- Weekly Workout Plan
- Goal Based Exercises
- Injury-aware Exercise Suggestions
- Progressive Training Split

---

## NutriDoctor

- Symptom Analysis
- Risk Prediction
- Specialist Recommendation
- AI Medical Advice

---

## Health Monitoring

- BMI Calculator
- BMR Calculator
- TDEE Calculator
- Water Tracking
- Calorie Tracking
- Health Logs
- Fitness Progress

---

## AI Features

- Explainable AI Recommendations
- Personalized Meal Suggestions
- Nutrition Analysis
- Adaptive Recommendation Engine

---

# Tech Stack

## Frontend

- React
- Vite
- Tailwind CSS
- Axios
- React Router

---

## Backend

- Java 21
- Spring Boot
- Spring Data JPA
- Spring AI
- Hibernate
- Maven

---

## Database

### PostgreSQL

Supports

- Local PostgreSQL
- Neon Cloud PostgreSQL

ORM

- Hibernate
- Spring Data JPA

---

## Machine Learning

- Python
- FastAPI
- NumPy
- scikit-learn

---

## AI

- Google Gemini API
- Spring AI ChatClient

---

# Project Structure

```
health-project

│

├── health-frontend

│ ├── src

│ │ ├── components

│ │ ├── pages

│ │ ├── services

│ │ └── assets

│

├── health

│ ├── controller

│ ├── service

│ ├── repository

│ ├── entity

│ ├── dto

│ ├── config

│ └── security

│

└── ml-service

├── main.py

├── food_db.py

├── exercise_db.py

└── model.py

```

---

# Getting Started

## Prerequisites

- Java 21+
- Node.js 18+
- Maven
- PostgreSQL
- Python 3.10+
- Google Gemini API Key

---

# Frontend

```
cd health-frontend

npm install

npm run dev
```

Runs on

```
http://localhost:5173
```

---

# Backend

```
cd health-backend

./mvnw spring-boot:run
```

Runs on

```
http://localhost:8080
```

---

# ML Service

```
cd ml-service

python -m venv venv

venv\Scripts\activate

pip install -r requirements.txt

uvicorn main:app --reload --port 8000
```

Runs on

```
http://localhost:8000
```

---

# Database Configuration

## Option 1 : Local PostgreSQL

Install PostgreSQL

Create Database

```
nutrihealth
```

application.properties

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/nutrihealth
spring.datasource.username=postgres
spring.datasource.password=your_password

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true

spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.PostgreSQLDialect
```

---

## Option 2 : Neon PostgreSQL Cloud

Create a database on

https://neon.tech

Copy the connection string

Example

```properties
spring.datasource.url=jdbc:postgresql://ep-example.us-east-2.aws.neon.tech/nutrihealth?sslmode=require

spring.datasource.username=neondb_owner

spring.datasource.password=YOUR_PASSWORD

spring.jpa.hibernate.ddl-auto=update

spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.PostgreSQLDialect
```

---

# Environment Variables

application.properties

```properties
# PostgreSQL

spring.datasource.url=${DATABASE_URL}

spring.datasource.username=${DATABASE_USERNAME}

spring.datasource.password=${DATABASE_PASSWORD}

spring.datasource.driver-class-name=org.postgresql.Driver

# Hibernate

spring.jpa.hibernate.ddl-auto=update

spring.jpa.show-sql=true

spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.PostgreSQLDialect

# Gemini

spring.ai.google.genai.api-key=${GEMINI_API_KEY}

spring.ai.google.genai.chat.options.model=gemini-2.5-flash

# ML Service

ml.service.base-url=http://localhost:8000
```

---

---

# API Overview

| Method | Endpoint | Description |
|----------|--------------------------|--------------------------------|
| POST | /api/users | Register User |
| GET | /api/users | Get Users |
| POST | /api/auth/login | Login |
| POST | /api/meal-plan/generate | Generate Meal Plan |
| POST | /api/fitness/predict | Generate Workout Plan |
| POST | /api/nutrition/text | Nutrition Analysis |
| POST | /api/nutrition/image | Food Image Analysis |
| POST | /api/ai-doctor/consult | AI Doctor |
| GET | /api/health-profile | Health Profile |
| POST | /api/health-log | Daily Health Log |

---

# Known Issues

- JWT Authentication is under development.
- Gemini model versions may require updates.
- ML models currently use synthetic data.
- Offline mode is not supported.

---

# Roadmap

- [ ] JWT Authentication
- [ ] OAuth Login
- [ ] Fitness Progress Tracking
- [ ] Smartwatch Integration
- [ ] Wearable Device Support
- [ ] Food Barcode Scanner
- [ ] Voice Assistant
- [ ] AI Chat Health Coach
- [ ] Doctor Appointment Booking
- [ ] PostgreSQL Cloud Backup
- [ ] Docker Deployment
- [ ] Kubernetes Deployment

---

# Future Scope

- Predictive Disease Analysis
- Explainable AI
- Digital Health Twin
- AI Dietitian
- AI Personal Trainer
- Personalized Health Risk Prediction
- Smart Nutrition Recommendation
- Adaptive Learning Recommendation Engine

---

# License

MIT License

Copyright © 2026 NutriHealth
