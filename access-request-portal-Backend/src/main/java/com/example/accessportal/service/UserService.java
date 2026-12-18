package com.example.accessportal.service;

import com.example.accessportal.exception.ResourceNotFoundException;
import com.example.accessportal.model.User;
import com.example.accessportal.repository.UserRepository;
import org.springframework.stereotype.Service;

@Service
public class UserService {

    private final UserRepository users;

    public UserService(UserRepository users) {
        this.users = users;
    }

    public User get(String id) {
        return users.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }
}