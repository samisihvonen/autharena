package com.autharena.agents;

import com.autharena.models.AIModelRepository;
import java.util.List;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class AgentService {

    private final AgentRepository agentRepository;
    private final AIModelRepository modelRepository;

    @Autowired
    public AgentService(AgentRepository agentRepository, AIModelRepository modelRepository) {
        this.agentRepository = agentRepository;
        this.modelRepository = modelRepository;
    }

    public List<Agent> listAgents() {
        return agentRepository.findAll();
    }

    public Agent getAgent(UUID id) {
        return agentRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Agent not found: " + id));
    }

    @Transactional
    public Agent createAgent(Agent agent) {
        if (agentRepository.existsByAgentId(agent.getAgentId())) {
            throw new IllegalArgumentException("Agent already exists: " + agent.getAgentId());
        }
        return agentRepository.save(agent);
    }

    @Transactional
    public Agent updateAgent(UUID id, Agent updates) {
        Agent agent = getAgent(id);
        agent.setAgentId(updates.getAgentId());
        agent.setName(updates.getName());
        agent.setDescription(updates.getDescription());
        agent.setModel(updates.getModel());
        agent.setSystemPrompt(updates.getSystemPrompt());
        agent.setArchitecture(updates.getArchitecture());
        agent.setAvailableTools(updates.getAvailableTools());
        agent.setMemoryConfig(updates.getMemoryConfig());
        agent.setPlanningStrategy(updates.getPlanningStrategy());
        agent.setMaxExecutionSteps(updates.getMaxExecutionSteps());
        agent.setTimeoutSeconds(updates.getTimeoutSeconds());
        agent.setTemperature(updates.getTemperature());
        agent.setTokenLimit(updates.getTokenLimit());
        agent.setPermissionProfile(updates.getPermissionProfile());
        agent.setAgentVersion(updates.getAgentVersion());
        agent.setEnabled(updates.isEnabled());
        return agentRepository.save(agent);
    }

    @Transactional
    public void deleteAgent(UUID id) {
        if (!agentRepository.existsById(id)) {
            throw new IllegalArgumentException("Agent not found: " + id);
        }
        agentRepository.deleteById(id);
    }
}
