package com.autharena.models;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AIModelRepository extends JpaRepository<AIModel, java.util.UUID> {
    AIModel findByModelId(String modelId);
    boolean existsByModelId(String modelId);
}
