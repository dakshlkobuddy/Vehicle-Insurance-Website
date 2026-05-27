package com.tcs.ilp.vi.repository;
import com.tcs.ilp.vi.entity.AuditLog;
import org.springframework.data.jpa.repository.JpaRepository;
public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {}
