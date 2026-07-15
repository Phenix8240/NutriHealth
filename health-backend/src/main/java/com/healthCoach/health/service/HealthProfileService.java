package com.healthCoach.health.service;

import com.healthCoach.health.entity.HealthProfile;

import java.util.List;

public interface HealthProfileService {

    HealthProfile saveProfile(HealthProfile profile);

    HealthProfile updateProfile(Long id, HealthProfile profile);

    HealthProfile getProfileById(Long id);

    HealthProfile getProfileByUserId(Long userId);

    List<HealthProfile> getAllProfiles();

    void deleteProfile(Long id);

}