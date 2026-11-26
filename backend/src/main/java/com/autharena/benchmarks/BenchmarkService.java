package com.autharena.benchmarks;

import java.util.List;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class BenchmarkService {

    private final BenchmarkRepository benchmarkRepository;

    @Autowired
    public BenchmarkService(BenchmarkRepository benchmarkRepository) {
        this.benchmarkRepository = benchmarkRepository;
    }

    public List<Benchmark> listBenchmarks() {
        return benchmarkRepository.findAll();
    }

    public Benchmark getBenchmark(UUID id) {
        return benchmarkRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Benchmark not found: " + id));
    }

    public Benchmark getBenchmarkByBenchmarkId(String benchmarkId) {
        return benchmarkRepository.findByBenchmarkId(benchmarkId);
    }

    @Transactional
    public Benchmark createBenchmark(Benchmark benchmark) {
        if (benchmarkRepository.existsByBenchmarkId(benchmark.getBenchmarkId())) {
            throw new IllegalArgumentException("Benchmark already exists: " + benchmark.getBenchmarkId());
        }
        return benchmarkRepository.save(benchmark);
    }

    @Transactional
    public Benchmark updateBenchmark(UUID id, Benchmark updates) {
        Benchmark benchmark = getBenchmark(id);
        benchmark.setBenchmarkId(updates.getBenchmarkId());
        benchmark.setName(updates.getName());
        benchmark.setDescription(updates.getDescription());
        benchmark.setCategory(updates.getCategory());
        benchmark.setDifficulty(updates.getDifficulty());
        benchmark.setVersion(updates.getVersion());
        benchmark.setTestCases(updates.getTestCases());
        benchmark.setInputData(updates.getInputData());
        benchmark.setExpectedOutcomes(updates.getExpectedOutcomes());
        benchmark.setEvaluationRules(updates.getEvaluationRules());
        benchmark.setScoringRules(updates.getScoringRules());
        benchmark.setExecutionRequirements(updates.getExecutionRequirements());
        benchmark.setSecurityConstraints(updates.getSecurityConstraints());
        return benchmarkRepository.save(benchmark);
    }

    @Transactional
    public void deleteBenchmark(UUID id) {
        if (!benchmarkRepository.existsById(id)) {
            throw new IllegalArgumentException("Benchmark not found: " + id);
        }
        benchmarkRepository.deleteById(id);
    }
}
