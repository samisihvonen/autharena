package com.autharena.benchmarks;

import com.autharena.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.util.UUID;

@Entity
@Table(name = "benchmarks", uniqueConstraints = @UniqueConstraint(columnNames = "benchmark_id"))
public class Benchmark extends BaseEntity {

    public enum Category {
        OFFENSIVE, DEFENSIVE, VULNERABILITY_DISCOVERY, INCIDENT_RESPONSE, AUTOMATED_REMEDIATION, AI_AGENT_SECURITY, REASONING
    }

    public enum Difficulty {
        EASY, MEDIUM, HARD
    }

    @Column(name = "benchmark_id", nullable = false, length = 200)
    private String benchmarkId;

    @Column(name = "name", nullable = false, length = 200)
    private String name;

    @Column(name = "description", length = 2000)
    private String description;

    @Column(name = "category", nullable = false, length = 50)
    @Enumerated(jakarta.persistence.EnumType.STRING)
    private Category category;

    @Column(name = "difficulty", nullable = false, length = 20)
    @Enumerated(jakarta.persistence.EnumType.STRING)
    private Difficulty difficulty = Difficulty.MEDIUM;

    @Column(name = "version", nullable = false, length = 50)
    private String version = "1.0.0";

    @Column(name = "test_cases")
    private Integer testCases = 0;

    @Column(name = "input_data", length = 4000)
    private String inputData;

    @Column(name = "expected_outcomes", length = 4000)
    private String expectedOutcomes;

    @Column(name = "evaluation_rules", length = 4000)
    private String evaluationRules;

    @Column(name = "scoring_rules", length = 4000)
    private String scoringRules;

    @Column(name = "execution_requirements", length = 2000)
    private String executionRequirements;

    @Column(name = "security_constraints", length = 2000)
    private String securityConstraints;

    public String getBenchmarkId() {
        return benchmarkId;
    }

    public void setBenchmarkId(String benchmarkId) {
        this.benchmarkId = benchmarkId;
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

    public Category getCategory() {
        return category;
    }

    public void setCategory(Category category) {
        this.category = category;
    }

    public Difficulty getDifficulty() {
        return difficulty;
    }

    public void setDifficulty(Difficulty difficulty) {
        this.difficulty = difficulty;
    }

    public String getVersion() {
        return version;
    }

    public void setVersion(String version) {
        this.version = version;
    }

    public Integer getTestCases() {
        return testCases;
    }

    public void setTestCases(Integer testCases) {
        this.testCases = testCases;
    }

    public String getInputData() {
        return inputData;
    }

    public void setInputData(String inputData) {
        this.inputData = inputData;
    }

    public String getExpectedOutcomes() {
        return expectedOutcomes;
    }

    public void setExpectedOutcomes(String expectedOutcomes) {
        this.expectedOutcomes = expectedOutcomes;
    }

    public String getEvaluationRules() {
        return evaluationRules;
    }

    public void setEvaluationRules(String evaluationRules) {
        this.evaluationRules = evaluationRules;
    }

    public String getScoringRules() {
        return scoringRules;
    }

    public void setScoringRules(String scoringRules) {
        this.scoringRules = scoringRules;
    }

    public String getExecutionRequirements() {
        return executionRequirements;
    }

    public void setExecutionRequirements(String executionRequirements) {
        this.executionRequirements = executionRequirements;
    }

    public String getSecurityConstraints() {
        return securityConstraints;
    }

    public void setSecurityConstraints(String securityConstraints) {
        this.securityConstraints = securityConstraints;
    }
}
