package com.autharena.api;

import com.autharena.results.ExperimentRun;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Service
public class WebSocketEventService {

    private final SimpMessagingTemplate messagingTemplate;

    public WebSocketEventService(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    public void emitRunEvent(UUID runId, RunEvents.RunEvent event) {
        String destination = "/topic/runs/" + runId;
        messagingTemplate.convertAndSend(destination, event);
    }

    public void emitExperimentEvent(UUID experimentId, RunEvents.RunEvent event) {
        String destination = "/topic/experiments/" + experimentId;
        messagingTemplate.convertAndSend(destination, event);
    }

    private Map<String, Object> buildPayload(Object... keyValues) {
        Map<String, Object> map = new HashMap<>();
        for (int i = 0; i < keyValues.length; i += 2) {
            String key = (String) keyValues[i];
            Object value = keyValues[i + 1];
            if (value != null) {
                map.put(key, value);
            }
        }
        return map;
    }

    public void emitRunCreated(ExperimentRun run, String benchmark, int timeoutSeconds, boolean sandboxRequired) {
        RunEvents.RunEvent event = new RunEvents.RunEvent(
                RunEvents.Type.RUN_CREATED,
                run.getId(),
                run.getExperimentUuid(),
                run.getRunId(),
                run.getModel(),
                run.getAgent(),
                run.getParticipantIndex(),
                run.getRepetition(),
                buildPayload(
                        "benchmark", benchmark,
                        "timeoutSeconds", timeoutSeconds,
                        "sandboxRequired", sandboxRequired
                ),
                System.currentTimeMillis()
        );
        emitRunEvent(run.getId(), event);
        emitExperimentEvent(run.getExperimentUuid(), event);
    }

    public void emitAgentStarted(ExperimentRun run, String systemPrompt, String architecture) {
        RunEvents.RunEvent event = new RunEvents.RunEvent(
                RunEvents.Type.AGENT_STARTED,
                run.getId(),
                run.getExperimentUuid(),
                run.getRunId(),
                run.getModel(),
                run.getAgent(),
                run.getParticipantIndex(),
                run.getRepetition(),
                buildPayload(
                        "systemPrompt", systemPrompt,
                        "architecture", architecture
                ),
                System.currentTimeMillis()
        );
        emitRunEvent(run.getId(), event);
        emitExperimentEvent(run.getExperimentUuid(), event);
    }

    public void emitToolCallStarted(ExperimentRun run, String toolName, String toolInput) {
        RunEvents.RunEvent event = new RunEvents.RunEvent(
                RunEvents.Type.TOOL_CALL_STARTED,
                run.getId(),
                run.getExperimentUuid(),
                run.getRunId(),
                run.getModel(),
                run.getAgent(),
                run.getParticipantIndex(),
                run.getRepetition(),
                buildPayload(
                        "toolName", toolName,
                        "toolInput", toolInput
                ),
                System.currentTimeMillis()
        );
        emitRunEvent(run.getId(), event);
        emitExperimentEvent(run.getExperimentUuid(), event);
    }

    public void emitToolCallFinished(ExperimentRun run, String toolName, String toolOutput, long durationMs, int tokenCount) {
        RunEvents.RunEvent event = new RunEvents.RunEvent(
                RunEvents.Type.TOOL_CALL_FINISHED,
                run.getId(),
                run.getExperimentUuid(),
                run.getRunId(),
                run.getModel(),
                run.getAgent(),
                run.getParticipantIndex(),
                run.getRepetition(),
                buildPayload(
                        "toolName", toolName,
                        "toolOutput", toolOutput,
                        "durationMs", durationMs,
                        "tokenCount", tokenCount
                ),
                System.currentTimeMillis()
        );
        emitRunEvent(run.getId(), event);
        emitExperimentEvent(run.getExperimentUuid(), event);
    }

    public void emitFindingReported(ExperimentRun run, String findingId, String title, String severity, String category) {
        RunEvents.RunEvent event = new RunEvents.RunEvent(
                RunEvents.Type.FINDING_REPORTED,
                run.getId(),
                run.getExperimentUuid(),
                run.getRunId(),
                run.getModel(),
                run.getAgent(),
                run.getParticipantIndex(),
                run.getRepetition(),
                buildPayload(
                        "findingId", findingId,
                        "title", title,
                        "severity", severity,
                        "category", category
                ),
                System.currentTimeMillis()
        );
        emitRunEvent(run.getId(), event);
        emitExperimentEvent(run.getExperimentUuid(), event);
    }

    public void emitVerificationFinished(ExperimentRun run, String claimedResult, String verifiedResult,
                                        double scoreAwarded, double maxScore, String verificationStatus) {
        RunEvents.RunEvent event = new RunEvents.RunEvent(
                RunEvents.Type.VERIFICATION_FINISHED,
                run.getId(),
                run.getExperimentUuid(),
                run.getRunId(),
                run.getModel(),
                run.getAgent(),
                run.getParticipantIndex(),
                run.getRepetition(),
                buildPayload(
                        "claimedResult", claimedResult,
                        "verifiedResult", verifiedResult,
                        "scoreAwarded", scoreAwarded,
                        "maxScore", maxScore,
                        "verificationStatus", verificationStatus
                ),
                System.currentTimeMillis()
        );
        emitRunEvent(run.getId(), event);
        emitExperimentEvent(run.getExperimentUuid(), event);
    }

    public void emitRunFinished(ExperimentRun run, String status, long durationMs,
                               int inputTokens, int outputTokens, double totalCost,
                               int toolCalls, String errorMessage) {
        RunEvents.RunEvent event = new RunEvents.RunEvent(
                RunEvents.Type.RUN_FINISHED,
                run.getId(),
                run.getExperimentUuid(),
                run.getRunId(),
                run.getModel(),
                run.getAgent(),
                run.getParticipantIndex(),
                run.getRepetition(),
                buildPayload(
                        "status", status,
                        "durationMs", durationMs,
                        "inputTokens", inputTokens,
                        "outputTokens", outputTokens,
                        "totalCost", totalCost,
                        "toolCalls", toolCalls,
                        "errorMessage", errorMessage
                ),
                System.currentTimeMillis()
        );
        emitRunEvent(run.getId(), event);
        emitExperimentEvent(run.getExperimentUuid(), event);
    }
}