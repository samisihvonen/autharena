package com.autharena.api;

import com.autharena.agents.AgentService;
import com.autharena.benchmarks.BenchmarkService;
import com.autharena.experiments.ExperimentService;
import com.autharena.models.AIModel;
import com.autharena.models.AIProvider;
import com.autharena.models.ModelService;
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
@RequestMapping("/api/v1")
public class ModelController {

    private final ModelService modelService;
    private final AgentService agentService;
    private final BenchmarkService benchmarkService;
    private final ExperimentService experimentService;

    public ModelController(ModelService modelService, AgentService agentService,
                           BenchmarkService benchmarkService, ExperimentService experimentService) {
        this.modelService = modelService;
        this.agentService = agentService;
        this.benchmarkService = benchmarkService;
        this.experimentService = experimentService;
    }

    @GetMapping("/providers")
    public List<ProviderDTO> listProviders() {
        return modelService.listProviders().stream()
            .map(p -> new ProviderDTO(p.getId(), p.getName(), p.getProviderType().name(),
                p.getBaseUrl(), p.isEnabled(), p.getApiKeyEncrypted() != null, p.getCreatedAt()))
            .collect(Collectors.toList());
    }

    @PostMapping("/providers")
    public ProviderDTO createProvider(@RequestBody CreateProviderRequest request) {
        AIProvider provider = new AIProvider();
        provider.setName(request.name());
        provider.setProviderType(AIProvider.ProviderType.valueOf(request.providerType()));
        provider.setBaseUrl(request.baseUrl());
        provider.setEnabled(request.enabled());
        AIProvider saved = modelService.createProvider(provider, request.apiKey());
        return new ProviderDTO(saved.getId(), saved.getName(), saved.getProviderType().name(),
            saved.getBaseUrl(), saved.isEnabled(), saved.getApiKeyEncrypted() != null, saved.getCreatedAt());
    }

    @GetMapping("/providers/{id}")
    public ProviderDTO getProvider(@PathVariable UUID id) {
        AIProvider p = modelService.getProvider(id);
        return new ProviderDTO(p.getId(), p.getName(), p.getProviderType().name(),
            p.getBaseUrl(), p.isEnabled(), p.getApiKeyEncrypted() != null, p.getCreatedAt());
    }

    @PutMapping("/providers/{id}")
    public ProviderDTO updateProvider(@PathVariable UUID id, @RequestBody UpdateProviderRequest request) {
        AIProvider provider = new AIProvider();
        provider.setName(request.name());
        provider.setProviderType(AIProvider.ProviderType.valueOf(request.providerType()));
        provider.setBaseUrl(request.baseUrl());
        provider.setEnabled(request.enabled());
        AIProvider saved = modelService.updateProvider(id, provider, request.apiKey());
        return new ProviderDTO(saved.getId(), saved.getName(), saved.getProviderType().name(),
            saved.getBaseUrl(), saved.isEnabled(), saved.getApiKeyEncrypted() != null, saved.getCreatedAt());
    }

