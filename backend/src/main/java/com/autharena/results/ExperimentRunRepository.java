package com.autharena.results;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ExperimentRunRepository extends JpaRepository<ExperimentRun, UUID> {

    List<ExperimentRun> findByExperimentUuidOrderByCreatedAtDesc(UUID experimentUuid);

    List<ExperimentRun> findByRunId(String runId);

    List<ExperimentRun> findByExperimentUuidAndStatus(UUID experimentUuid, ExperimentRun.Status status);
}