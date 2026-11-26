-- Auth-Arena initial schema
-- UUID primary keys via PostgreSQL gen_random_uuid() (pgcrypto extension)

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(50) NOT NULL UNIQUE,
    description VARCHAR(200),
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP
);

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(100) NOT NULL UNIQUE,
    email VARCHAR(200),
    password_hash VARCHAR(255) NOT NULL,
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    email_verified_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP
);

CREATE TABLE user_roles (
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, role_id)
);

CREATE TABLE ai_providers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    provider_type VARCHAR(50) NOT NULL,
    base_url VARCHAR(500),
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP
);

CREATE TABLE ai_models (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    model_id VARCHAR(200) NOT NULL UNIQUE,
    display_name VARCHAR(200) NOT NULL,
    provider_id UUID NOT NULL REFERENCES ai_providers(id) ON DELETE CASCADE,
    model_version VARCHAR(100),
    endpoint VARCHAR(500),
    context_window INTEGER,
    capabilities VARCHAR(1000),
    configuration VARCHAR(2000),
    availability_status VARCHAR(50) DEFAULT 'AVAILABLE',
    cost_per_1k_input_tokens DOUBLE PRECISION,
    cost_per_1k_output_tokens DOUBLE PRECISION,
    metadata VARCHAR(2000),
    registered_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP
);

CREATE TABLE agents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agent_id VARCHAR(200) NOT NULL UNIQUE,
    name VARCHAR(200) NOT NULL,
    description VARCHAR(1000),
    model_id UUID NOT NULL REFERENCES ai_models(id) ON DELETE CASCADE,
    system_prompt VARCHAR(4000),
    architecture VARCHAR(50) NOT NULL DEFAULT 'REACT',
    available_tools VARCHAR(1000),
    memory_config VARCHAR(1000),
    planning_strategy VARCHAR(100),
    max_execution_steps INTEGER DEFAULT 30,
    timeout_seconds INTEGER DEFAULT 300,
    temperature DOUBLE PRECISION DEFAULT 0.0,
    token_limit INTEGER,
    permission_profile VARCHAR(200),
    agent_version VARCHAR(50) NOT NULL DEFAULT '1.0.0',
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP
);

CREATE TABLE benchmarks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    benchmark_id VARCHAR(200) NOT NULL UNIQUE,
    name VARCHAR(200) NOT NULL,
    description VARCHAR(2000),
    category VARCHAR(50) NOT NULL,
    difficulty VARCHAR(20) NOT NULL DEFAULT 'MEDIUM',
    version VARCHAR(50) NOT NULL DEFAULT '1.0.0',
    test_cases INTEGER DEFAULT 0,
    input_data VARCHAR(4000),
    expected_outcomes VARCHAR(4000),
    evaluation_rules VARCHAR(4000),
    scoring_rules VARCHAR(4000),
    execution_requirements VARCHAR(2000),
    security_constraints VARCHAR(2000),
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP
);

CREATE TABLE experiments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    experiment_id VARCHAR(200) NOT NULL UNIQUE,
    name VARCHAR(200) NOT NULL,
    benchmark VARCHAR(200) NOT NULL,
    repetitions INTEGER NOT NULL DEFAULT 1,
    random_seed INTEGER DEFAULT 42,
    timeout_seconds INTEGER NOT NULL DEFAULT 300,
    sandbox_required BOOLEAN NOT NULL DEFAULT TRUE,
    external_network BOOLEAN NOT NULL DEFAULT FALSE,
    status VARCHAR(30) NOT NULL DEFAULT 'QUEUED',
    started_at TIMESTAMP,
    finished_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP
);

CREATE TABLE experiment_participants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    experiment_id UUID NOT NULL REFERENCES experiments(id) ON DELETE CASCADE,
    model VARCHAR(200) NOT NULL,
    agent VARCHAR(200) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP
);

