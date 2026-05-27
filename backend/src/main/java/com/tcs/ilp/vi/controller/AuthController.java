package com.tcs.ilp.vi.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import com.tcs.ilp.vi.entity.Underwriter;
import com.tcs.ilp.vi.entity.User;
import com.tcs.ilp.vi.repository.UnderwriterRepository;
import com.tcs.ilp.vi.repository.UserRepository;

@RestController
@RequestMapping("/auth")
@CrossOrigin(origins = "http://localhost:4200")
public class AuthController {

    @Autowired private UserRepository userRepository;
    @Autowired private UnderwriterRepository underwriterRepository;

    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    @PostMapping("/login")
    public LoginResponse login(@RequestBody LoginRequest request) {
        String role       = request.getRole()     == null ? "" : request.getRole().trim().toUpperCase();
        String identifier = request.getUsername() == null ? "" : request.getUsername().trim();

        User user;

        if ("UNDERWRITER".equals(role)) {
            // Underwriters log in with their UW code e.g. UW001
            List<Underwriter> allUW = underwriterRepository.findAll();
            Underwriter uw = allUW.stream()
                    .filter(u -> identifier.equalsIgnoreCase(u.getUnderwriterCode()))
                    .findFirst()
                    .orElseThrow(() -> new RuntimeException("Invalid underwriter ID or password"));

            user = userRepository.findById(uw.getUserId())
                    .orElseThrow(() -> new RuntimeException("Invalid underwriter ID or password"));
        } else {
            // Admin logs in with username
            user = userRepository.findByUsernameAndRole(identifier.toLowerCase(), role)
                    .orElseThrow(() -> new RuntimeException("Invalid username or password"));
        }

        if (!"Active".equalsIgnoreCase(user.getStatus())
                || !passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new RuntimeException("Invalid credentials");
        }

        return new LoginResponse(user.getId(), user.getUsername(), user.getRole(), user.getEmail());
    }

    // ── Inner DTOs ──

    public static class LoginRequest {
        private String username;
        private String password;
        private String role;

        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
        public String getRole() { return role; }
        public void setRole(String role) { this.role = role; }
    }

    public static class LoginResponse {
        private Long id;
        private String username;
        private String role;
        private String email;

        public LoginResponse(Long id, String username, String role, String email) {
            this.id       = id;
            this.username = username;
            this.role     = role;
            this.email    = email;
        }

        public Long getId()         { return id; }
        public String getUsername() { return username; }
        public String getRole()     { return role; }
        public String getEmail()    { return email; }
    }
}