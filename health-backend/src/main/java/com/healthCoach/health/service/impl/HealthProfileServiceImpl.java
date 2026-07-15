package com.healthCoach.health.service.impl;

import com.healthCoach.health.entity.HealthProfile;
import com.healthCoach.health.entity.User;
import com.healthCoach.health.repository.HealthProfileRepository;
import com.healthCoach.health.repository.UserRepository;
import com.healthCoach.health.service.HealthProfileService;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.Period;
import java.util.List;

@Service
public class HealthProfileServiceImpl implements HealthProfileService {

    private final HealthProfileRepository profileRepository;
    private final UserRepository userRepository;

    public HealthProfileServiceImpl(HealthProfileRepository profileRepository,
                                    UserRepository userRepository) {
        this.profileRepository = profileRepository;
        this.userRepository = userRepository;
    }

    @Override
    public HealthProfile saveProfile(HealthProfile profile) {

        Long userId = profile.getUser().getId();

        if (profileRepository.existsByUserId(userId)) {
            throw new RuntimeException("Health Profile already exists for this user.");
        }

        // Fetch complete user from DB
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id : " + userId));

        profile.setUser(user);

        calculateHealthMetrics(profile);

        return profileRepository.save(profile);
    }

    @Override
    public HealthProfile updateProfile(Long id, HealthProfile updatedProfile) {

        HealthProfile profile = getProfileById(id);

        profile.setHeight(updatedProfile.getHeight());
        profile.setWeight(updatedProfile.getWeight());
        profile.setGoalWeight(updatedProfile.getGoalWeight());
        profile.setBodyFatPercentage(updatedProfile.getBodyFatPercentage());
        profile.setActivityLevel(updatedProfile.getActivityLevel());
        profile.setGoal(updatedProfile.getGoal());
        profile.setDietPreference(updatedProfile.getDietPreference());
        profile.setMedicalConditions(updatedProfile.getMedicalConditions());
        profile.setAllergies(updatedProfile.getAllergies());

        // Reload user from database
        User user = userRepository.findById(profile.getUser().getId())
                .orElseThrow(() -> new RuntimeException("User not found"));

        profile.setUser(user);

        calculateHealthMetrics(profile);

        return profileRepository.save(profile);
    }

    @Override
    public HealthProfile getProfileById(Long id) {
        return profileRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Health Profile not found."));
    }

    @Override
    public HealthProfile getProfileByUserId(Long userId) {
        return profileRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Health Profile not found."));
    }

    @Override
    public List<HealthProfile> getAllProfiles() {
        return profileRepository.findAll();
    }

    @Override
    public void deleteProfile(Long id) {
        profileRepository.delete(getProfileById(id));
    }

    // ==========================
    // BMI, BMR, TDEE
    // ==========================

    private void calculateHealthMetrics(HealthProfile profile) {

        User user = profile.getUser();

        if (user.getDateOfBirth() == null) {
            throw new RuntimeException("Date of Birth is missing for user.");
        }

        if (user.getGender() == null) {
            throw new RuntimeException("Gender is missing for user.");
        }

        double heightInMeter = profile.getHeight() / 100.0;

        double bmi = profile.getWeight() / (heightInMeter * heightInMeter);
        profile.setBmi(round(bmi));

        int age = Period.between(
                user.getDateOfBirth(),
                LocalDate.now()
        ).getYears();

        double bmr;

        if (user.getGender().equalsIgnoreCase("Male")) {

            bmr = (10 * profile.getWeight())
                    + (6.25 * profile.getHeight())
                    - (5 * age)
                    + 5;

        } else {

            bmr = (10 * profile.getWeight())
                    + (6.25 * profile.getHeight())
                    - (5 * age)
                    - 161;
        }

        profile.setBmr(round(bmr));

        double activityFactor;

        switch (profile.getActivityLevel().toLowerCase()) {

            case "sedentary":
                activityFactor = 1.2;
                break;

            case "light":
                activityFactor = 1.375;
                break;

            case "moderate":
                activityFactor = 1.55;
                break;

            case "active":
                activityFactor = 1.725;
                break;

            case "very active":
                activityFactor = 1.9;
                break;

            default:
                activityFactor = 1.2;
        }

        profile.setTdee(round(bmr * activityFactor));
    }

    private double round(double value) {
        return Math.round(value * 100.0) / 100.0;
    }
}