package com.autharena.api;

import com.autharena.agents.AgentRepository;
import com.autharena.benchmarks.BenchmarkRepository;
import com.autharena.experiments.ExperimentRepository;
import com.autharena.models.AIModelRepository;
import com.autharena.models.AIProviderRepository;
import com.autharena.results.SecurityFindingRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import static org.mockito.Mockito.mock;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class PlatformControllerTest {

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        AIProviderRepository providerRepository = mock(AIProviderRepository.class);
        AIModelRepository modelRepository = mock(AIModelRepository.class);
        AgentRepository agentRepository = mock(AgentRepository.class);
        BenchmarkRepository benchmarkRepository = mock(BenchmarkRepository.class);
        ExperimentRepository experimentRepository = mock(ExperimentRepository.class);
        SecurityFindingRepository findingRepository = mock(SecurityFindingRepository.class);
        PlatformController controller = new PlatformController(
            providerRepository, modelRepository, agentRepository,
            benchmarkRepository, experimentRepository, findingRepository
        );
        mockMvc = MockMvcBuilders.standaloneSetup(controller).build();
    }

    @Test
    void healthReturnsOk() throws Exception {
        mockMvc.perform(get("/api/v1/health"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("healthy"));
    }
}