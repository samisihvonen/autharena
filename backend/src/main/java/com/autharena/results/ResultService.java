package com.autharena.results;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class ResultService {

    private final ExperimentRunRepository runRepository;
    private final ExecutionTraceRepository traceRepository;
    private final VerificationResultRepository verificationRepository;
    private final SecurityFindingRepository findingRepository;

    @Autowired
    public ResultService(ExperimentRunRepository runRepository,
                         ExecutionTraceRepository traceRepository,
                         VerificationResultRepository verificationRepository,
                         SecurityFindingRepository findingRepository) {
        this.runRepository = runRepository;
        this.traceRepository = traceRepository;
        this.verificationRepository = verificationRepository;
        this.findingRepository = findingRepository;
    }

    public List<ExperimentRun> listRunsByExperiment(UUID experimentUuid) {
        return runRepository.findByExperimentUuidOrderByCreatedAtDesc(experimentUuid);
    }

    public ExperimentRun getRun(UUID id) {
        return runRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Run not found: " + id));
    }

    @Transactional
    public ExperimentRun createRun(ExperimentRun run) {
        if (run.getStatus() == null) {
            run.setStatus(ExperimentRun.Status.PENDING);
        }
        return runRepository.save(run);
    }

    @Transactional
    public ExperimentRun updateRunStatus(UUID id, ExperimentRun.Status status) {
        ExperimentRun run = getRun(id);
        run.setStatus(status);
        if (status == ExperimentRun.Status.RUNNING) {
            run.setStartedAt(Instant.now());
        } else if (status == ExperimentRun.Status.COMPLETED || status == ExperimentRun.Status.FAILED
                || status == ExperimentRun.Status.TIMEOUT) {
            run.setFinishedAt(Instant.now());
            if (run.getStartedAt() != null) {
                run.setDurationMs(java.time.Duration.between(run.getStartedAt(), run.getFinishedAt()).toMillis());
            }
        }
        return runRepository.save(run);
    }

    public List<ExecutionTrace> listTraces(UUID runUuid) {
        return traceRepository.findByRunUuidOrderByStepIndexAsc(runUuid);
    }

    @Transactional
    public ExecutionTrace addTrace(ExecutionTrace trace) {
        return traceRepository.save(trace);
    }

    public List<VerificationResult> listVerifications(UUID runUuid) {
        return verificationRepository.findByRunUuid(runUuid);
    }

    @Transactional
    public VerificationResult createVerification(VerificationResult verification) {
        return verificationRepository.save(verification);
    }

    public List<SecurityFinding> listFindings(UUID runUuid) {
        return findingRepository.findByRunUuid(runUuid);
    }

    public List<SecurityFinding> listVerifiedFindings() {
        return findingRepository.findByVerifiedTrue();
    }

    @Transactional
    public SecurityFinding createFinding(SecurityFinding finding) {
        return findingRepository.save(finding);
    }
}