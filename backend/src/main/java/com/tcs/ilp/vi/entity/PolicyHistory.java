package com.tcs.ilp.vi.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "policy_history")
public class PolicyHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long policyId;
    private String policyNumber;
    private String action;          // CREATE, UPDATE, RENEW, DELETE, TYPE_CHANGE

    @Column(length = 2000)
    private String reason;          // Deletion reason / change note

    private String oldValue;        // e.g. old expiry / old type
    private String newValue;        // e.g. new expiry / new type
    private Long performedBy;       // underwriter DB id
    private String performedByCode; // e.g. UW001
    private LocalDateTime performedAt;

    public PolicyHistory() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getPolicyId() { return policyId; }
    public void setPolicyId(Long policyId) { this.policyId = policyId; }
    public String getPolicyNumber() { return policyNumber; }
    public void setPolicyNumber(String policyNumber) { this.policyNumber = policyNumber; }
    public String getAction() { return action; }
    public void setAction(String action) { this.action = action; }
    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
    public String getOldValue() { return oldValue; }
    public void setOldValue(String oldValue) { this.oldValue = oldValue; }
    public String getNewValue() { return newValue; }
    public void setNewValue(String newValue) { this.newValue = newValue; }
    public Long getPerformedBy() { return performedBy; }
    public void setPerformedBy(Long performedBy) { this.performedBy = performedBy; }
    public String getPerformedByCode() { return performedByCode; }
    public void setPerformedByCode(String performedByCode) { this.performedByCode = performedByCode; }
    public LocalDateTime getPerformedAt() { return performedAt; }
    public void setPerformedAt(LocalDateTime performedAt) { this.performedAt = performedAt; }
}
