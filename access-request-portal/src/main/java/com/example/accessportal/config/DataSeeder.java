package com.example.accessportal.config;

import com.example.accessportal.model.User;
import com.example.accessportal.model.enums.Role;
import com.example.accessportal.repository.UserRepository;
import java.time.Instant;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

/**
 * Registration only creates REQUESTERs, so the first APPROVER is created at startup from environment
 * variables (APPROVER_NAME / APPROVER_EMAIL / APPROVER_PASSWORD). Nothing is hardcoded in the source.
 * It is created in MongoDB once; if the email already exists nothing happens.
 */
@Configuration
public class DataSeeder {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    @Bean
    CommandLineRunner seedApprover(UserRepository users,
                                   PasswordEncoder passwordEncoder,
                                   @Value("${app.seed.approver.name:System Approver}") String name,
                                   @Value("${app.seed.approver.email:}") String email,
                                   @Value("${app.seed.approver.password:}") String password) {
        return args -> {
            if (email.isBlank() || password.isBlank()) {
                log.warn("APPROVER_EMAIL / APPROVER_PASSWORD not set - no APPROVER account was seeded");
                return;
            }
            if (users.existsByEmailIgnoreCase(email)) {
                return;
            }
            Instant now = Instant.now();
            User approver = new User();
            approver.setName(name.trim());
            approver.setEmail(email.trim().toLowerCase());
            approver.setPasswordHash(passwordEncoder.encode(password));
            approver.setRole(Role.APPROVER);
            approver.setActive(true);
            approver.setCreatedAt(now);
            approver.setUpdatedAt(now);
            users.save(approver);
            log.info("Seeded APPROVER account {}", approver.getEmail());
        };
    }
}