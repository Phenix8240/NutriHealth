package com.healthCoach.health.service;

import com.healthCoach.health.entity.User;

import java.util.List;

public interface UserService {

    User saveUser(User user);

    User updateUser(Long id, User user);

    User getUserById(Long id);

    List<User> getAllUsers();

    void deleteUser(Long id);

    User getUserByEmail(String email);

}