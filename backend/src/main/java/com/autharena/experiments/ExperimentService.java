package com.autharena.experiments;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class ExperimentService {

    private final ExperimentRepository experimentRepository;
    private final ExperimentParticipantRepository participantRepository;
    private final ExperimentQueueService queueService;

    @Autowired
    public ExperimentService(ExperimentRepository experimentRepository,
                             ExperimentParticipantRepository participantRepository,
                             ExperimentQueueService queueService) {
        this.experimentRepository = experimentRepository;
        this.participantRepository = participantRepository;
        this.queueService = queueService;
    }

    public List<Experiment> listExperiments() {
        return experimentRepository.findAllByOrderByCreatedAtDesc();
    }

    public Experiment getExperiment(UUID id) {
        return experimentRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Experiment not found: " + id));
    }

    public Experiment getExperimentByExperimentId(String experimentId) {
        return experimentRepository.findByExperimentId(experimentId);
    }

    @Transactional
    public Experiment createExperiment(Experiment experiment, List<ExperimentParticipant> participants) {
        if (experimentRepository.existsByExperimentId(experiment.getExperimentId())) {
            throw new IllegalArgumentException("Experiment already exists: " + experiment.getExperimentId());
        }
        experiment.setStatus(Experiment.Status.QUEUED);
        Experiment saved = experimentRepository.save(experiment);
        for (ExperimentParticipant participant : participants) {
            participant.setExperiment(saved);
            participantRepository.save(participant);
            saved.getParticipants().add(participant);
        }
        return saved;
    }

    @Transactional
    public Experiment updateExperiment(UUID id, Experiment updates) {
        Experiment experiment = getExperiment(id);
        experiment.setName(updates.getName());
        experiment.setBenchmark(updates.getBenchmark());
        experiment.setRepetitions(updates.getRepetitions());
        experiment.setRandomSeed(updates.getRandomSeed());
        experiment.setTimeoutSeconds(updates.getTimeoutSeconds());
        experiment.setSandboxRequired(updates.getSandboxRequired());
        experiment.setExternalNetwork(updates.getExternalNetwork());
        experiment.setStatus(updates.getStatus());
        return experimentRepository.save(experiment);
    }

    @Transactional
    public void deleteExperiment(UUID id) {
        if (!experimentRepository.existsById(id)) {
            throw new IllegalArgumentException("Experiment not found: " + id);
        }
        experimentRepository.deleteById(id);
    }

    @Transactional
    public Experiment startExperiment(UUID id) {
        Experiment experiment = getExperiment(id);
        experiment.setStatus(Experiment.Status.RUNNING);
        experiment.setStartedAt(java.time.Instant.now());
        Experiment saved = experimentRepository.save(experiment);
        queueService.enqueue(experiment.getExperimentId(), Map.of(
            "model", experiment.getParticipants().isEmpty() ? "" : experiment.getParticipants().get(0).getModel(),
            "benchmark", experiment.getBenchmark()
        ));
        return saved;
    }

    @Transactional
    public Experiment finishExperiment(UUID id, Experiment.Status status) {
        Experiment experiment = getExperiment(id);
        experiment.setStatus(status);
        experiment.setFinishedAt(java.time.Instant.now());
        return experimentRepository.save(experiment);
    }
}
