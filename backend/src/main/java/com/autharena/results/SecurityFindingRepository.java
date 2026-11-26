package com.autharena.results;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SecurityFindingRepository extends JpaRepository<SecurityFinding, UUID> {

    List<SecurityFinding> findByRunUuid(UUID runUuid);

    List<SecurityFinding> findByVerifiedTrue();

    List<SecurityFinding> findBySeverity(SecurityFinding.Severity severity);
}