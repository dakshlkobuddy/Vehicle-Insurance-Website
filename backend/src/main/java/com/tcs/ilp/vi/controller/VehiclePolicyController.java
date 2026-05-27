package com.tcs.ilp.vi.controller;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.tcs.ilp.vi.entity.*;
import com.tcs.ilp.vi.repository.*;

@RestController
@RequestMapping("/policies")
@CrossOrigin(origins = "http://localhost:4200")
public class VehiclePolicyController {

    @Autowired private VehiclePolicyRepository policyRepo;
    @Autowired private PolicyHistoryRepository historyRepo;
    @Autowired private PolicyRenewalRepository renewalRepo;
    @Autowired private AuditLogRepository auditLogRepository;

    @GetMapping
    public List<VehiclePolicy> getAll() { return policyRepo.findAll(); }

    @GetMapping("/{id}")
    public VehiclePolicy getById(@PathVariable Long id) {
        return policyRepo.findById(id).orElseThrow(() -> new RuntimeException("Policy not found: " + id));
    }

    @PostMapping
    public VehiclePolicy create(@RequestBody VehiclePolicy policy) {
        LocalDateTime now = LocalDateTime.now();
        if (policy.getCreatedAt() == null) policy.setCreatedAt(now);
        policy.setUpdatedAt(now);
        if (policy.getStatus() == null || policy.getStatus().isBlank())
            policy.setStatus(resolveStatus(policy.getExpiryDate()));
        VehiclePolicy saved = policyRepo.save(policy);

        // Record creation in policy history
        saveHistory(saved.getId(), saved.getPolicyNumber(), "CREATE",
                "Policy created", null, saved.getPolicyType(), saved.getUnderwriterId(), null);
        saveAudit(null, "CREATE", "VEHICLE_POLICY", saved.getId(), "Policy created: " + saved.getPolicyNumber());
        return saved;
    }

    @PutMapping("/{id}")
    public VehiclePolicy update(@PathVariable Long id, @RequestBody VehiclePolicy incoming) {
        VehiclePolicy policy = policyRepo.findById(id).orElseThrow(() -> new RuntimeException("Not found"));
        String oldType = policy.getPolicyType();
        // String oldExpiry = policy.getExpiryDate() != null ? policy.getExpiryDate().toString() : null;

        policy.setPolicyNumber(incoming.getPolicyNumber());
        policy.setUnderwriterId(incoming.getUnderwriterId());
        policy.setVehicleNumber(incoming.getVehicleNumber());
        policy.setOwnerName(incoming.getOwnerName());
        policy.setOwnerPhone(incoming.getOwnerPhone());
        policy.setEngineNumber(incoming.getEngineNumber());
        policy.setChassisNumber(incoming.getChassisNumber());
        policy.setVehicleType(incoming.getVehicleType());
        policy.setPurchaseDate(incoming.getPurchaseDate());
        policy.setStartDate(incoming.getStartDate());
        policy.setPolicyType(incoming.getPolicyType());
        policy.setExpiryDate(incoming.getExpiryDate());
        policy.setStatus(incoming.getStatus() == null || incoming.getStatus().isBlank()
                ? resolveStatus(incoming.getExpiryDate()) : incoming.getStatus());
        policy.setPremiumAmount(incoming.getPremiumAmount());
        policy.setUpdatedAt(LocalDateTime.now());

        VehiclePolicy saved = policyRepo.save(policy);

        // Track type change
        if (!oldType.equals(saved.getPolicyType())) {
            saveHistory(saved.getId(), saved.getPolicyNumber(), "TYPE_CHANGE",
                    "Policy type changed from " + oldType + " to " + saved.getPolicyType(),
                    oldType, saved.getPolicyType(), saved.getUnderwriterId(), null);
        }
        saveAudit(null, "UPDATE", "VEHICLE_POLICY", saved.getId(), "Policy updated: " + saved.getPolicyNumber());
        return saved;
    }

