package com.autharena.models;

import com.autharena.common.EncryptionService;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class ModelService {

    private final AIProviderRepository providerRepository;
    private final AIModelRepository modelRepository;
    private final EncryptionService encryptionService;
    private final HttpClient httpClient;

    @Autowired
    public ModelService(AIProviderRepository providerRepository, AIModelRepository modelRepository,
                        EncryptionService encryptionService) {
        this.providerRepository = providerRepository;
        this.modelRepository = modelRepository;
        this.encryptionService = encryptionService;
        this.httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();
    }

    public List<AIProvider> listProviders() {
        return providerRepository.findAll();
    }

    public AIProvider getProvider(UUID id) {
        return providerRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Provider not found: " + id));
    }

    @Transactional
    public AIProvider createProvider(AIProvider provider, String apiKey) {
        if (providerRepository.existsByName(provider.getName())) {
            throw new IllegalArgumentException("Provider already exists: " + provider.getName());
        }
        if (apiKey != null && !apiKey.isBlank()) {
            provider.setApiKeyEncrypted(encryptionService.encrypt(apiKey));
        }
        return providerRepository.save(provider);
    }

    @Transactional
    public AIProvider updateProvider(UUID id, AIProvider updates, String apiKey) {
        AIProvider provider = getProvider(id);
        provider.setName(updates.getName());
        provider.setProviderType(updates.getProviderType());
        provider.setBaseUrl(updates.getBaseUrl());
        provider.setEnabled(updates.isEnabled());
        if (apiKey != null && !apiKey.isBlank()) {
            provider.setApiKeyEncrypted(encryptionService.encrypt(apiKey));
        }
        return providerRepository.save(provider);
    }

    @Transactional
    public void deleteProvider(UUID id) {
        if (!providerRepository.existsById(id)) {
            throw new IllegalArgumentException("Provider not found: " + id);
        }
        providerRepository.deleteById(id);
    }

    public List<AIModel> listModels() {
        return modelRepository.findAll();
    }

    public AIModel getModel(UUID id) {
        return modelRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Model not found: " + id));
    }

    public AIModel getModelByModelId(String modelId) {
        return modelRepository.findByModelId(modelId);
    }

    @Transactional
    public AIModel createModel(AIModel model) {
        if (modelRepository.existsByModelId(model.getModelId())) {
            throw new IllegalArgumentException("Model already exists: " + model.getModelId());
        }
        model.setRegisteredAt(java.time.Instant.now());
        return modelRepository.save(model);
    }

    @Transactional
    public AIModel updateModel(UUID id, AIModel updates) {
        AIModel model = getModel(id);
        model.setModelId(updates.getModelId());
        model.setDisplayName(updates.getDisplayName());
        model.setProvider(updates.getProvider());
        model.setModelVersion(updates.getModelVersion());
        model.setEndpoint(updates.getEndpoint());
        model.setContextWindow(updates.getContextWindow());
        model.setCapabilities(updates.getCapabilities());
        model.setConfiguration(updates.getConfiguration());
        model.setAvailabilityStatus(updates.getAvailabilityStatus());
        model.setCostPer1kInputTokens(updates.getCostPer1kInputTokens());
        model.setCostPer1kOutputTokens(updates.getCostPer1kOutputTokens());
        model.setMetadata(updates.getMetadata());
        return modelRepository.save(model);
    }

    @Transactional
    public void deleteModel(UUID id) {
        if (!modelRepository.existsById(id)) {
            throw new IllegalArgumentException("Model not found: " + id);
        }
        modelRepository.deleteById(id);
    }

    public ConnectionTestResult testConnection(UUID providerId) {
        AIProvider provider = getProvider(providerId);
        if (!provider.isEnabled()) {
            return new ConnectionTestResult(false, "Provider is disabled", null);
        }
        if (provider.getBaseUrl() == null || provider.getBaseUrl().isBlank()) {
            return new ConnectionTestResult(false, "No base URL configured", null);
        }
        try {
            String apiKey = provider.getApiKeyEncrypted() != null
                ? encryptionService.decrypt(provider.getApiKeyEncrypted()) : null;
            HttpRequest.Builder reqBuilder = HttpRequest.newBuilder()
                .uri(URI.create(provider.getBaseUrl()))
                .timeout(Duration.ofSeconds(10))
                .GET();
            if (apiKey != null && !apiKey.isBlank()) {
                reqBuilder.header("Authorization", "Bearer " + apiKey);
            }
            HttpResponse<String> response = httpClient.send(reqBuilder.build(), HttpResponse.BodyHandlers.ofString());
            boolean ok = response.statusCode() >= 200 && response.statusCode() < 300;
            return new ConnectionTestResult(ok,
                ok ? "Connected (HTTP " + response.statusCode() + ")" : "HTTP " + response.statusCode(),
                response.statusCode());
        } catch (Exception e) {
            return new ConnectionTestResult(false, e.getMessage(), null);
        }
    }

    public record ConnectionTestResult(boolean success, String message, Integer statusCode) {}
}