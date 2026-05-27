package com.tcs.ilp.vi.controller;

import java.time.LocalDateTime;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import com.tcs.ilp.vi.entity.*;
import com.tcs.ilp.vi.repository.*;

@RestController
@RequestMapping("/underwriters")
@CrossOrigin(origins = "http://localhost:4200")
public class UnderwriterController {

    @Autowired private UnderwriterRepository repository;
    @Autowired private AuditLogRepository auditLogRepository;

    @GetMapping
    public List<Underwriter> getAll() { return repository.findAll(); }

    @GetMapping("/{id}")
    public Underwriter getById(@PathVariable Long id) {
        return repository.findById(id).orElseThrow(() -> new RuntimeException("Underwriter not found: " + id));
    }

    @PostMapping
    public Underwriter add(@RequestBody Underwriter uw) {
        LocalDateTime now = LocalDateTime.now();
        if (uw.getCreatedAt() == null) uw.setCreatedAt(now);
        uw.setUpdatedAt(now);
        if (uw.getStatus() == null || uw.getStatus().isBlank()) uw.setStatus("Active");
        Underwriter saved = repository.save(uw);
        saveAudit(saved.getUserId(), "CREATE", "UNDERWRITER", saved.getId(), "Underwriter created: " + saved.getUnderwriterCode());
        return saved;
    }

    @PutMapping("/{id}")
    public Underwriter update(@PathVariable Long id, @RequestBody Underwriter incoming) {
        Underwriter uw = repository.findById(id).orElseThrow(() -> new RuntimeException("Not found"));
        uw.setUnderwriterCode(incoming.getUnderwriterCode());
        uw.setUserId(incoming.getUserId()); uw.setFullName(incoming.getFullName());
        uw.setDateOfBirth(incoming.getDateOfBirth()); uw.setJoiningDate(incoming.getJoiningDate());
        uw.setStatus(incoming.getStatus()); uw.setUpdatedAt(LocalDateTime.now());
        Underwriter saved = repository.save(uw);
        saveAudit(saved.getUserId(), "UPDATE", "UNDERWRITER", saved.getId(), "Underwriter updated: " + saved.getUnderwriterCode());
        return saved;
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        Underwriter uw = repository.findById(id).orElseThrow(() -> new RuntimeException("Not found"));
        repository.deleteById(id);
        saveAudit(uw.getUserId(), "DELETE", "UNDERWRITER", id, "Underwriter deleted: " + uw.getUnderwriterCode());
    }

    private void saveAudit(Long userId, String action, String entityType, Long entityId, String desc) {
        AuditLog log = new AuditLog();
        log.setUserId(userId); log.setAction(action); log.setEntityType(entityType);
        log.setEntityId(entityId); log.setDescription(desc); log.setCreatedAt(LocalDateTime.now());
        auditLogRepository.save(log);
    }
}
