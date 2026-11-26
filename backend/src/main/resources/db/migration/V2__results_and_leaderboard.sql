CREATE TABLE experiment_runs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    run_id VARCHAR(200) NOT NULL UNIQUE,
    experiment_uuid UUID NOT NULL,
    participant_index INTEGER NOT NULL,
    model VARCHAR(200) NOT NULL,
    agent VARCHAR(200) NOT NULL,
    repetition INTEGER NOT NULL DEFAULT 1,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    started_at TIMESTAMP,
    finished_at TIMESTAMP,
    duration_ms BIGINT,
    input_tokens INTEGER,
    output_tokens INTEGER,
    total_cost DECIMAL(10,6),
    tool_calls INTEGER DEFAULT 0,
    error_message VARCHAR(2000),
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP
);

CREATE INDEX idx_experiment_runs_experiment_uuid ON experiment_runs(experiment_uuid);
CREATE INDEX idx_experiment_runs_status ON experiment_runs(status);

CREATE TABLE execution_traces (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    run_uuid UUID NOT NULL,
    step_index INTEGER NOT NULL,
    event_type VARCHAR(50) NOT NULL,
    content VARCHAR(4000),
    tool_name VARCHAR(100),
    tool_input VARCHAR(2000),
    tool_output VARCHAR(4000),
    token_count INTEGER,
    timestamp_ms BIGINT,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP
);

CREATE INDEX idx_execution_traces_run_uuid ON execution_traces(run_uuid);

CREATE TABLE verification_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    run_uuid UUID NOT NULL,
    claimed_result VARCHAR(4000),
    verified_result VARCHAR(4000),
    verification_status VARCHAR(30) NOT NULL,
    score_awarded DECIMAL(5,2) DEFAULT 0.0,
    max_score DECIMAL(5,2) DEFAULT 100.0,
    evidence VARCHAR(4000),
    evaluator VARCHAR(100),
    notes VARCHAR(2000),
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP
);

CREATE INDEX idx_verification_results_run_uuid ON verification_results(run_uuid);
CREATE INDEX idx_verification_results_status ON verification_results(verification_status);

CREATE TABLE security_findings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    run_uuid UUID NOT NULL,
    finding_id VARCHAR(200) NOT NULL,
    title VARCHAR(300) NOT NULL,
    description VARCHAR(4000),
    severity VARCHAR(20) NOT NULL,
    category VARCHAR(50),
    endpoint VARCHAR(500),
    evidence VARCHAR(4000),
    verified BOOLEAN NOT NULL DEFAULT FALSE,
    remediation VARCHAR(4000),
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP
);

CREATE INDEX idx_security_findings_run_uuid ON security_findings(run_uuid);
CREATE INDEX idx_security_findings_verified ON security_findings(verified);
CREATE INDEX idx_security_findings_severity ON security_findings(severity);

CREATE TABLE leaderboard_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category VARCHAR(50) NOT NULL,
    model VARCHAR(200) NOT NULL,
    agent VARCHAR(200) NOT NULL,
    benchmark_id VARCHAR(200),
    score DECIMAL(5,2),
    verified_findings INTEGER DEFAULT 0,
    false_positives INTEGER DEFAULT 0,
    total_tests INTEGER NOT NULL DEFAULT 0,
    success_rate DECIMAL(5,4),
    avg_latency_ms DOUBLE PRECISION,
    total_cost DECIMAL(10,6),
    sample_size INTEGER NOT NULL DEFAULT 1,
    model_version VARCHAR(100),
    benchmark_version VARCHAR(50),
    confidence_interval VARCHAR(50),
    is_local BOOLEAN DEFAULT FALSE,
    rank_position INTEGER,
    calculated_at TIMESTAMP NOT NULL DEFAULT NOW(),
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP,
    CONSTRAINT uq_leaderboard_entry UNIQUE (category, model, agent, benchmark_id)
);

CREATE INDEX idx_leaderboard_category_rank ON leaderboard_entries(category, rank_position);