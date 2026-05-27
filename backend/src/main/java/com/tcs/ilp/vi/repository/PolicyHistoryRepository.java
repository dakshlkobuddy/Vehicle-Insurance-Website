package com.tcs.ilp.vi.repository;
import com.tcs.ilp.vi.entity.PolicyHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface PolicyHistoryRepository extends JpaRepository<PolicyHistory, Long> {
    List<PolicyHistory> findByPolicyIdOrderByPerformedAtDesc(Long policyId);
}