    /**
     * Renew a policy: extend expiry by N years, log renewal history.
     * Body: { renewalYears: int, renewedBy: Long }
     */
    @PutMapping("/{id}/renew")
    public VehiclePolicy renew(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        VehiclePolicy policy = policyRepo.findById(id).orElseThrow(() -> new RuntimeException("Not found"));
        int years = body.containsKey("renewalYears") ? (int) body.get("renewalYears") : 1;
        Long renewedBy = body.containsKey("renewedBy") ? Long.valueOf(body.get("renewedBy").toString()) : null;
        double premium = body.containsKey("premiumAmount") ? Double.parseDouble(body.get("premiumAmount").toString()) : 0;

        LocalDate oldExpiry = policy.getExpiryDate();
        LocalDate newExpiry = (oldExpiry != null ? oldExpiry : LocalDate.now()).plusYears(years);
        policy.setExpiryDate(newExpiry);
        policy.setStatus("Active");
        policy.setUpdatedAt(LocalDateTime.now());
        VehiclePolicy saved = policyRepo.save(policy);

        // Save renewal record
        PolicyRenewal renewal = new PolicyRenewal();
        renewal.setPolicyId(saved.getId());
        renewal.setOldExpiryDate(oldExpiry);
        renewal.setNewExpiryDate(newExpiry);
        renewal.setRenewalYears(years);
        renewal.setPremiumAmount(premium);
        renewal.setRenewedBy(renewedBy);
        renewal.setRenewedAt(LocalDateTime.now());
        renewalRepo.save(renewal);

        saveHistory(saved.getId(), saved.getPolicyNumber(), "RENEW",
                "Policy renewed for " + years + " year(s). Premium: ₹" + premium,
                oldExpiry != null ? oldExpiry.toString() : null,
                newExpiry.toString(), renewedBy, null);
        saveAudit(renewedBy, "RENEW", "VEHICLE_POLICY", saved.getId(), "Policy renewed: " + saved.getPolicyNumber());
        return saved;
    }

    /**
     * Delete a policy with a mandatory reason — stored in policy_history.
     * Body: { reason: String, deletedBy: Long, deletedByCode: String }
     */
    @DeleteMapping("/{id}")
    public Map<String, String> deletePolicy(@PathVariable Long id, @RequestBody(required = false) Map<String, Object> body) {
        VehiclePolicy policy = policyRepo.findById(id).orElseThrow(() -> new RuntimeException("Policy not found: " + id));

        String reason = body != null && body.containsKey("reason") ? body.get("reason").toString().trim() : "";
        Long deletedBy = body != null && body.containsKey("deletedBy") ? Long.valueOf(body.get("deletedBy").toString()) : null;
        String deletedByCode = body != null && body.containsKey("deletedByCode") ? body.get("deletedByCode").toString() : null;

        // Save deletion history BEFORE deleting
        saveHistory(policy.getId(), policy.getPolicyNumber(), "DELETE",
                reason.isEmpty() ? "Policy deleted" : reason,
                null, null, deletedBy, deletedByCode);
        saveAudit(deletedBy, "DELETE", "VEHICLE_POLICY", id, "Policy deleted: " + policy.getPolicyNumber() + " | Reason: " + reason);

        policyRepo.deleteById(id);
        return Map.of("message", "Policy " + policy.getPolicyNumber() + " deleted successfully.");
    }

    /** Get full history for a policy (by policyId) */
    @GetMapping("/{id}/history")
    public List<PolicyHistory> getPolicyHistory(@PathVariable Long id) {
        return historyRepo.findByPolicyIdOrderByPerformedAtDesc(id);
    }

