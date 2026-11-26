package com.autharena.results;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ExecutionTraceRepository extends JpaRepository<ExecutionTrace, UUID> {

    List<ExecutionTrace> findByRunUuidOrderByStepIndexAsc(UUID runUuid);
}