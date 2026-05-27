package com.tcs.ilp.vi.controller;

import java.time.LocalDateTime;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;
import com.tcs.ilp.vi.entity.User;
import com.tcs.ilp.vi.repository.UserRepository;
import com.tcs.ilp.vi.repository.AuditLogRepository;
import com.tcs.ilp.vi.entity.AuditLog;

@RestController
@RequestMapping("/users")
@CrossOrigin(origins = "http://localhost:4200")
public class UserController {

    @Autowired private UserRepository userRepository;
    @Autowired private AuditLogRepository auditLogRepository;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    @GetMapping
    public List<User> getAllUsers() { return userRepository.findAll(); }

    @PostMapping
    public User saveUser(@RequestBody User user) {
        LocalDateTime now = LocalDateTime.now();
        user.setCreatedAt(now); user.setUpdatedAt(now);
        user.setUsername(user.getUsername().toLowerCase());
        user.setRole(user.getRole().toUpperCase());
        if (user.getStatus() == null || user.getStatus().isBlank()) user.setStatus("Active");
        user.setPasswordHash(passwordEncoder.encode(user.getPasswordHash()));
        User saved = userRepository.save(user);
        saveAudit(saved.getId(), "CREATE", "USER", saved.getId(), "User created: " + saved.getUsername());
        return saved;
    }

    @PutMapping("/{id}/password")
    public User updatePassword(@PathVariable Long id, @RequestBody User incoming) {
        User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
        user.setPasswordHash(passwordEncoder.encode(incoming.getPasswordHash()));
        user.setUpdatedAt(LocalDateTime.now());
        User saved = userRepository.save(user);
        saveAudit(saved.getId(), "UPDATE_PASSWORD", "USER", saved.getId(), "Password updated: " + saved.getUsername());
        return saved;
    }

    private void saveAudit(Long userId, String action, String entityType, Long entityId, String description) {
        AuditLog log = new AuditLog();
        log.setUserId(userId); log.setAction(action); log.setEntityType(entityType);
        log.setEntityId(entityId); log.setDescription(description); log.setCreatedAt(LocalDateTime.now());
        auditLogRepository.save(log);
    }
}
