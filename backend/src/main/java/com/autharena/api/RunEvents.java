package com.autharena.api;

import java.util.Map;
import java.util.UUID;

public class RunEvents {

    public enum Type {
        RUN_CREATED,
        AGENT_STARTED,
        TOOL_CALL_STARTED,
        TOOL_CALL_FINISHED,
        FINDING_REPORTED,
        VERIFICATION_FINISHED,
        RUN_FINISHED
    }

    public record RunEvent(
            Type type,
            UUID runId,
            UUID experimentId,
            String runDisplayId,
            String model,
            String agent,
            int participantIndex,
            int repetition,
            Map<String, Object> payload,
            long timestamp
    ) {}

    public record RunCreatedPayload(
            String benchmark,
            int timeoutSeconds,
            boolean sandboxRequired
    ) {}

    public record AgentStartedPayload(
            String systemPrompt,
            String architecture
    ) {}

    public record ToolCallStartedPayload(
            String toolName,
            String toolInput
    ) {}

    public record ToolCallFinishedPayload(
            String toolName,
            String toolOutput,
            long durationMs,
            int tokenCount
    ) {}

    public record FindingReportedPayload(
            String findingId,
            String title,
            String severity,
            String category
    ) {}

    public record VerificationFinishedPayload(
            String claimedResult,
            String verifiedResult,
            double scoreAwarded,
            double maxScore,
            String verificationStatus
    ) {}

    public record RunFinishedPayload(
            String status,
            long durationMs,
            int inputTokens,
            int outputTokens,
            double totalCost,
            int toolCalls,
            String errorMessage
    ) {}
}