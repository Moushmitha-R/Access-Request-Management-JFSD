package com.example.accessportal.service;

import com.example.accessportal.dto.auth.LoginRequestDto;
import com.example.accessportal.dto.auth.RegisterRequestDto;
import com.example.accessportal.exception.BadRequestException;
import com.example.accessportal.model.User;
import com.example.accessportal.model.enums.Role;
import com.example.accessportal.repository.UserRepository;
import com.example.accessportal.security.UserPrincipal;
import java.time.Instant;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;

    public AuthService(UserRepository users, PasswordEncoder passwordEncoder,
                       AuthenticationManager authenticationManager) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
    }

    /** Self-registration always creates an active REQUESTER. Clients cannot choose the role. */
    public User register(RegisterRequestDto dto) {
        if (users.existsByEmailIgnoreCase(dto.email().trim())) {
            throw new BadRequestException("Email is already registered");
        }
        Instant now = Instant.now();
        User user = new User();
        user.setName(dto.name().trim());
        user.setEmail(dto.email().trim().toLowerCase());
        user.setPasswordHash(passwordEncoder.encode(dto.password()));
        user.setRole(Role.REQUESTER);
        user.setActive(true);
        user.setCreatedAt(now);
        user.setUpdatedAt(now);
        return users.save(user);
    }

    /**
     * Checks email + BCrypt password through Spring Security.
     * Wrong credentials / inactive user throw an AuthenticationException, mapped to 401 by GlobalExceptionHandler.
     */
    public UserPrincipal login(LoginRequestDto dto) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(dto.email().trim(), dto.password()));
        return (UserPrincipal) authentication.getPrincipal();
    }
}