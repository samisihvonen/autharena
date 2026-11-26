package com.autharena.models;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ModelService {

    private final AIProviderRepository providerRepository;
    private final AIModelRepository modelRepository;
    private final JdbcTemplate jdbcTemplate;

    @Autowired
    public ModelService(AIProviderRepository providerRepository, AIModelRepository modelRepository, JdbcTemplate jdbcTemplate) {
        this.providerRepository = providerRepository;
        this.modelRepository = modelRepository;
        this.jdbcTemplate = jdbcTemplate;
    }

    @Transactional(readOnly = true)
    public List<AIProvider> listProviders() {
        List<AIProvider> providers = providerRepository.findAll();
        System.out.println("JPA findAll returned: " + providers.size() + " providers");
        for (AIProvider p : providers) {
            System.out.println("  - " + p.getName() + " (" + p.getId() + ")");
        }
        
        // Direct JDBC query
        List<Map<String, Object>> jdbcResults = jdbcTemplate.queryForList("SELECT * FROM ai_providers");
        System.out.println("JDBC query returned: " + jdbcResults.size() + " providers");
        for (Map<String, Object> row : jdbcResults) {
            System.out.println("  - " + row.get("name") + " (" + row.get("id") + ")");
        }
        
        return providers;
    }

    public AIProvider getProvider(UUID id) {
        return providerRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Provider not found: " + id));
    }

    @Transactional
    public AIProvider createProvider(AIProvider provider) {
        if (providerRepository.existsByName(provider.getName())) {
            throw new IllegalArgumentException("Provider already exists: " + provider.getName());
        }
        return providerRepository.save(provider);
    }

    @Transactional
    public AIProvider updateProvider(UUID id, AIProvider updates) {
        AIProvider provider = getProvider(id);
        provider.setName(updates.getName());
        provider.setProviderType(updates.getProviderType());
        provider.setBaseUrl(updates.getBaseUrl());
        provider.setEnabled(updates.isEnabled());
        return providerRepository.save(provider);
    }

    @Transactional
    public void deleteProvider(UUID id) {
        if (!providerRepository.existsById(id)) {
            throw new IllegalArgumentException("Provider not found: " + id);
        }
        providerRepository.deleteById(id);
    }

    @Transactional(readOnly = true)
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

    public boolean testConnection(UUID providerId) {
        AIProvider provider = getProvider(providerId);
        return provider.isEnabled() && provider.getBaseUrl() != null && !provider.getBaseUrl().isBlank();
    }
}
