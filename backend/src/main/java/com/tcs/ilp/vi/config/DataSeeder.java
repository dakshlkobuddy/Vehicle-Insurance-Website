package com.tcs.ilp.vi.config;

import com.tcs.ilp.vi.entity.User;
import com.tcs.ilp.vi.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
public class DataSeeder implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    @Override
    public void run(String... args) {
        // Seed default admin if not present
        if (userRepository.findByUsernameAndRole("admin", "ADMIN").isEmpty()) {
            User admin = new User();
            admin.setUsername("admin");
            admin.setPasswordHash(encoder.encode("admin123"));
            admin.setRole("ADMIN");
            admin.setEmail("admin@transit.in");
            admin.setStatus("Active");
            admin.setCreatedAt(LocalDateTime.now());
            admin.setUpdatedAt(LocalDateTime.now());
            userRepository.save(admin);
            System.out.println("[DataSeeder] Default admin created — username: admin | password: admin123");
        }
    }
}
