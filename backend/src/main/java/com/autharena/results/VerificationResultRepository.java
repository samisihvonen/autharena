package com.autharena.results;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VerificationResultRepository extends JpaRepository<VerificationResult, UUID> {

    List<VerificationResult> findByRunUuid(UUID runUuid);

    List<VerificationResult> findByVerificationStatus(VerificationResult.VerificationStatus status);
}