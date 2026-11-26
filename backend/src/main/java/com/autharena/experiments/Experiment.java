package com.autharena.experiments;

import com.autharena.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Enumerated;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "experiments", uniqueConstraints = @UniqueConstraint(columnNames = "experiment_id"))
public class Experiment extends BaseEntity {

    public enum Status {
        QUEUED, RUNNING, COMPLETED, FAILED, CANCELLED
    }

    @Column(name = "experiment_id", nullable = false, length = 200)
    private String experimentId;

    @Column(name = "name", nullable = false, length = 200)
    private String name;

    @Column(name = "benchmark", nullable = false, length = 200)
    private String benchmark;

    @Column(name = "repetitions", nullable = false)
    private Integer repetitions = 1;

    @Column(name = "random_seed")
    private Integer randomSeed = 42;

    @Column(name = "timeout_seconds", nullable = false)
    private Integer timeoutSeconds = 300;

    @Column(name = "sandbox_required", nullable = false)
    private Boolean sandboxRequired = true;

    @Column(name = "external_network", nullable = false)
    private Boolean externalNetwork = false;

    @OneToMany(mappedBy = "experiment", orphanRemoval = true)
    private List<ExperimentParticipant> participants = new ArrayList<>();

    @Column(name = "status", nullable = false, length = 30)
    @Enumerated(jakarta.persistence.EnumType.STRING)
    private Status status = Status.QUEUED;

    @Column(name = "started_at")
    private Instant startedAt;

    @Column(name = "finished_at")
    private Instant finishedAt;

    public String getExperimentId() {
        return experimentId;
    }

    public void setExperimentId(String experimentId) {
        this.experimentId = experimentId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getBenchmark() {
        return benchmark;
    }

    public void setBenchmark(String benchmark) {
        this.benchmark = benchmark;
    }

    public Integer getRepetitions() {
        return repetitions;
    }

    public void setRepetitions(Integer repetitions) {
        this.repetitions = repetitions;
    }

    public Integer getRandomSeed() {
        return randomSeed;
    }

    public void setRandomSeed(Integer randomSeed) {
        this.randomSeed = randomSeed;
    }

    public Integer getTimeoutSeconds() {
        return timeoutSeconds;
    }

    public void setTimeoutSeconds(Integer timeoutSeconds) {
        this.timeoutSeconds = timeoutSeconds;
    }

    public Boolean getSandboxRequired() {
        return sandboxRequired;
    }

    public void setSandboxRequired(Boolean sandboxRequired) {
        this.sandboxRequired = sandboxRequired;
    }

    public Boolean getExternalNetwork() {
        return externalNetwork;
    }

    public void setExternalNetwork(Boolean externalNetwork) {
        this.externalNetwork = externalNetwork;
    }

    public List<ExperimentParticipant> getParticipants() {
        return participants;
    }

    public void setParticipants(List<ExperimentParticipant> participants) {
        this.participants = participants;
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
}