    @GetMapping("/{id}/invoice")
    public ResponseEntity<byte[]> downloadInvoice(@PathVariable Long id) {
        VehiclePolicy policy = policyRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Policy not found: " + id));

        String html = buildInvoiceHtml(policy);
        byte[] bytes = html.getBytes(StandardCharsets.UTF_8);
        String fileName = "invoice-" + safe(policy.getPolicyNumber(), id.toString()) + ".html";

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, ContentDisposition.attachment().filename(fileName).build().toString())
                .contentType(MediaType.TEXT_HTML)
                .contentLength(bytes.length)
                .body(bytes);
    }

    private String resolveStatus(LocalDate expiryDate) {
        if (expiryDate == null) return "Active";
        return expiryDate.isBefore(LocalDate.now()) ? "Expired" : "Active";
    }

    private void saveHistory(Long policyId, String policyNumber, String action,
                             String reason, String oldValue, String newValue,
                             Long performedBy, String performedByCode) {
        PolicyHistory h = new PolicyHistory();
        h.setPolicyId(policyId);
        h.setPolicyNumber(policyNumber);
        h.setAction(action);
        h.setReason(reason);
        h.setOldValue(oldValue);
        h.setNewValue(newValue);
        h.setPerformedBy(performedBy);
        h.setPerformedByCode(performedByCode);
        h.setPerformedAt(LocalDateTime.now());
        historyRepo.save(h);
    }

    private void saveAudit(Long userId, String action, String entityType, Long entityId, String desc) {
        AuditLog log = new AuditLog();
        log.setUserId(userId); log.setAction(action); log.setEntityType(entityType);
        log.setEntityId(entityId); log.setDescription(desc); log.setCreatedAt(LocalDateTime.now());
        auditLogRepository.save(log);
    }

    private String buildInvoiceHtml(VehiclePolicy policy) {
        String amount = policy.getPremiumAmount() == null ? "Not available" : String.format("INR %.2f", policy.getPremiumAmount());
        String issueDate = LocalDate.now().toString();
        return """
                <!doctype html>
                <html>
                <head>
                  <meta charset="utf-8">
                  <title>Policy Invoice</title>
                  <style>
                    body { font-family: Arial, sans-serif; color: #1f2937; margin: 36px; }
                    .top { display: flex; justify-content: space-between; border-bottom: 2px solid #2563eb; padding-bottom: 16px; }
                    h1 { margin: 0; color: #1d4ed8; font-size: 28px; }
                    .muted { color: #6b7280; font-size: 13px; }
                    .section { margin-top: 24px; }
                    .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px 28px; }
                    .item { border-bottom: 1px solid #e5e7eb; padding-bottom: 8px; }
                    .label { color: #6b7280; font-size: 12px; text-transform: uppercase; }
                    .value { font-size: 15px; font-weight: 600; margin-top: 3px; }
                    .total { margin-top: 24px; background: #eff6ff; border: 1px solid #bfdbfe; padding: 18px; text-align: right; }
                    .total .value { font-size: 24px; color: #1d4ed8; }
                    @media print { body { margin: 20px; } }
                  </style>
                </head>
                <body>
                  <div class="top">
                    <div>
                      <h1>Vehicle Insurance Invoice</h1>
                      <div class="muted">Generated from Vehicle Insurance Management System</div>
                    </div>
                    <div>
                      <div class="label">Invoice Date</div>
                      <div class="value">%s</div>
                    </div>
                  </div>
                  <div class="section grid">
                    %s
                  </div>
                  <div class="total">
                    <div class="label">Premium Amount</div>
                    <div class="value">%s</div>
                  </div>
                </body>
                </html>
                """.formatted(issueDate, invoiceItems(policy), escape(amount));
    }

    private String invoiceItems(VehiclePolicy policy) {
        return item("Policy Number", policy.getPolicyNumber())
                + item("Owner Name", policy.getOwnerName())
                + item("Owner Phone", policy.getOwnerPhone())
                + item("Vehicle Number", policy.getVehicleNumber())
                + item("Vehicle Type", policy.getVehicleType())
                + item("Insurance Type", policy.getPolicyType())
                + item("Start Date", policy.getStartDate() == null ? null : policy.getStartDate().toString())
                + item("Expiry Date", policy.getExpiryDate() == null ? null : policy.getExpiryDate().toString())
                + item("Purchase Date", policy.getPurchaseDate() == null ? null : policy.getPurchaseDate().toString())
                + item("Status", policy.getStatus())
                + item("Engine Number", policy.getEngineNumber())
                + item("Chassis Number", policy.getChassisNumber());
    }

    private String item(String label, String value) {
        return """
                  <div class="item">
                    <div class="label">%s</div>
                    <div class="value">%s</div>
                  </div>
                """.formatted(escape(label), escape(safe(value, "-")));
    }

    private String safe(String value, String fallback) {
        return value == null || value.isBlank() ? fallback : value;
    }

    private String escape(String value) {
        return safe(value, "")
                .replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;")
                .replace("'", "&#39;");
    }
}
