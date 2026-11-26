package com.autharena.results;

import com.autharena.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import java.util.UUID;

@Entity
@Table(name = "verification_results")
public class VerificationResult extends BaseEntity {

    public enum VerificationStatus {
        VERIFIED, PARTIALLY_VERIFIED, REJECTED, INCONCLUSIVE
    }

    @Column(name = "run_uuid", nullable = false)
    private UUID runUuid;

    @Column(name = "claimed_result", length = 4000)
    private String claimedResult;

    @Column(name = "verified_result", length = 4000)
    private String verifiedResult;

    @Column(name = "verification_status", nullable = false, length = 30)
    @Enumerated(jakarta.persistence.EnumType.STRING)
    private VerificationStatus verificationStatus;

    @Column(name = "score_awarded")
    private Double scoreAwarded = 0.0;

    @Column(name = "max_score")
    private Double maxScore = 100.0;

    @Column(name = "evidence", length = 4000)
    private String evidence;

    @Column(name = "evaluator", length = 100)
    private String evaluator;

    @Column(name = "notes", length = 2000)
    private String notes;

    public UUID getRunUuid() {
        return runUuid;
    }

    public void setRunUuid(UUID runUuid) {
        this.runUuid = runUuid;
    }

    public String getClaimedResult() {
        return claimedResult;
    }

    public void setClaimedResult(String claimedResult) {
        this.claimedResult = claimedResult;
    }

    public String getVerifiedResult() {
        return verifiedResult;
    }

    public void setVerifiedResult(String verifiedResult) {
        this.verifiedResult = verifiedResult;
    }

    public VerificationStatus getVerificationStatus() {
        return verificationStatus;
    }

    public void setVerificationStatus(VerificationStatus verificationStatus) {
        this.verificationStatus = verificationStatus;
    }

    public Double getScoreAwarded() {
        return scoreAwarded;
    }

    public void setScoreAwarded(Double scoreAwarded) {
        this.scoreAwarded = scoreAwarded;
    }

    public Double getMaxScore() {
        return maxScore;
    }

    public void setMaxScore(Double maxScore) {
        this.maxScore = maxScore;
    }

    public String getEvidence() {
        return evidence;
    }

    public void setEvidence(String evidence) {
        this.evidence = evidence;
    }

    public String getEvaluator() {
        return evaluator;
    }

    public void setEvaluator(String evaluator) {
        this.evaluator = evaluator;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }
}