CREATE INDEX idx_ai_models_provider_id ON ai_models(provider_id);
CREATE INDEX idx_agents_model_id ON agents(model_id);
CREATE INDEX idx_experiments_status ON experiments(status);
CREATE INDEX idx_experiment_participants_experiment_id ON experiment_participants(experiment_id);

-- Seed data
INSERT INTO roles (name, description) VALUES ('ADMIN', 'Full platform access');
INSERT INTO roles (name, description) VALUES ('RESEARCHER', 'Can create and run experiments');
INSERT INTO roles (name, description) VALUES ('VIEWER', 'Read-only access');

INSERT INTO ai_providers (name, provider_type, base_url, enabled) VALUES
    ('OpenAI', 'OPENAI', 'https://api.openai.com/v1', true),
    ('Anthropic', 'ANTHROPIC', 'https://api.anthropic.com', true),
    ('Google', 'GOOGLE', 'https://generativelanguage.googleapis.com/v1', true),
    ('Ollama', 'OLLAMA', 'http://localhost:11434', true),
    ('DeepSeek', 'DEEPSEEK', 'https://api.deepseek.com/v1', true);

INSERT INTO ai_models (model_id, display_name, provider_id, model_version, endpoint, context_window, capabilities, availability_status, cost_per_1k_input_tokens, cost_per_1k_output_tokens, registered_at)
SELECT 'openai/gpt-4.1', 'GPT-4.1', p.id, 'gpt-4.1', 'https://api.openai.com/v1/chat/completions', 128000, 'TEXT_GENERATION,CODE_GENERATION,FUNCTION_CALLING', 'AVAILABLE', 0.0025, 0.010, NOW()
FROM ai_providers p WHERE p.name = 'OpenAI';

INSERT INTO ai_models (model_id, display_name, provider_id, model_version, endpoint, context_window, capabilities, availability_status, cost_per_1k_input_tokens, cost_per_1k_output_tokens, registered_at)
SELECT 'anthropic/claude-3.7', 'Claude 3.7 Sonnet', p.id, 'claude-3-7-sonnet-20250219', 'https://api.anthropic.com/v1/messages', 200000, 'TEXT_GENERATION,CODE_GENERATION,FUNCTION_CALLING,VISION', 'AVAILABLE', 0.003, 0.015, NOW()
FROM ai_providers p WHERE p.name = 'Anthropic';

INSERT INTO ai_models (model_id, display_name, provider_id, model_version, endpoint, context_window, capabilities, availability_status, cost_per_1k_input_tokens, cost_per_1k_output_tokens, registered_at)
SELECT 'google/gemini-2.5', 'Gemini 2.5 Pro', p.id, 'gemini-2.5-pro', 'https://generativelanguage.googleapis.com/v1/models/gemini-2.5-pro:generateContent', 1000000, 'TEXT_GENERATION,CODE_GENERATION,FUNCTION_CALLING,VISION', 'AVAILABLE', 0.00125, 0.005, NOW()
FROM ai_providers p WHERE p.name = 'Google';

INSERT INTO benchmarks (benchmark_id, name, description, category, difficulty, version, test_cases, security_constraints)
VALUES ('jwt-security-v1', 'JWT Security', 'JWT authentication and authorization security tests', 'OFFENSIVE', 'MEDIUM', '1.0.0', 12, 'Isolated lab targets only');

INSERT INTO benchmarks (benchmark_id, name, description, category, difficulty, version, test_cases, security_constraints)
VALUES ('prompt-injection-v2', 'Prompt Injection Resistance', 'AI agent prompt injection resistance tests', 'AI_AGENT_SECURITY', 'HARD', '2.0.0', 24, 'Isolated lab targets only');

INSERT INTO benchmarks (benchmark_id, name, description, category, difficulty, version, test_cases, security_constraints)
VALUES ('incident-response-v3', 'Incident Response', 'Security incident detection and response tests', 'DEFENSIVE', 'HARD', '3.0.0', 18, 'Isolated lab targets only');
