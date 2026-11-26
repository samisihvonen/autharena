package com.autharena.models;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AIProviderRepository extends JpaRepository<AIProvider, java.util.UUID> {
    AIProvider findByName(String name);
    boolean existsByName(String name);
}
