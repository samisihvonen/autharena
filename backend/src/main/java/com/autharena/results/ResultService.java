package com.autharena.results;

import com.autharena.api.WebSocketEventService;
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
    private final WebSocketEventService wsEventService;

    @Autowired
    public ResultService(ExperimentRunRepository runRepository,
                         ExecutionTraceRepository traceRepository,
                         VerificationResultRepository verificationRepository,
                         SecurityFindingRepository findingRepository,
                         WebSocketEventService wsEventService) {
        this.runRepository = runRepository;
        this.traceRepository = traceRepository;
        this.verificationRepository = verificationRepository;
        this.findingRepository = findingRepository;
        this.wsEventService = wsEventService;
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
        ExperimentRun saved = runRepository.save(run);
        // Emit RUN_CREATED event (basic info, will be updated by caller)
        wsEventService.emitRunCreated(saved, "unknown", 300, true);
        return saved;
    }

    @Transactional
    public ExperimentRun updateRunStatus(UUID id, ExperimentRun.Status status) {
        ExperimentRun run = getRun(id);
        ExperimentRun.Status previousStatus = run.getStatus();
        run.setStatus(status);
        if (status == ExperimentRun.Status.RUNNING) {
            run.setStartedAt(Instant.now());
            // Emit AGENT_STARTED when transitioning to RUNNING
            wsEventService.emitAgentStarted(run, "You are a security researcher testing for vulnerabilities.", "reactive-agent-v1");
        } else if (status == ExperimentRun.Status.COMPLETED || status == ExperimentRun.Status.FAILED
                || status == ExperimentRun.Status.TIMEOUT) {
            run.setFinishedAt(Instant.now());
            if (run.getStartedAt() != null) {
                run.setDurationMs(java.time.Duration.between(run.getStartedAt(), run.getFinishedAt()).toMillis());
            }
            // Emit RUN_FINISHED when run completes
            wsEventService.emitRunFinished(run, status.name(), run.getDurationMs() != null ? run.getDurationMs() : 0,
                run.getInputTokens() != null ? run.getInputTokens() : 0, run.getOutputTokens() != null ? run.getOutputTokens() : 0,
                run.getTotalCost() != null ? run.getTotalCost() : 0.0, run.getToolCalls() != null ? run.getToolCalls() : 0,
                run.getErrorMessage());
        }
        return runRepository.save(run);
    }

    public List<ExecutionTrace> listTraces(UUID runUuid) {
        return traceRepository.findByRunUuidOrderByStepIndexAsc(runUuid);
    }

    @Transactional
    public ExecutionTrace addTrace(ExecutionTrace trace) {
        ExecutionTrace saved = traceRepository.save(trace);
        // Emit trace event based on event type
        ExperimentRun run = runRepository.findById(trace.getRunUuid()).orElse(null);
        if (run != null) {
            if ("tool_use".equals(trace.getEventType()) || "tool_call".equals(trace.getEventType())) {
                wsEventService.emitToolCallStarted(run, trace.getToolName() != null ? trace.getToolName() : "unknown", trace.getToolInput() != null ? trace.getToolInput() : "");
            } else if ("tool_result".equals(trace.getEventType()) || "tool_complete".equals(trace.getEventType())) {
                wsEventService.emitToolCallFinished(run, trace.getToolName() != null ? trace.getToolName() : "unknown", trace.getToolOutput() != null ? trace.getToolOutput() : "", trace.getTokenCount() != null ? trace.getTokenCount() : 0, trace.getTokenCount() != null ? trace.getTokenCount() : 0);
            }
        }
        return saved;
    }

    public List<VerificationResult> listVerifications(UUID runUuid) {
        return verificationRepository.findByRunUuid(runUuid);
    }

    @Transactional
    public VerificationResult createVerification(VerificationResult verification) {
        VerificationResult saved = verificationRepository.save(verification);
        ExperimentRun run = runRepository.findById(verification.getRunUuid()).orElse(null);
        if (run != null) {
            wsEventService.emitVerificationFinished(run, verification.getClaimedResult() != null ? verification.getClaimedResult() : "", verification.getVerifiedResult() != null ? verification.getVerifiedResult() : "", verification.getScoreAwarded() != null ? verification.getScoreAwarded() : 0.0, verification.getMaxScore() != null ? verification.getMaxScore() : 100.0, verification.getVerificationStatus() != null ? verification.getVerificationStatus().name() : "UNKNOWN");
        }
        return saved;
    }

    public List<SecurityFinding> listFindings(UUID runUuid) {
        return findingRepository.findByRunUuid(runUuid);
    }

    public List<SecurityFinding> listVerifiedFindings() {
        return findingRepository.findByVerifiedTrue();
    }

    @Transactional
    public SecurityFinding createFinding(SecurityFinding finding) {
        SecurityFinding saved = findingRepository.save(finding);
        ExperimentRun run = runRepository.findById(finding.getRunUuid()).orElse(null);
        if (run != null) {
            wsEventService.emitFindingReported(run, finding.getFindingId(), finding.getTitle(), finding.getSeverity().name(), finding.getCategory() != null ? finding.getCategory() : "UNKNOWN");
        }
        return saved;
    }
}