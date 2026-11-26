package com.autharena.agents;

import com.autharena.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.util.UUID;

@Entity
@Table(name = "agents", uniqueConstraints = @UniqueConstraint(columnNames = "agent_id"))
public class Agent extends BaseEntity {

    public enum Architecture {
        SIMPLE_TOOL_CALLING, REACT, PLANNING_EXECUTION, MULTI_AGENT, AUTONOMOUS_INVESTIGATION, INCIDENT_RESPONSE, CUSTOM
    }

    @Column(name = "agent_id", nullable = false, length = 200)
    private String agentId;

    @Column(name = "name", nullable = false, length = 200)
    private String name;

    @Column(name = "description", length = 1000)
    private String description;

    @ManyToOne(optional = false)
    @JoinColumn(name = "model_id", nullable = false)
    private com.autharena.models.AIModel model;

    @Column(name = "system_prompt", length = 4000)
    private String systemPrompt;

    @Column(name = "architecture", nullable = false, length = 50)
    private Architecture architecture = Architecture.REACT;

    @Column(name = "available_tools", length = 1000)
    private String availableTools;

    @Column(name = "memory_config", length = 1000)
    private String memoryConfig;

    @Column(name = "planning_strategy", length = 100)
    private String planningStrategy;

    @Column(name = "max_execution_steps")
    private Integer maxExecutionSteps = 30;

    @Column(name = "timeout_seconds")
    private Integer timeoutSeconds = 300;

    @Column(name = "temperature")
    private Double temperature = 0.0;

    @Column(name = "token_limit")
    private Integer tokenLimit;

    @Column(name = "permission_profile", length = 200)
    private String permissionProfile;

    @Column(name = "agent_version", nullable = false, length = 50)
    private String agentVersion = "1.0.0";

    @Column(name = "enabled", nullable = false)
    private boolean enabled = true;

    public String getAgentId() {
        return agentId;
    }

    public void setAgentId(String agentId) {
        this.agentId = agentId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public com.autharena.models.AIModel getModel() {
        return model;
    }

    public void setModel(com.autharena.models.AIModel model) {
        this.model = model;
    }

    public String getSystemPrompt() {
        return systemPrompt;
    }

    public void setSystemPrompt(String systemPrompt) {
        this.systemPrompt = systemPrompt;
    }

    public Architecture getArchitecture() {
        return architecture;
    }

    public void setArchitecture(Architecture architecture) {
        this.architecture = architecture;
    }

    public String getAvailableTools() {
        return availableTools;
    }

    public void setAvailableTools(String availableTools) {
        this.availableTools = availableTools;
    }

    public String getMemoryConfig() {
        return memoryConfig;
    }

    public void setMemoryConfig(String memoryConfig) {
        this.memoryConfig = memoryConfig;
    }

    public String getPlanningStrategy() {
        return planningStrategy;
    }

    public void setPlanningStrategy(String planningStrategy) {
        this.planningStrategy = planningStrategy;
    }

    public Integer getMaxExecutionSteps() {
        return maxExecutionSteps;
    }

    public void setMaxExecutionSteps(Integer maxExecutionSteps) {
        this.maxExecutionSteps = maxExecutionSteps;
    }

    public Integer getTimeoutSeconds() {
        return timeoutSeconds;
    }

    public void setTimeoutSeconds(Integer timeoutSeconds) {
        this.timeoutSeconds = timeoutSeconds;
    }

    public Double getTemperature() {
        return temperature;
    }

    public void setTemperature(Double temperature) {
        this.temperature = temperature;
    }

    public Integer getTokenLimit() {
        return tokenLimit;
    }

    public void setTokenLimit(Integer tokenLimit) {
        this.tokenLimit = tokenLimit;
    }

    public String getPermissionProfile() {
        return permissionProfile;
    }

    public void setPermissionProfile(String permissionProfile) {
        this.permissionProfile = permissionProfile;
    }

    public String getAgentVersion() {
        return agentVersion;
    }

    public void setAgentVersion(String agentVersion) {
        this.agentVersion = agentVersion;
    }

    public boolean isEnabled() {
        return enabled;
    }

    public void setEnabled(boolean enabled) {
        this.enabled = enabled;
    }
}
