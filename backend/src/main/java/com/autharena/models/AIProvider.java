package com.autharena.models;

import com.autharena.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.util.UUID;

@Entity
@Table(name = "ai_providers", uniqueConstraints = @UniqueConstraint(columnNames = "name"))
public class AIProvider extends BaseEntity {

    public enum ProviderType {
        OPENAI, ANTHROPIC, GOOGLE, DEEPSEEK, OLLAMA, OPENAI_COMPATIBLE, CUSTOM
    }

    @Column(name = "name", nullable = false, length = 100)
    private String name;

    @Column(name = "provider_type", nullable = false, length = 50)
    @Enumerated(jakarta.persistence.EnumType.STRING)
    private ProviderType providerType;

    @Column(name = "base_url", length = 500)
    private String baseUrl;

    @Column(name = "enabled", nullable = false)
    private boolean enabled = true;

    @Column(name = "api_key_encrypted", length = 1000)
    private String apiKeyEncrypted;

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public ProviderType getProviderType() {
        return providerType;
    }

    public void setProviderType(ProviderType providerType) {
        this.providerType = providerType;
    }

    public String getBaseUrl() {
        return baseUrl;
    }

    public void setBaseUrl(String baseUrl) {
        this.baseUrl = baseUrl;
    }

    public boolean isEnabled() {
        return enabled;
    }

    public void setEnabled(boolean enabled) {
        this.enabled = enabled;
    }

    public String getApiKeyEncrypted() {
        return apiKeyEncrypted;
    }

    public void setApiKeyEncrypted(String apiKeyEncrypted) {
        this.apiKeyEncrypted = apiKeyEncrypted;
    }
}
