const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api/v1').replace(/\/+$/, '');

const TOKEN_KEY = 'autharena_token';

export function getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
    localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
    localStorage.removeItem(TOKEN_KEY);
}

export interface AuthResponse {
    token: string;
    username: string;
    role: string;
}

async function request(path: string, body?: unknown, method = 'GET'): Promise<unknown> {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    const token = getToken();
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    const res = await fetch(`${API_BASE}${path}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) {
        const text = await res.text().catch(() => '');
        if (res.status === 401 || res.status === 403) {
            clearToken();
        }
        throw new Error(text || `Request failed: ${res.status}`);
    }
    if (res.status === 204) return null;
    return res.json();
}

export interface Provider {
    id: string; name: string; providerType: string; baseUrl?: string; enabled: boolean;
    hasApiKey?: boolean; createdAt?: string;
}
export interface CreateProviderRequest { name: string; providerType: string; baseUrl?: string; enabled: boolean; apiKey?: string; }
export interface UpdateProviderRequest extends CreateProviderRequest {}

export interface Model {
    id: string; modelId: string; displayName: string; providerId: string; providerName?: string;
    modelVersion?: string; endpoint?: string; contextWindow?: number; capabilities?: string;
    configuration?: string; availabilityStatus?: string; costPer1kInputTokens?: number;
    costPer1kOutputTokens?: number; metadata?: string; registeredAt?: string;
}
export interface CreateModelRequest {
    modelId: string; displayName: string; providerId: string; modelVersion?: string; endpoint?: string;
    contextWindow?: number; capabilities?: string; configuration?: string; availabilityStatus?: string;
    costPer1kInputTokens?: number; costPer1kOutputTokens?: number; metadata?: string;
}
export interface UpdateModelRequest extends CreateModelRequest {}

export interface Agent {
    id: string; agentId: string; name: string; description?: string; modelId: string;
    modelDisplayName?: string; systemPrompt?: string; architecture?: string; availableTools?: string;
    memoryConfig?: string; planningStrategy?: string; maxExecutionSteps?: number; timeoutSeconds?: number;
    temperature?: number; tokenLimit?: number; permissionProfile?: string; agentVersion?: string;
    enabled: boolean; createdAt?: string;
}
export interface CreateAgentRequest {
    agentId: string; name: string; description?: string; modelId: string; systemPrompt?: string;
    architecture?: string; availableTools?: string; memoryConfig?: string; planningStrategy?: string;
    maxExecutionSteps?: number; timeoutSeconds?: number; temperature?: number; tokenLimit?: number;
    permissionProfile?: string; agentVersion?: string; enabled: boolean;
}
export interface UpdateAgentRequest extends CreateAgentRequest {}

export interface Benchmark {
    id: string; benchmarkId: string; name: string; description?: string; category?: string;
    difficulty?: string; version?: string; testCases?: number; inputData?: string;
    expectedOutcomes?: string; evaluationRules?: string; scoringRules?: string;
    executionRequirements?: string; securityConstraints?: string; createdAt?: string;
}
export interface CreateBenchmarkRequest {
    benchmarkId: string; name: string; description?: string; category?: string; difficulty?: string;
    version?: string; testCases?: number; inputData?: string; expectedOutcomes?: string;
    evaluationRules?: string; scoringRules?: string; executionRequirements?: string;
    securityConstraints?: string;
}
export interface UpdateBenchmarkRequest extends CreateBenchmarkRequest {}

export interface ExperimentParticipant { model: string; agent: string; }
export interface Experiment {
    id: string; experimentId: string; name: string; benchmark: string; repetitions: number;
    randomSeed: number; timeoutSeconds: number; sandboxRequired: boolean; externalNetwork: boolean;
    status: string; startedAt?: string; finishedAt?: string; createdAt: string;
    participants: ExperimentParticipant[];
}
export interface CreateExperimentRequest {
    experimentId: string; name: string; benchmark: string; repetitions?: number; randomSeed?: number;
    timeoutSeconds?: number; sandboxRequired?: boolean; externalNetwork?: boolean;
    participants: ExperimentParticipant[];
}
export interface UpdateExperimentRequest {
    name?: string; benchmark?: string; repetitions?: number; randomSeed?: number;
    timeoutSeconds?: number; sandboxRequired?: boolean; externalNetwork?: boolean; status?: string;
}

export const api = {
    login(username: string, password: string): Promise<AuthResponse> {
        return request('/auth/login', { username, password }, 'POST') as Promise<AuthResponse>;
    },
    register(username: string, password: string, email: string, role: string): Promise<AuthResponse> {
        return request('/auth/register', { username, password, email, role }, 'POST') as Promise<AuthResponse>;
    },
    forgotPassword(email: string): Promise<{ message: string; resetUrl?: string }> {
        return request('/auth/forgot-password', { email }, 'POST') as Promise<{ message: string; resetUrl?: string }>;
    },
    resetPassword(token: string, newPassword: string): Promise<{ message: string }> {
        return request('/auth/reset-password', { token, newPassword }, 'POST') as Promise<{ message: string }>;
    },

    health() { return request('/health'); },

    listProviders() { return request('/providers'); },
    getProvider(id: string) { return request(`/providers/${id}`); },
    createProvider(body: CreateProviderRequest) { return request('/providers', body, 'POST'); },
    updateProvider(id: string, body: UpdateProviderRequest) { return request(`/providers/${id}`, body, 'PUT'); },
    deleteProvider(id: string) { return request(`/providers/${id}`, undefined, 'DELETE'); },
    testProvider(id: string) { return request(`/providers/${id}/test`, undefined, 'POST'); },

    listModels() { return request('/models'); },
    getModel(id: string) { return request(`/models/${id}`); },
    createModel(body: CreateModelRequest) { return request('/models', body, 'POST'); },
    updateModel(id: string, body: UpdateModelRequest) { return request(`/models/${id}`, body, 'PUT'); },
    deleteModel(id: string) { return request(`/models/${id}`, undefined, 'DELETE'); },

    listAgents() { return request('/agents'); },
    getAgent(id: string) { return request(`/agents/${id}`); },
    createAgent(body: CreateAgentRequest) { return request('/agents', body, 'POST'); },
    updateAgent(id: string, body: UpdateAgentRequest) { return request(`/agents/${id}`, body, 'PUT'); },
    deleteAgent(id: string) { return request(`/agents/${id}`, undefined, 'DELETE'); },

    listBenchmarks() { return request('/benchmarks'); },
    getBenchmark(id: string) { return request(`/benchmarks/${id}`); },
    createBenchmark(body: CreateBenchmarkRequest) { return request('/benchmarks', body, 'POST'); },
    updateBenchmark(id: string, body: UpdateBenchmarkRequest) { return request(`/benchmarks/${id}`, body, 'PUT'); },
    deleteBenchmark(id: string) { return request(`/benchmarks/${id}`, undefined, 'DELETE'); },

    listExperiments() { return request('/experiments'); },
    getExperiment(id: string) { return request(`/experiments/${id}`); },
    createExperiment(body: CreateExperimentRequest) { return request('/experiments', body, 'POST'); },
    updateExperiment(id: string, body: UpdateExperimentRequest) { return request(`/experiments/${id}`, body, 'PUT'); },
    deleteExperiment(id: string) { return request(`/experiments/${id}`, undefined, 'DELETE'); },
    startExperiment(id: string) { return request(`/experiments/${id}/start`, undefined, 'POST'); },
    finishExperiment(id: string, status: string) { return request(`/experiments/${id}/finish`, { status }, 'POST'); },

    stats() { return request('/stats'); },

    listLeaderboard(category?: string, local?: boolean) {
        const params = new URLSearchParams();
        if (category) params.set('category', category);
        if (local !== undefined) params.set('local', String(local));
        const qs = params.toString();
        return request(`/leaderboard${qs ? '?' + qs : ''}`);
    },
    createLeaderboardEntry(body: LeaderboardEntry) { return request('/leaderboard', body, 'POST'); },
    deleteLeaderboardEntry(id: string) { return request(`/leaderboard/${id}`, undefined, 'DELETE'); },

    listRuns(experimentUuid: string) { return request(`/results/experiments/${experimentUuid}/runs`); },
    getRun(id: string) { return request(`/results/runs/${id}`); },
    createRun(body: ExperimentRun) { return request('/results/runs', body, 'POST'); },
    updateRunStatus(id: string, status: string) { return request(`/results/runs/${id}/status`, { status }, 'POST'); },
    listTraces(runUuid: string) { return request(`/results/runs/${runUuid}/traces`); },
    addTrace(body: ExecutionTrace) { return request('/results/traces', body, 'POST'); },
    listVerifications(runUuid: string) { return request(`/results/runs/${runUuid}/verifications`); },
    createVerification(body: VerificationResult) { return request('/results/verifications', body, 'POST'); },
    listFindings(runUuid: string) { return request(`/results/runs/${runUuid}/findings`); },
    listVerifiedFindings() { return request('/results/findings/verified'); },
    createFinding(body: SecurityFinding) { return request('/results/findings', body, 'POST'); },

    generateReport(experimentId: string) { return request(`/reports/experiments/${experimentId}`); },
};

export interface Stats {
    providers: number; models: number; agents: number; benchmarks: number;
    experiments: number; experimentsRunning: number; verifiedFindings: number;
}

export interface LeaderboardEntry {
    id?: string; category: string; model: string; agent: string; benchmarkId?: string;
    score?: number; verifiedFindings?: number; falsePositives?: number; totalTests?: number;
    successRate?: number; avgLatencyMs?: number; totalCost?: number; sampleSize?: number;
    modelVersion?: string; benchmarkVersion?: string; confidenceInterval?: string;
    isLocal?: boolean; rankPosition?: number; calculatedAt?: string;
}

export interface ExperimentRun {
    id?: string; runId: string; experimentUuid: string; participantIndex: number;
    model: string; agent: string; repetition?: number; status: string;
    startedAt?: string; finishedAt?: string; durationMs?: number;
    inputTokens?: number; outputTokens?: number; totalCost?: number;
    toolCalls?: number; errorMessage?: string;
}

export interface ExecutionTrace {
    id?: string; runUuid: string; stepIndex: number; eventType: string;
    content?: string; toolName?: string; toolInput?: string; toolOutput?: string;
    tokenCount?: number; timestampMs?: number;
}

export interface VerificationResult {
    id?: string; runUuid: string; claimedResult?: string; verifiedResult?: string;
    verificationStatus: string; scoreAwarded?: number; maxScore?: number;
    evidence?: string; evaluator?: string; notes?: string;
}

export interface SecurityFinding {
    id?: string; runUuid: string; findingId: string; title: string;
    description?: string; severity: string; category?: string; endpoint?: string;
    evidence?: string; verified?: boolean; remediation?: string;
}
