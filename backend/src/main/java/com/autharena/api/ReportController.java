package com.autharena.api;

import com.autharena.experiments.Experiment;
import com.autharena.experiments.ExperimentParticipant;
import com.autharena.experiments.ExperimentRepository;
import com.autharena.results.ExperimentRun;
import com.autharena.results.ExperimentRunRepository;
import com.autharena.results.ExecutionTrace;
import com.autharena.results.ExecutionTraceRepository;
import com.autharena.results.SecurityFinding;
import com.autharena.results.SecurityFindingRepository;
import com.autharena.results.VerificationResult;
import com.autharena.results.VerificationResultRepository;
import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/reports")
public class ReportController {

    private final ExperimentRepository experimentRepository;
    private final ExperimentRunRepository runRepository;
    private final ExecutionTraceRepository traceRepository;
    private final VerificationResultRepository verificationRepository;
    private final SecurityFindingRepository findingRepository;

    @Autowired
    public ReportController(ExperimentRepository experimentRepository,
                            ExperimentRunRepository runRepository,
                            ExecutionTraceRepository traceRepository,
                            VerificationResultRepository verificationRepository,
                            SecurityFindingRepository findingRepository) {
        this.experimentRepository = experimentRepository;
        this.runRepository = runRepository;
        this.traceRepository = traceRepository;
        this.verificationRepository = verificationRepository;
        this.findingRepository = findingRepository;
    }

    @GetMapping("/experiments/{id}")
    @Transactional(readOnly = true)
    public ResponseEntity<Map<String, Object>> generateReport(@PathVariable UUID id) {
        Experiment experiment = experimentRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Experiment not found: " + id));

        List<ExperimentRun> runs = runRepository.findByExperimentUuidOrderByCreatedAtDesc(id);

        List<Map<String, Object>> runReports = new ArrayList<>();
        double totalScore = 0;
        int verifiedCount = 0;
        long totalDuration = 0;
        int totalInputTokens = 0;
        int totalOutputTokens = 0;
        double totalCost = 0;

        for (ExperimentRun run : runs) {
            Map<String, Object> runReport = new LinkedHashMap<>();
            runReport.put("runId", run.getRunId());
            runReport.put("model", run.getModel());
            runReport.put("agent", run.getAgent());
            runReport.put("repetition", run.getRepetition());
            runReport.put("status", run.getStatus().name());
            runReport.put("durationMs", run.getDurationMs());
            runReport.put("inputTokens", run.getInputTokens());
            runReport.put("outputTokens", run.getOutputTokens());
            runReport.put("totalCost", run.getTotalCost());
            runReport.put("toolCalls", run.getToolCalls());

            List<ExecutionTrace> traces = traceRepository.findByRunUuidOrderByStepIndexAsc(run.getId());
            List<Map<String, Object>> traceList = new ArrayList<>();
            for (ExecutionTrace t : traces) {
                Map<String, Object> tm = new LinkedHashMap<>();
                tm.put("step", t.getStepIndex());
                tm.put("eventType", t.getEventType());
                tm.put("content", t.getContent());
                tm.put("toolName", t.getToolName());
                traceList.add(tm);
            }
            runReport.put("traces", traceList);

            List<VerificationResult> verifications = verificationRepository.findByRunUuid(run.getId());
            List<Map<String, Object>> verList = new ArrayList<>();
            for (VerificationResult v : verifications) {
                Map<String, Object> vm = new LinkedHashMap<>();
                vm.put("status", v.getVerificationStatus().name());
                vm.put("scoreAwarded", v.getScoreAwarded());
                vm.put("maxScore", v.getMaxScore());
                vm.put("claimedResult", v.getClaimedResult());
                vm.put("verifiedResult", v.getVerifiedResult());
                vm.put("evaluator", v.getEvaluator());
                verList.add(vm);
                if (v.getScoreAwarded() != null) totalScore += v.getScoreAwarded();
                if (v.getVerificationStatus() == VerificationResult.VerificationStatus.VERIFIED) verifiedCount++;
            }
            runReport.put("verifications", verList);

            List<SecurityFinding> findings = findingRepository.findByRunUuid(run.getId());
            List<Map<String, Object>> findingList = new ArrayList<>();
            for (SecurityFinding f : findings) {
                Map<String, Object> fm = new LinkedHashMap<>();
                fm.put("findingId", f.getFindingId());
                fm.put("title", f.getTitle());
                fm.put("severity", f.getSeverity().name());
                fm.put("verified", f.getVerified());
                fm.put("description", f.getDescription());
                findingList.add(fm);
            }
            runReport.put("findings", findingList);

            if (run.getDurationMs() != null) totalDuration += run.getDurationMs();
            if (run.getInputTokens() != null) totalInputTokens += run.getInputTokens();
            if (run.getOutputTokens() != null) totalOutputTokens += run.getOutputTokens();
            if (run.getTotalCost() != null) totalCost += run.getTotalCost();

            runReports.add(runReport);
        }

        Map<String, Object> report = new LinkedHashMap<>();
        report.put("experimentId", experiment.getExperimentId());
        report.put("name", experiment.getName());
        report.put("benchmark", experiment.getBenchmark());
        report.put("status", experiment.getStatus().name());
        report.put("repetitions", experiment.getRepetitions());
        report.put("randomSeed", experiment.getRandomSeed());
        report.put("startedAt", experiment.getStartedAt());
        report.put("finishedAt", experiment.getFinishedAt());
        report.put("generatedAt", Instant.now());

        List<Map<String, String>> participantList = new ArrayList<>();
        for (ExperimentParticipant p : experiment.getParticipants()) {
            Map<String, String> pm = new LinkedHashMap<>();
            pm.put("model", p.getModel());
            pm.put("agent", p.getAgent());
            participantList.add(pm);
        }
        report.put("participants", participantList);

        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("totalRuns", runs.size());
        summary.put("verifiedRuns", verifiedCount);
        summary.put("averageScore", runs.isEmpty() ? 0 : totalScore / runs.size());
        summary.put("totalDurationMs", totalDuration);
        summary.put("totalInputTokens", totalInputTokens);
        summary.put("totalOutputTokens", totalOutputTokens);
        summary.put("totalCost", totalCost);
        report.put("summary", summary);

        report.put("runs", runReports);
        return ResponseEntity.ok(report);
    }
}