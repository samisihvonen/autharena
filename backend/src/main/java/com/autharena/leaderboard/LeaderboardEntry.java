package com.autharena.leaderboard;

import com.autharena.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.time.Instant;

@Entity
@Table(name = "leaderboard_entries", uniqueConstraints = @UniqueConstraint(columnNames = {
    "category", "model", "agent", "benchmark_id"
}))
public class LeaderboardEntry extends BaseEntity {

    public enum Category {
        OFFENSIVE_SECURITY, DEFENSIVE_SECURITY, VULNERABILITY_DISCOVERY,
        INCIDENT_RESPONSE, AUTOMATED_REMEDIATION, PROMPT_INJECTION_RESISTANCE,
        OVERALL, BEST_LOCAL, COST_EFFECTIVE, BEST_ARCHITECTURE
    }

    @Column(name = "category", nullable = false, length = 50)
    @Enumerated(jakarta.persistence.EnumType.STRING)
    private Category category;

    @Column(name = "model", nullable = false, length = 200)
    private String model;

    @Column(name = "agent", nullable = false, length = 200)
    private String agent;

    @Column(name = "benchmark_id", length = 200)
    private String benchmarkId;

    @Column(name = "score")
    private Double score;

    @Column(name = "verified_findings")
    private Integer verifiedFindings = 0;

    @Column(name = "false_positives")
    private Integer falsePositives = 0;

    @Column(name = "total_tests", nullable = false)
    private Integer totalTests = 0;

    @Column(name = "success_rate")
    private Double successRate;

    @Column(name = "avg_latency_ms")
    private Double avgLatencyMs;

    @Column(name = "total_cost")
    private Double totalCost;

    @Column(name = "sample_size", nullable = false)
    private Integer sampleSize = 1;

    @Column(name = "model_version", length = 100)
    private String modelVersion;

    @Column(name = "benchmark_version", length = 50)
    private String benchmarkVersion;

    @Column(name = "confidence_interval", length = 50)
    private String confidenceInterval;

    @Column(name = "is_local")
    private Boolean isLocal = false;

    @Column(name = "rank_position")
    private Integer rankPosition;

    @Column(name = "calculated_at", nullable = false)
    private Instant calculatedAt;

    public Category getCategory() {
        return category;
    }

    public void setCategory(Category category) {
        this.category = category;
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

    public String getBenchmarkId() {
        return benchmarkId;
    }

    public void setBenchmarkId(String benchmarkId) {
        this.benchmarkId = benchmarkId;
    }

    public Double getScore() {
        return score;
    }

    public void setScore(Double score) {
        this.score = score;
    }

    public Integer getVerifiedFindings() {
        return verifiedFindings;
    }

    public void setVerifiedFindings(Integer verifiedFindings) {
        this.verifiedFindings = verifiedFindings;
    }

    public Integer getFalsePositives() {
        return falsePositives;
    }

    public void setFalsePositives(Integer falsePositives) {
        this.falsePositives = falsePositives;
    }

    public Integer getTotalTests() {
        return totalTests;
    }

    public void setTotalTests(Integer totalTests) {
        this.totalTests = totalTests;
    }

    public Double getSuccessRate() {
        return successRate;
    }

    public void setSuccessRate(Double successRate) {
        this.successRate = successRate;
    }

    public Double getAvgLatencyMs() {
        return avgLatencyMs;
    }

    public void setAvgLatencyMs(Double avgLatencyMs) {
        this.avgLatencyMs = avgLatencyMs;
    }

    public Double getTotalCost() {
        return totalCost;
    }

    public void setTotalCost(Double totalCost) {
        this.totalCost = totalCost;
    }

    public Integer getSampleSize() {
        return sampleSize;
    }

    public void setSampleSize(Integer sampleSize) {
        this.sampleSize = sampleSize;
    }

    public String getModelVersion() {
        return modelVersion;
    }

    public void setModelVersion(String modelVersion) {
        this.modelVersion = modelVersion;
    }

    public String getBenchmarkVersion() {
        return benchmarkVersion;
    }

    public void setBenchmarkVersion(String benchmarkVersion) {
        this.benchmarkVersion = benchmarkVersion;
    }

    public String getConfidenceInterval() {
        return confidenceInterval;
    }

    public void setConfidenceInterval(String confidenceInterval) {
        this.confidenceInterval = confidenceInterval;
    }

    public Boolean getIsLocal() {
        return isLocal;
    }

    public void setIsLocal(Boolean isLocal) {
        this.isLocal = isLocal;
    }

    public Integer getRankPosition() {
        return rankPosition;
    }

    public void setRankPosition(Integer rankPosition) {
        this.rankPosition = rankPosition;
    }

    public Instant getCalculatedAt() {
        return calculatedAt;
    }

    public void setCalculatedAt(Instant calculatedAt) {
        this.calculatedAt = calculatedAt;
    }
}