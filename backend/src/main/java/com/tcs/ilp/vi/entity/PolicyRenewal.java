package com.tcs.ilp.vi.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "policy_renewals")
public class PolicyRenewal {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long policyId;
    private LocalDate oldExpiryDate;
    private LocalDate newExpiryDate;
    private Integer renewalYears;
    private Double premiumAmount;
    private Long renewedBy;
    private LocalDateTime renewedAt;

    public PolicyRenewal() {}

    public Long getId() { return id; }
    public Long getPolicyId() { return policyId; }
    public void setPolicyId(Long policyId) { this.policyId = policyId; }
    public LocalDate getOldExpiryDate() { return oldExpiryDate; }
    public void setOldExpiryDate(LocalDate oldExpiryDate) { this.oldExpiryDate = oldExpiryDate; }
    public LocalDate getNewExpiryDate() { return newExpiryDate; }
    public void setNewExpiryDate(LocalDate newExpiryDate) { this.newExpiryDate = newExpiryDate; }
    public Integer getRenewalYears() { return renewalYears; }
    public void setRenewalYears(Integer renewalYears) { this.renewalYears = renewalYears; }
    public Double getPremiumAmount() { return premiumAmount; }
    public void setPremiumAmount(Double premiumAmount) { this.premiumAmount = premiumAmount; }
    public Long getRenewedBy() { return renewedBy; }
    public void setRenewedBy(Long renewedBy) { this.renewedBy = renewedBy; }
    public LocalDateTime getRenewedAt() { return renewedAt; }
    public void setRenewedAt(LocalDateTime renewedAt) { this.renewedAt = renewedAt; }
}
