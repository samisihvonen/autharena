package com.autharena.results;

import com.autharena.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.util.UUID;

@Entity
@Table(name = "execution_traces")
public class ExecutionTrace extends BaseEntity {

    @Column(name = "run_uuid", nullable = false)
    private UUID runUuid;

    @Column(name = "step_index", nullable = false)
    private Integer stepIndex;

    @Column(name = "event_type", nullable = false, length = 50)
    private String eventType;

    @Column(name = "content", length = 4000)
    private String content;

    @Column(name = "tool_name", length = 100)
    private String toolName;

    @Column(name = "tool_input", length = 2000)
    private String toolInput;

    @Column(name = "tool_output", length = 4000)
    private String toolOutput;

    @Column(name = "token_count")
    private Integer tokenCount;

    @Column(name = "timestamp_ms")
    private Long timestampMs;

    public UUID getRunUuid() {
        return runUuid;
    }

    public void setRunUuid(UUID runUuid) {
        this.runUuid = runUuid;
    }

    public Integer getStepIndex() {
        return stepIndex;
    }

    public void setStepIndex(Integer stepIndex) {
        this.stepIndex = stepIndex;
    }

    public String getEventType() {
        return eventType;
    }

    public void setEventType(String eventType) {
        this.eventType = eventType;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public String getToolName() {
        return toolName;
    }

    public void setToolName(String toolName) {
        this.toolName = toolName;
    }

    public String getToolInput() {
        return toolInput;
    }

    public void setToolInput(String toolInput) {
        this.toolInput = toolInput;
    }

    public String getToolOutput() {
        return toolOutput;
    }

    public void setToolOutput(String toolOutput) {
        this.toolOutput = toolOutput;
    }

    public Integer getTokenCount() {
        return tokenCount;
    }

    public void setTokenCount(Integer tokenCount) {
        this.tokenCount = tokenCount;
    }

    public Long getTimestampMs() {
        return timestampMs;
    }

    public void setTimestampMs(Long timestampMs) {
        this.timestampMs = timestampMs;
    }
}