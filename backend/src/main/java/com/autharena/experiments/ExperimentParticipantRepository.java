package com.autharena.experiments;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ExperimentParticipantRepository extends JpaRepository<ExperimentParticipant, java.util.UUID> {
}
