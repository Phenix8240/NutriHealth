package com.healthCoach.health.dto;

import java.util.List;

public class FitnessRequest {

    private String goal;              // fat_loss | muscle_gain | endurance | general_fitness
    private String experienceLevel;   // beginner | intermediate | advanced
    private int daysPerWeek = 3;
    private List<String> equipment;   // none | dumbbells | kettlebell | resistance_band | pull_up_bar | gym
    private List<String> injuries;    // knee | shoulder | lower_back
    private int sessionMinutes = 45;

    public String getGoal() { return goal; }
    public void setGoal(String goal) { this.goal = goal; }

    public String getExperienceLevel() { return experienceLevel; }
    public void setExperienceLevel(String experienceLevel) { this.experienceLevel = experienceLevel; }

    public int getDaysPerWeek() { return daysPerWeek; }
    public void setDaysPerWeek(int daysPerWeek) { this.daysPerWeek = daysPerWeek; }

    public List<String> getEquipment() { return equipment; }
    public void setEquipment(List<String> equipment) { this.equipment = equipment; }

    public List<String> getInjuries() { return injuries; }
    public void setInjuries(List<String> injuries) { this.injuries = injuries; }

    public int getSessionMinutes() { return sessionMinutes; }
    public void setSessionMinutes(int sessionMinutes) { this.sessionMinutes = sessionMinutes; }
}