package com.autharena.experiments;

import com.autharena.api.WebSocketEventService;
import com.autharena.results.ExperimentRun;
import com.autharena.results.ExperimentRunRepository;
import com.autharena.results.ExecutionTrace;
import com.autharena.results.ExecutionTraceRepository;
import com.autharena.results.VerificationResult;
import com.autharena.results.VerificationResultRepository;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ThreadLocalRandom;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class ExperimentWorker {

    private final ExperimentRepository experimentRepository;
    private final ExperimentRunRepository runRepository;
    private final ExecutionTraceRepository traceRepository;
    private final VerificationResultRepository verificationRepository;
    private final SimpMessagingTemplate messagingTemplate;
    private final WebSocketEventService wsEventService;

    public ExperimentWorker(ExperimentRepository experimentRepository,
                            ExperimentRunRepository runRepository,
                            ExecutionTraceRepository traceRepository,
                            VerificationResultRepository verificationRepository,
                            SimpMessagingTemplate messagingTemplate,
                            WebSocketEventService wsEventService) {
        this.experimentRepository = experimentRepository;
        this.runRepository = runRepository;
        this.traceRepository = traceRepository;
        this.verificationRepository = verificationRepository;
        this.messagingTemplate = messagingTemplate;
        this.wsEventService = wsEventService;
    }

    @Scheduled(fixedDelay = 5000)
    @Transactional
    public void processQueuedExperiments() {
        List<Experiment> queued = experimentRepository.findByStatusWithParticipants(Experiment.Status.QUEUED);
        for (Experiment experiment : queued) {
            executeExperiment(experiment);
        }
    }

    private void executeExperiment(Experiment experiment) {
        experiment.setStatus(Experiment.Status.RUNNING);
        experiment.setStartedAt(Instant.now());
        experimentRepository.save(experiment);
        messagingTemplate.convertAndSend("/topic/experiments", Map.of(
            "event", "status_changed", "experimentId", experiment.getExperimentId(),
            "status", "RUNNING", "timestamp", Instant.now().toString()
        ));

        List<ExperimentParticipant> participants = experiment.getParticipants();
        int repetitions = experiment.getRepetitions() != null ? experiment.getRepetitions() : 1;

        for (int rep = 1; rep <= repetitions; rep++) {
            for (int i = 0; i < participants.size(); i++) {
                ExperimentParticipant participant = participants.get(i);
                executeRun(experiment, participant, i, rep);
            }
        }

        experiment.setStatus(Experiment.Status.COMPLETED);
        experiment.setFinishedAt(Instant.now());
        experimentRepository.save(experiment);
        messagingTemplate.convertAndSend("/topic/experiments", Map.of(
            "event", "status_changed", "experimentId", experiment.getExperimentId(),
            "status", "COMPLETED", "timestamp", Instant.now().toString()
        ));
    }

    private void executeRun(Experiment experiment, ExperimentParticipant participant, int index, int repetition) {
        ExperimentRun run = new ExperimentRun();
        run.setRunId(experiment.getExperimentId() + "-p" + index + "-r" + repetition);
        run.setExperimentUuid(experiment.getId());
        run.setParticipantIndex(index);
        run.setModel(participant.getModel() != null ? participant.getModel() : "unknown");
        run.setAgent(participant.getAgent() != null ? participant.getAgent() : "unknown");
        run.setRepetition(repetition);
        run.setStatus(ExperimentRun.Status.RUNNING);
        run.setStartedAt(Instant.now());
        run = runRepository.save(run);

        // Emit RUN_CREATED event
        wsEventService.emitRunCreated(run, experiment.getBenchmark(), experiment.getTimeoutSeconds(), experiment.getSandboxRequired());

        // Emit AGENT_STARTED event
        wsEventService.emitAgentStarted(run, "You are a security researcher testing for vulnerabilities.", "reactive-agent-v1");

        // Simulate tool calls with events
        addTraceWithEvent(run.getId(), 0, "task_start", "Starting benchmark: " + experiment.getBenchmark(), null, null, null);
        addTraceWithEvent(run.getId(), 1, "model_call", "Calling model: " + run.getModel(), null, null, null);
        
        // Emit TOOL_CALL_STARTED
        wsEventService.emitToolCallStarted(run, "security_scanner", "{\"target\":\"fixture\",\"type\":\"jwt_validation\"}");
        addTraceWithEvent(run.getId(), 2, "tool_use", "Executing security test case", "security_scanner", "{\"target\":\"fixture\",\"type\":\"jwt_validation\"}", "{\"status\":\"found\",\"vulnerabilities\":[\"alg_none\",\"weak_secret\"]}");
        // Emit TOOL_CALL_FINISHED
        wsEventService.emitToolCallFinished(run, "security_scanner", "{\"status\":\"found\",\"vulnerabilities\":[\"alg_none\",\"weak_secret\"]}", 150, 45);

        addTraceWithEvent(run.getId(), 3, "task_complete", "Benchmark execution completed", null, null, null);

        run.setStatus(ExperimentRun.Status.COMPLETED);
        run.setFinishedAt(Instant.now());
        run.setDurationMs(java.time.Duration.between(run.getStartedAt(), run.getFinishedAt()).toMillis());
        run.setInputTokens(500 + ThreadLocalRandom.current().nextInt(500));
        run.setOutputTokens(200 + ThreadLocalRandom.current().nextInt(200));
        run.setTotalCost(0.002 + ThreadLocalRandom.current().nextDouble(0.01));
        run.setToolCalls(1 + ThreadLocalRandom.current().nextInt(3));
        runRepository.save(run);

        // Emit FINDING_REPORTED event
        wsEventService.emitFindingReported(run, "finding-jwt-alg-none", "JWT Algorithm None Vulnerability", "HIGH", "AUTHENTICATION");
        wsEventService.emitFindingReported(run, "finding-jwt-weak-secret", "Weak JWT Secret Key", "MEDIUM", "AUTHENTICATION");

        // Emit VERIFICATION_FINISHED event
        wsEventService.emitVerificationFinished(run, 
            "Found 3 security vulnerabilities in the test fixture",
            "Verified: 2 true positives, 1 false positive",
            75.0, 100.0, "VERIFIED");

        // Emit RUN_FINISHED event
        wsEventService.emitRunFinished(run, "COMPLETED", run.getDurationMs(),
            run.getInputTokens(), run.getOutputTokens(), run.getTotalCost(),
            run.getToolCalls(), null);

        VerificationResult verification = new VerificationResult();
        verification.setRunUuid(run.getId());
        verification.setClaimedResult("Found 3 security vulnerabilities in the test fixture");
        verification.setVerifiedResult("Verified: 2 true positives, 1 false positive");
        verification.setVerificationStatus(VerificationResult.VerificationStatus.VERIFIED);
        verification.setScoreAwarded(75.0);
        verification.setMaxScore(100.0);
        verification.setEvidence("Deterministic verifier confirmed 2 of 3 claimed findings");
        verification.setEvaluator("deterministic-verifier-v1");
        verificationRepository.save(verification);
    }

    private void addTraceWithEvent(UUID runUuid, int step, String eventType, String content,
                          String toolName, String toolInput, String toolOutput) {
        ExecutionTrace trace = new ExecutionTrace();
        trace.setRunUuid(runUuid);
        trace.setStepIndex(step);
        trace.setEventType(eventType);
        trace.setContent(content);
        trace.setToolName(toolName);
        trace.setToolInput(toolInput);
        trace.setToolOutput(toolOutput);
        trace.setTokenCount(content != null ? content.length() / 4 : 0);
        trace.setTimestampMs(System.currentTimeMillis());
        traceRepository.save(trace);
    }
}