    @DeleteMapping("/providers/{id}")
    public ResponseEntity<Void> deleteProvider(@PathVariable UUID id) {
        modelService.deleteProvider(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/providers/{id}/test")
    public ResponseEntity<Map<String, Object>> testProvider(@PathVariable UUID id) {
        ModelService.ConnectionTestResult result = modelService.testConnection(id);
        return ResponseEntity.ok(Map.of(
            "providerId", id,
            "success", result.success(),
            "message", result.message() != null ? result.message() : "unknown",
            "statusCode", result.statusCode() != null ? result.statusCode() : 0
        ));
    }

    @GetMapping("/models")
    public List<ModelDTO> listModels() {
        return modelService.listModels().stream().map(this::toModelDTO).collect(Collectors.toList());
    }

    @PostMapping("/models")
    public ModelDTO createModel(@RequestBody CreateModelRequest request) {
        AIModel model = new AIModel();
        model.setModelId(request.modelId());
        model.setDisplayName(request.displayName());
        model.setProvider(modelService.getProvider(request.providerId()));
        model.setModelVersion(request.modelVersion());
        model.setEndpoint(request.endpoint());
        model.setContextWindow(request.contextWindow());
        model.setCapabilities(request.capabilities());
        model.setConfiguration(request.configuration());
        model.setAvailabilityStatus(request.availabilityStatus());
        model.setCostPer1kInputTokens(request.costPer1kInputTokens());
        model.setCostPer1kOutputTokens(request.costPer1kOutputTokens());
        model.setMetadata(request.metadata());
        AIModel saved = modelService.createModel(model);
        return toModelDTO(saved);
    }

    @GetMapping("/models/{id}")
    public ModelDTO getModel(@PathVariable UUID id) {
        return toModelDTO(modelService.getModel(id));
    }

    @PutMapping("/models/{id}")
    public ModelDTO updateModel(@PathVariable UUID id, @RequestBody UpdateModelRequest request) {
        AIModel model = new AIModel();
        model.setModelId(request.modelId());
        model.setDisplayName(request.displayName());
        model.setProvider(modelService.getProvider(request.providerId()));
        model.setModelVersion(request.modelVersion());
        model.setEndpoint(request.endpoint());
        model.setContextWindow(request.contextWindow());
        model.setCapabilities(request.capabilities());
        model.setConfiguration(request.configuration());
        model.setAvailabilityStatus(request.availabilityStatus());
        model.setCostPer1kInputTokens(request.costPer1kInputTokens());
        model.setCostPer1kOutputTokens(request.costPer1kOutputTokens());
        model.setMetadata(request.metadata());
        AIModel saved = modelService.updateModel(id, model);
        return toModelDTO(saved);
    }

    @DeleteMapping("/models/{id}")
    public ResponseEntity<Void> deleteModel(@PathVariable UUID id) {
        modelService.deleteModel(id);
        return ResponseEntity.noContent().build();
    }

    private ModelDTO toModelDTO(AIModel m) {
        return new ModelDTO(m.getId(), m.getModelId(), m.getDisplayName(),
            m.getProvider().getId(), m.getProvider().getName(), m.getModelVersion(), m.getEndpoint(),
            m.getContextWindow(), m.getCapabilities(), m.getConfiguration(), m.getAvailabilityStatus(),
            m.getCostPer1kInputTokens(), m.getCostPer1kOutputTokens(), m.getMetadata(), m.getRegisteredAt());
    }

    public record ProviderDTO(UUID id, String name, String providerType, String baseUrl,
                              boolean enabled, boolean hasApiKey, java.time.Instant createdAt) {}
    public record CreateProviderRequest(String name, String providerType, String baseUrl, boolean enabled, String apiKey) {}
    public record UpdateProviderRequest(String name, String providerType, String baseUrl, boolean enabled, String apiKey) {}
    public record ModelDTO(UUID id, String modelId, String displayName, UUID providerId, String providerName,
                           String modelVersion, String endpoint, Integer contextWindow, String capabilities,
                           String configuration, String availabilityStatus, Double costPer1kInputTokens,
                           Double costPer1kOutputTokens, String metadata, java.time.Instant registeredAt) {}
    public record CreateModelRequest(String modelId, String displayName, UUID providerId, String modelVersion,
                                     String endpoint, Integer contextWindow, String capabilities,
                                     String configuration, String availabilityStatus, Double costPer1kInputTokens,
                                     Double costPer1kOutputTokens, String metadata) {}
    public record UpdateModelRequest(String modelId, String displayName, UUID providerId, String modelVersion,
                                     String endpoint, Integer contextWindow, String capabilities,
                                     String configuration, String availabilityStatus, Double costPer1kInputTokens,
                                     Double costPer1kOutputTokens, String metadata) {}
}