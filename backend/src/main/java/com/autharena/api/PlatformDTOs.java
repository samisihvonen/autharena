package com.autharena.api;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

record ProviderDTO(
    UUID id,
    String name,
    String providerType,
    String baseUrl,
    boolean enabled,
    Instant createdAt
) {}

record ModelDTO(
    UUID id,
    String modelId,
    String displayName,
    UUID providerId,
    String providerName,
    String modelVersion,
    String endpoint,
    Integer contextWindow,
    String capabilities,
    String configuration,
    String availabilityStatus,
    Double costPer1kInputTokens,
    Double costPer1kOutputTokens,
    String metadata,
    Instant registeredAt
) {}

record CreateProviderRequest(String name, String providerType, String baseUrl, boolean enabled) {}
record UpdateProviderRequest(String name, String providerType, String baseUrl, boolean enabled) {}

record CreateModelRequest(
    String modelId, String displayName, UUID providerId, String modelVersion, String endpoint,
    Integer contextWindow, String capabilities, String configuration, String availabilityStatus,
    Double costPer1kInputTokens, Double costPer1kOutputTokens, String metadata
) {}
record UpdateModelRequest(
    String modelId, String displayName, UUID providerId, String modelVersion, String endpoint,
    Integer contextWindow, String capabilities, String configuration, String availabilityStatus,
    Double costPer1kInputTokens, Double costPer1kOutputTokens, String metadata
) {}

record AgentDTO(
    UUID id,
    String agentId,
    String name,
    String description,
    UUID modelId,
    String modelDisplayName,
    String systemPrompt,
    String architecture,
    String availableTools,
    String memoryConfig,
    String planningStrategy,
    Integer maxExecutionSteps,
    Integer timeoutSeconds,
    Double temperature,
    Integer tokenLimit,
    String permissionProfile,
    String agentVersion,
    boolean enabled,
    Instant createdAt
) {}
record CreateAgentRequest(
    String agentId, String name, String description, UUID modelId, String systemPrompt, String architecture,
    String availableTools, String memoryConfig, String planningStrategy, Integer maxExecutionSteps,
    Integer timeoutSeconds, Double temperature, Integer tokenLimit, String permissionProfile,
    String agentVersion, boolean enabled
) {}
record UpdateAgentRequest(
    String agentId, String name, String description, UUID modelId, String systemPrompt, String architecture,
    String availableTools, String memoryConfig, String planningStrategy, Integer maxExecutionSteps,
    Integer timeoutSeconds, Double temperature, Integer tokenLimit, String permissionProfile,
    String agentVersion, boolean enabled
) {}

record BenchmarkDTO(
    UUID id,
    String benchmarkId,
    String name,
    String description,
    String category,
    String difficulty,
    String version,
    Integer testCases,
    String inputData,
    String expectedOutcomes,
    String evaluationRules,
    String scoringRules,
    String executionRequirements,
    String securityConstraints,
    Instant createdAt
) {}
record CreateBenchmarkRequest(
    String benchmarkId, String name, String description, String category, String difficulty,
    String version, Integer testCases, String inputData, String expectedOutcomes,
    String evaluationRules, String scoringRules, String executionRequirements, String securityConstraints
) {}
record UpdateBenchmarkRequest(
    String benchmarkId, String name, String description, String category, String difficulty,
    String version, Integer testCases, String inputData, String expectedOutcomes,
    String evaluationRules, String scoringRules, String executionRequirements, String securityConstraints
) {}

record ExperimentParticipantDTO(String model, String agent) {}
record ExperimentDTO(
    UUID id,
    String experimentId,
    String name,
    String benchmark,
    Integer repetitions,
    Integer randomSeed,
    Integer timeoutSeconds,
    Boolean sandboxRequired,
    Boolean externalNetwork,
    String status,
    Instant startedAt,
    Instant finishedAt,
    Instant createdAt,
    List<ExperimentParticipantDTO> participants
) {}
record CreateExperimentRequest(
    String experimentId, String name, String benchmark, Integer repetitions, Integer randomSeed,
    Integer timeoutSeconds, Boolean sandboxRequired, Boolean externalNetwork,
    List<ExperimentParticipantDTO> participants
) {}
record UpdateExperimentRequest(
    String name, String benchmark, Integer repetitions, Integer randomSeed, Integer timeoutSeconds,
    Boolean sandboxRequired, Boolean externalNetwork, String status
) {}
