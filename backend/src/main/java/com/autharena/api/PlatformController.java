package com.autharena.api;

import com.autharena.agents.AgentRepository;
import com.autharena.benchmarks.BenchmarkRepository;
import com.autharena.experiments.ExperimentRepository;
import com.autharena.models.AIModelRepository;
import com.autharena.models.AIProviderRepository;
import com.autharena.results.SecurityFindingRepository;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class PlatformController {

    private final AIProviderRepository providerRepository;
    private final AIModelRepository modelRepository;
    private final AgentRepository agentRepository;
    private final BenchmarkRepository benchmarkRepository;
    private final ExperimentRepository experimentRepository;
    private final SecurityFindingRepository findingRepository;

    @Autowired
    public PlatformController(AIProviderRepository providerRepository,
                              AIModelRepository modelRepository,
                              AgentRepository agentRepository,
                              BenchmarkRepository benchmarkRepository,
                              ExperimentRepository experimentRepository,
                              SecurityFindingRepository findingRepository) {
        this.providerRepository = providerRepository;
        this.modelRepository = modelRepository;
        this.agentRepository = agentRepository;
        this.benchmarkRepository = benchmarkRepository;
        this.experimentRepository = experimentRepository;
        this.findingRepository = findingRepository;
    }

    @GetMapping("/api/v1/health")
    public Map<String, String> health() {
        return Map.of("status", "healthy", "service", "auth-arena-backend");
    }

    @GetMapping("/api/v1/stats")
    public Map<String, Object> stats() {
        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("providers", providerRepository.count());
        stats.put("models", modelRepository.count());
        stats.put("agents", agentRepository.count());
        stats.put("benchmarks", benchmarkRepository.count());
        stats.put("experiments", experimentRepository.count());
        stats.put("experimentsRunning", experimentRepository.countByStatus(com.autharena.experiments.Experiment.Status.RUNNING));
        stats.put("verifiedFindings", findingRepository.findByVerifiedTrue().size());
        return stats;
    }
}
