package com.tcs.ilp.vi.repository;
import com.tcs.ilp.vi.entity.PolicyRenewal;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface PolicyRenewalRepository extends JpaRepository<PolicyRenewal, Long> {
    List<PolicyRenewal> findByPolicyId(Long policyId);
}
