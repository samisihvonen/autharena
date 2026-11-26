package com.autharena.api;

import com.autharena.agents.Agent;
import com.autharena.agents.AgentService;
import com.autharena.models.AIModelRepository;
import java.util.List;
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
@RequestMapping("/api/v1/agents")
public class AgentController {

    private final AgentService agentService;
    private final AIModelRepository modelRepository;

    public AgentController(AgentService agentService, AIModelRepository modelRepository) {
        this.agentService = agentService;
        this.modelRepository = modelRepository;
    }

    @GetMapping
    public List<AgentDTO> listAgents() {
        return agentService.listAgents().stream().map(this::toAgentDTO).collect(Collectors.toList());
    }

    @PostMapping
    public AgentDTO createAgent(@RequestBody CreateAgentRequest request) {
        Agent agent = new Agent();
        agent.setAgentId(request.agentId());
        agent.setName(request.name());
        agent.setDescription(request.description());
        agent.setModel(modelRepository.findById(request.modelId())
            .orElseThrow(() -> new IllegalArgumentException("Model not found: " + request.modelId())));
        agent.setSystemPrompt(request.systemPrompt());
        agent.setArchitecture(Agent.Architecture.valueOf(request.architecture()));
        agent.setAvailableTools(request.availableTools());
        agent.setMemoryConfig(request.memoryConfig());
        agent.setPlanningStrategy(request.planningStrategy());
        agent.setMaxExecutionSteps(request.maxExecutionSteps());
        agent.setTimeoutSeconds(request.timeoutSeconds());
        agent.setTemperature(request.temperature());
        agent.setTokenLimit(request.tokenLimit());
        agent.setPermissionProfile(request.permissionProfile());
        agent.setAgentVersion(request.agentVersion());
        agent.setEnabled(request.enabled());
        Agent saved = agentService.createAgent(agent);
        return toAgentDTO(saved);
    }

    @GetMapping("/{id}")
    public AgentDTO getAgent(@PathVariable UUID id) {
        return toAgentDTO(agentService.getAgent(id));
    }

    @PutMapping("/{id}")
    public AgentDTO updateAgent(@PathVariable UUID id, @RequestBody UpdateAgentRequest request) {
        Agent agent = new Agent();
        agent.setAgentId(request.agentId());
        agent.setName(request.name());
        agent.setDescription(request.description());
        agent.setModel(modelRepository.findById(request.modelId())
            .orElseThrow(() -> new IllegalArgumentException("Model not found: " + request.modelId())));
        agent.setSystemPrompt(request.systemPrompt());
        agent.setArchitecture(Agent.Architecture.valueOf(request.architecture()));
        agent.setAvailableTools(request.availableTools());
        agent.setMemoryConfig(request.memoryConfig());
        agent.setPlanningStrategy(request.planningStrategy());
        agent.setMaxExecutionSteps(request.maxExecutionSteps());
        agent.setTimeoutSeconds(request.timeoutSeconds());
        agent.setTemperature(request.temperature());
        agent.setTokenLimit(request.tokenLimit());
        agent.setPermissionProfile(request.permissionProfile());
        agent.setAgentVersion(request.agentVersion());
        agent.setEnabled(request.enabled());
        Agent saved = agentService.updateAgent(id, agent);
        return toAgentDTO(saved);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAgent(@PathVariable UUID id) {
        agentService.deleteAgent(id);
        return ResponseEntity.noContent().build();
    }

    private AgentDTO toAgentDTO(Agent a) {
        return new AgentDTO(a.getId(), a.getAgentId(), a.getName(), a.getDescription(),
            a.getModel().getId(), a.getModel().getDisplayName(), a.getSystemPrompt(),
            a.getArchitecture().name(), a.getAvailableTools(), a.getMemoryConfig(),
            a.getPlanningStrategy(), a.getMaxExecutionSteps(), a.getTimeoutSeconds(),
            a.getTemperature(), a.getTokenLimit(), a.getPermissionProfile(),
            a.getAgentVersion(), a.isEnabled(), a.getCreatedAt());
    }
}
