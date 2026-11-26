package com.autharena.api;

import com.autharena.experiments.Experiment;
import com.autharena.experiments.ExperimentParticipant;
import com.autharena.experiments.ExperimentService;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/experiments")
public class ExperimentController {

    private final ExperimentService experimentService;

    public ExperimentController(ExperimentService experimentService) {
        this.experimentService = experimentService;
    }

    @GetMapping
    public List<ExperimentDTO> listExperiments() {
        return experimentService.listExperiments().stream().map(this::toExperimentDTO).collect(Collectors.toList());
    }

    @PostMapping
    public ExperimentDTO createExperiment(@RequestBody CreateExperimentRequest request) {
        Experiment experiment = new Experiment();
        experiment.setExperimentId(request.experimentId());
        experiment.setName(request.name());
        experiment.setBenchmark(request.benchmark());
        experiment.setRepetitions(request.repetitions() != null ? request.repetitions() : 1);
        experiment.setRandomSeed(request.randomSeed() != null ? request.randomSeed() : 42);
        experiment.setTimeoutSeconds(request.timeoutSeconds() != null ? request.timeoutSeconds() : 300);
        experiment.setSandboxRequired(request.sandboxRequired() != null ? request.sandboxRequired() : true);
        experiment.setExternalNetwork(request.externalNetwork() != null ? request.externalNetwork() : false);
        List<ExperimentParticipant> participants = new java.util.ArrayList<>();
        if (request.participants() != null) {
            for (ExperimentParticipantDTO dto : request.participants()) {
                ExperimentParticipant participant = new ExperimentParticipant();
                participant.setModel(dto.model());
                participant.setAgent(dto.agent());
                participants.add(participant);
            }
        }
        Experiment saved = experimentService.createExperiment(experiment, participants);
        return toExperimentDTO(saved);
    }

    @GetMapping("/{id}")
    public ExperimentDTO getExperiment(@PathVariable UUID id) {
        return toExperimentDTO(experimentService.getExperiment(id));
    }

    @PutMapping("/{id}")
    public ExperimentDTO updateExperiment(@PathVariable UUID id, @RequestBody UpdateExperimentRequest request) {
        Experiment experiment = new Experiment();
        experiment.setName(request.name());
        experiment.setBenchmark(request.benchmark());
        experiment.setRepetitions(request.repetitions());
        experiment.setRandomSeed(request.randomSeed());
        experiment.setTimeoutSeconds(request.timeoutSeconds());
        experiment.setSandboxRequired(request.sandboxRequired());
        experiment.setExternalNetwork(request.externalNetwork());
        experiment.setStatus(Experiment.Status.valueOf(request.status()));
        Experiment saved = experimentService.updateExperiment(id, experiment);
        return toExperimentDTO(saved);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteExperiment(@PathVariable UUID id) {
        experimentService.deleteExperiment(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/start")
    public ExperimentDTO startExperiment(@PathVariable UUID id) {
        return toExperimentDTO(experimentService.startExperiment(id));
    }

    @PostMapping("/{id}/finish")
    public ExperimentDTO finishExperiment(@PathVariable UUID id, @RequestBody Map<String, String> body) {
        Experiment.Status status = Experiment.Status.valueOf(body.get("status"));
        return toExperimentDTO(experimentService.finishExperiment(id, status));
    }

    private ExperimentDTO toExperimentDTO(Experiment e) {
        List<ExperimentParticipantDTO> participants = e.getParticipants() == null
            ? List.of()
            : e.getParticipants().stream()
                .map(p -> new ExperimentParticipantDTO(p.getModel(), p.getAgent()))
                .collect(Collectors.toList());
        return new ExperimentDTO(e.getId(), e.getExperimentId(), e.getName(), e.getBenchmark(),
            e.getRepetitions(), e.getRandomSeed(), e.getTimeoutSeconds(), e.getSandboxRequired(),
            e.getExternalNetwork(), e.getStatus().name(), e.getStartedAt(), e.getFinishedAt(),
            e.getCreatedAt(), participants);
    }
}
