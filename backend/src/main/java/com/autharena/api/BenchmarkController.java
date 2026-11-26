package com.autharena.api;

import com.autharena.benchmarks.Benchmark;
import com.autharena.benchmarks.BenchmarkService;
import java.util.List;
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
@RequestMapping("/api/v1/benchmarks")
public class BenchmarkController {

    private final BenchmarkService benchmarkService;

    public BenchmarkController(BenchmarkService benchmarkService) {
        this.benchmarkService = benchmarkService;
    }

    @GetMapping
    public List<BenchmarkDTO> listBenchmarks() {
        return benchmarkService.listBenchmarks().stream().map(this::toBenchmarkDTO).collect(Collectors.toList());
    }

    @PostMapping
    public BenchmarkDTO createBenchmark(@RequestBody CreateBenchmarkRequest request) {
        Benchmark benchmark = new Benchmark();
        benchmark.setBenchmarkId(request.benchmarkId());
        benchmark.setName(request.name());
        benchmark.setDescription(request.description());
        benchmark.setCategory(Benchmark.Category.valueOf(request.category()));
        benchmark.setDifficulty(Benchmark.Difficulty.valueOf(request.difficulty()));
        benchmark.setVersion(request.version());
        benchmark.setTestCases(request.testCases());
        benchmark.setInputData(request.inputData());
        benchmark.setExpectedOutcomes(request.expectedOutcomes());
        benchmark.setEvaluationRules(request.evaluationRules());
        benchmark.setScoringRules(request.scoringRules());
        benchmark.setExecutionRequirements(request.executionRequirements());
        benchmark.setSecurityConstraints(request.securityConstraints());
        Benchmark saved = benchmarkService.createBenchmark(benchmark);
        return toBenchmarkDTO(saved);
    }

    @GetMapping("/{id}")
    public BenchmarkDTO getBenchmark(@PathVariable UUID id) {
        return toBenchmarkDTO(benchmarkService.getBenchmark(id));
    }

    @PutMapping("/{id}")
    public BenchmarkDTO updateBenchmark(@PathVariable UUID id, @RequestBody UpdateBenchmarkRequest request) {
        Benchmark benchmark = new Benchmark();
        benchmark.setBenchmarkId(request.benchmarkId());
        benchmark.setName(request.name());
        benchmark.setDescription(request.description());
        benchmark.setCategory(Benchmark.Category.valueOf(request.category()));
        benchmark.setDifficulty(Benchmark.Difficulty.valueOf(request.difficulty()));
        benchmark.setVersion(request.version());
        benchmark.setTestCases(request.testCases());
        benchmark.setInputData(request.inputData());
        benchmark.setExpectedOutcomes(request.expectedOutcomes());
        benchmark.setEvaluationRules(request.evaluationRules());
        benchmark.setScoringRules(request.scoringRules());
        benchmark.setExecutionRequirements(request.executionRequirements());
        benchmark.setSecurityConstraints(request.securityConstraints());
        Benchmark saved = benchmarkService.updateBenchmark(id, benchmark);
        return toBenchmarkDTO(saved);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBenchmark(@PathVariable UUID id) {
        benchmarkService.deleteBenchmark(id);
        return ResponseEntity.noContent().build();
    }

    private BenchmarkDTO toBenchmarkDTO(Benchmark b) {
        return new BenchmarkDTO(b.getId(), b.getBenchmarkId(), b.getName(), b.getDescription(),
            b.getCategory().name(), b.getDifficulty().name(), b.getVersion(), b.getTestCases(),
            b.getInputData(), b.getExpectedOutcomes(), b.getEvaluationRules(), b.getScoringRules(),
            b.getExecutionRequirements(), b.getSecurityConstraints(), b.getCreatedAt());
    }
}
