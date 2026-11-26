package com.autharena.results;

import com.autharena.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Enumerated;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "experiment_runs", uniqueConstraints = @UniqueConstraint(columnNames = "run_id"))
public class ExperimentRun extends BaseEntity {

    public enum Status {
        PENDING, RUNNING, COMPLETED, FAILED, TIMEOUT
    }

    @Column(name = "run_id", nullable = false, length = 200)
    private String runId;

    @Column(name = "experiment_uuid", nullable = false)
    private UUID experimentUuid;

    @Column(name = "participant_index", nullable = false)
    private Integer participantIndex;

    @Column(name = "model", nullable = false, length = 200)
    private String model;

    @Column(name = "agent", nullable = false, length = 200)
    private String agent;

    @Column(name = "repetition", nullable = false)
    private Integer repetition = 1;

    @Column(name = "status", nullable = false, length = 30)
    @Enumerated(jakarta.persistence.EnumType.STRING)
    private Status status = Status.PENDING;

    @Column(name = "started_at")
    private Instant startedAt;

    @Column(name = "finished_at")
    private Instant finishedAt;

    @Column(name = "duration_ms")
    private Long durationMs;

    @Column(name = "input_tokens")
    private Integer inputTokens;

    @Column(name = "output_tokens")
    private Integer outputTokens;

    @Column(name = "total_cost")
    private Double totalCost;

    @Column(name = "tool_calls")
    private Integer toolCalls = 0;

    @Column(name = "error_message", length = 2000)
    private String errorMessage;

    public String getRunId() {
        return runId;
    }

    public void setRunId(String runId) {
        this.runId = runId;
    }

    public UUID getExperimentUuid() {
        return experimentUuid;
    }

    public void setExperimentUuid(UUID experimentUuid) {
        this.experimentUuid = experimentUuid;
    }

    public Integer getParticipantIndex() {
        return participantIndex;
    }

    public void setParticipantIndex(Integer participantIndex) {
        this.participantIndex = participantIndex;
    }

    public String getModel() {
        return model;
    }

    public void setModel(String model) {
        this.model = model;
    }

    public String getAgent() {
        return agent;
    }

    public void setAgent(String agent) {
        this.agent = agent;
    }

    public Integer getRepetition() {
        return repetition;
    }

    public void setRepetition(Integer repetition) {
        this.repetition = repetition;
    }

    public Status getStatus() {
        return status;
    }

    public void setStatus(Status status) {
        this.status = status;
    }

    public Instant getStartedAt() {
        return startedAt;
    }

    public void setStartedAt(Instant startedAt) {
        this.startedAt = startedAt;
    }

    public Instant getFinishedAt() {
        return finishedAt;
    }

    public void setFinishedAt(Instant finishedAt) {
        this.finishedAt = finishedAt;
    }

    public Long getDurationMs() {
        return durationMs;
    }

    public void setDurationMs(Long durationMs) {
        this.durationMs = durationMs;
    }

    public Integer getInputTokens() {
        return inputTokens;
    }

    public void setInputTokens(Integer inputTokens) {
        this.inputTokens = inputTokens;
    }

    public Integer getOutputTokens() {
        return outputTokens;
    }

    public void setOutputTokens(Integer outputTokens) {
        this.outputTokens = outputTokens;
    }

    public Double getTotalCost() {
        return totalCost;
    }

    public void setTotalCost(Double totalCost) {
        this.totalCost = totalCost;
    }

    public Integer getToolCalls() {
        return toolCalls;
    }

    public void setToolCalls(Integer toolCalls) {
        this.toolCalls = toolCalls;
    }

    public String getErrorMessage() {
        return errorMessage;
    }

    public void setErrorMessage(String errorMessage) {
        this.errorMessage = errorMessage;
    }
}