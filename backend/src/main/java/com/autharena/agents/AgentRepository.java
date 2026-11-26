package com.autharena.agents;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AgentRepository extends JpaRepository<Agent, java.util.UUID> {
    Agent findByAgentId(String agentId);
    boolean existsByAgentId(String agentId);
}
