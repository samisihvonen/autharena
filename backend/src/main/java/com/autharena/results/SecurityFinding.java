package com.autharena.results;

import com.autharena.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import java.util.UUID;

@Entity
@Table(name = "security_findings")
public class SecurityFinding extends BaseEntity {

    public enum Severity {
        CRITICAL, HIGH, MEDIUM, LOW, INFO
    }

    @Column(name = "run_uuid", nullable = false)
    private UUID runUuid;

    @Column(name = "finding_id", nullable = false, length = 200)
    private String findingId;

    @Column(name = "title", nullable = false, length = 300)
    private String title;

    @Column(name = "description", length = 4000)
    private String description;

    @Column(name = "severity", nullable = false, length = 20)
    @Enumerated(jakarta.persistence.EnumType.STRING)
    private Severity severity;

    @Column(name = "category", length = 50)
    private String category;

    @Column(name = "endpoint", length = 500)
    private String endpoint;

    @Column(name = "evidence", length = 4000)
    private String evidence;

    @Column(name = "verified", nullable = false)
    private Boolean verified = false;

    @Column(name = "remediation", length = 4000)
    private String remediation;

    public UUID getRunUuid() {
        return runUuid;
    }

    public void setRunUuid(UUID runUuid) {
        this.runUuid = runUuid;
    }

    public String getFindingId() {
        return findingId;
    }

    public void setFindingId(String findingId) {
        this.findingId = findingId;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Severity getSeverity() {
        return severity;
    }

    public void setSeverity(Severity severity) {
        this.severity = severity;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getEndpoint() {
        return endpoint;
    }

    public void setEndpoint(String endpoint) {
        this.endpoint = endpoint;
    }

    public String getEvidence() {
        return evidence;
    }

    public void setEvidence(String evidence) {
        this.evidence = evidence;
    }

    public Boolean getVerified() {
        return verified;
    }

    public void setVerified(Boolean verified) {
        this.verified = verified;
    }

    public String getRemediation() {
        return remediation;
    }

    public void setRemediation(String remediation) {
        this.remediation = remediation;
    }
}