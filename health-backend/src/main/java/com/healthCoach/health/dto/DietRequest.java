package com.healthCoach.health.dto;

import java.util.List;

public class DietRequest {

    private int age;
    private double weightKg;
    private double heightCm;
    private String activityLevel;     // sedentary | light | moderate | active | very_active
    private String goal;              // lose_weight | maintain | gain_muscle
    private String dietaryPref;       // vegetarian | vegan | non_veg
    private String cuisine = "any";   // indian | western | asian | mediterranean | mexican | any
    private String budget = "medium"; // low | medium | high
    private int mealsPerDay = 3;      // 2-5
    private int daysCount = 1;        // 1-7
    private boolean quickMealsOnly = false;
    private List<String> allergies;

    public int getAge() { return age; }
    public void setAge(int age) { this.age = age; }

    public double getWeightKg() { return weightKg; }
    public void setWeightKg(double weightKg) { this.weightKg = weightKg; }

    public double getHeightCm() { return heightCm; }
    public void setHeightCm(double heightCm) { this.heightCm = heightCm; }

    public String getActivityLevel() { return activityLevel; }
    public void setActivityLevel(String activityLevel) { this.activityLevel = activityLevel; }

    public String getGoal() { return goal; }
    public void setGoal(String goal) { this.goal = goal; }

    public String getDietaryPref() { return dietaryPref; }
    public void setDietaryPref(String dietaryPref) { this.dietaryPref = dietaryPref; }

    public String getCuisine() { return cuisine; }
    public void setCuisine(String cuisine) { this.cuisine = cuisine; }

    public String getBudget() { return budget; }
    public void setBudget(String budget) { this.budget = budget; }

    public int getMealsPerDay() { return mealsPerDay; }
    public void setMealsPerDay(int mealsPerDay) { this.mealsPerDay = mealsPerDay; }

    public int getDaysCount() { return daysCount; }
    public void setDaysCount(int daysCount) { this.daysCount = daysCount; }

    public boolean isQuickMealsOnly() { return quickMealsOnly; }
    public void setQuickMealsOnly(boolean quickMealsOnly) { this.quickMealsOnly = quickMealsOnly; }

    public List<String> getAllergies() { return allergies; }
    public void setAllergies(List<String> allergies) { this.allergies = allergies; }
}