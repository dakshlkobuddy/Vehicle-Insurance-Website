package com.tcs.ilp.vi.repository;
import com.tcs.ilp.vi.entity.VehiclePolicy;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface VehiclePolicyRepository extends JpaRepository<VehiclePolicy, Long> {
    List<VehiclePolicy> findByUnderwriterId(Long underwriterId);
}
