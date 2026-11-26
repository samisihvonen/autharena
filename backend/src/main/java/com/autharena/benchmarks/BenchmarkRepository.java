package com.autharena.benchmarks;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface BenchmarkRepository extends JpaRepository<Benchmark, java.util.UUID> {
    Benchmark findByBenchmarkId(String benchmarkId);
    boolean existsByBenchmarkId(String benchmarkId);
}
