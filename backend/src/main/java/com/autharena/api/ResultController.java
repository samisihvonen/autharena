package com.autharena.api;

import com.autharena.results.ExperimentRun;
import com.autharena.results.ExecutionTrace;
import com.autharena.results.SecurityFinding;
import com.autharena.results.VerificationResult;
import com.autharena.results.ResultService;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/results")
public class ResultController {

    private final ResultService resultService;

    @Autowired
    public ResultController(ResultService resultService) {
        this.resultService = resultService;
    }

    @GetMapping("/experiments/{experimentUuid}/runs")
    public ResponseEntity<List<ExperimentRun>> listRuns(@PathVariable UUID experimentUuid) {
        return ResponseEntity.ok(resultService.listRunsByExperiment(experimentUuid));
    }

    @GetMapping("/runs/{id}")
    public ResponseEntity<ExperimentRun> getRun(@PathVariable UUID id) {
        return ResponseEntity.ok(resultService.getRun(id));
    }

    @PostMapping("/runs")
    public ResponseEntity<ExperimentRun> createRun(@RequestBody ExperimentRun run) {
        return ResponseEntity.ok(resultService.createRun(run));
    }

    @PostMapping("/runs/{id}/status")
    public ResponseEntity<ExperimentRun> updateRunStatus(
            @PathVariable UUID id, @RequestBody Map<String, String> body) {
        ExperimentRun.Status status = ExperimentRun.Status.valueOf(body.get("status"));
        return ResponseEntity.ok(resultService.updateRunStatus(id, status));
    }

    @GetMapping("/runs/{runUuid}/traces")
    public ResponseEntity<List<ExecutionTrace>> listTraces(@PathVariable UUID runUuid) {
        return ResponseEntity.ok(resultService.listTraces(runUuid));
    }

    @PostMapping("/traces")
    public ResponseEntity<ExecutionTrace> addTrace(@RequestBody ExecutionTrace trace) {
        return ResponseEntity.ok(resultService.addTrace(trace));
    }

    @GetMapping("/runs/{runUuid}/verifications")
    public ResponseEntity<List<VerificationResult>> listVerifications(@PathVariable UUID runUuid) {
        return ResponseEntity.ok(resultService.listVerifications(runUuid));
    }

    @PostMapping("/verifications")
    public ResponseEntity<VerificationResult> createVerification(
            @RequestBody VerificationResult verification) {
        return ResponseEntity.ok(resultService.createVerification(verification));
    }

    @GetMapping("/runs/{runUuid}/findings")
    public ResponseEntity<List<SecurityFinding>> listFindings(@PathVariable UUID runUuid) {
        return ResponseEntity.ok(resultService.listFindings(runUuid));
    }

    @GetMapping("/findings/verified")
    public ResponseEntity<List<SecurityFinding>> listVerifiedFindings() {
        return ResponseEntity.ok(resultService.listVerifiedFindings());
    }

    @PostMapping("/findings")
    public ResponseEntity<SecurityFinding> createFinding(@RequestBody SecurityFinding finding) {
        return ResponseEntity.ok(resultService.createFinding(finding));
    }
}