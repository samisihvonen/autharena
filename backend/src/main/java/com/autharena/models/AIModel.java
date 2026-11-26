package com.autharena.models;

import com.autharena.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.util.UUID;

@Entity
@Table(name = "ai_models", uniqueConstraints = @UniqueConstraint(columnNames = "model_id"))
public class AIModel extends BaseEntity {

    public enum Capability {
        TEXT_GENERATION, CODE_GENERATION, FUNCTION_CALLING, VISION, EMBEDDINGS, REASONING
    }

    @Column(name = "model_id", nullable = false, length = 200)
    private String modelId;

    @Column(name = "display_name", nullable = false, length = 200)
    private String displayName;

    @ManyToOne(optional = false)
    @JoinColumn(name = "provider_id", nullable = false)
    private AIProvider provider;

    @Column(name = "model_version", length = 100)
    private String modelVersion;

    @Column(name = "endpoint", length = 500)
    private String endpoint;

    @Column(name = "context_window")
    private Integer contextWindow;

    @Column(name = "capabilities", length = 1000)
    private String capabilities;

    @Column(name = "configuration", length = 2000)
    private String configuration;

    @Column(name = "availability_status", length = 50)
    private String availabilityStatus = "AVAILABLE";

    @Column(name = "cost_per_1k_input_tokens")
    private Double costPer1kInputTokens;

    @Column(name = "cost_per_1k_output_tokens")
    private Double costPer1kOutputTokens;

    @Column(name = "metadata", length = 2000)
    private String metadata;

    @Column(name = "registered_at", nullable = false, updatable = false)
    private java.time.Instant registeredAt;

    public String getModelId() {
        return modelId;
    }

    public void setModelId(String modelId) {
        this.modelId = modelId;
    }

    public String getDisplayName() {
        return displayName;
    }

    public void setDisplayName(String displayName) {
        this.displayName = displayName;
    }

    public AIProvider getProvider() {
        return provider;
    }

    public void setProvider(AIProvider provider) {
        this.provider = provider;
    }

    public String getModelVersion() {
        return modelVersion;
    }

    public void setModelVersion(String modelVersion) {
        this.modelVersion = modelVersion;
    }

    public String getEndpoint() {
        return endpoint;
    }

    public void setEndpoint(String endpoint) {
        this.endpoint = endpoint;
    }

    public Integer getContextWindow() {
        return contextWindow;
    }

    public void setContextWindow(Integer contextWindow) {
        this.contextWindow = contextWindow;
    }

    public String getCapabilities() {
        return capabilities;
    }

    public void setCapabilities(String capabilities) {
        this.capabilities = capabilities;
    }

    public String getConfiguration() {
        return configuration;
    }

    public void setConfiguration(String configuration) {
        this.configuration = configuration;
    }

    public String getAvailabilityStatus() {
        return availabilityStatus;
    }

    public void setAvailabilityStatus(String availabilityStatus) {
        this.availabilityStatus = availabilityStatus;
    }

    public Double getCostPer1kInputTokens() {
        return costPer1kInputTokens;
    }

    public void setCostPer1kInputTokens(Double costPer1kInputTokens) {
        this.costPer1kInputTokens = costPer1kInputTokens;
    }

    public Double getCostPer1kOutputTokens() {
        return costPer1kOutputTokens;
    }

    public void setCostPer1kOutputTokens(Double costPer1kOutputTokens) {
        this.costPer1kOutputTokens = costPer1kOutputTokens;
    }

    public String getMetadata() {
        return metadata;
    }

    public void setMetadata(String metadata) {
        this.metadata = metadata;
    }

    public java.time.Instant getRegisteredAt() {
        return registeredAt;
    }

    public void setRegisteredAt(java.time.Instant registeredAt) {
        this.registeredAt = registeredAt;
    }
}
