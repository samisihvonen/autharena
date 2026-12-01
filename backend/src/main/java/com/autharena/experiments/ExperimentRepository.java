package com.autharena.experiments;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

@Repository
public interface ExperimentRepository extends JpaRepository<Experiment, java.util.UUID> {
    Experiment findByExperimentId(String experimentId);
    boolean existsByExperimentId(String experimentId);

    @Query("SELECT e FROM Experiment e LEFT JOIN FETCH e.participants ORDER BY e.createdAt DESC")
    List<Experiment> findAllByOrderByCreatedAtDesc();

    @Query("SELECT e FROM Experiment e LEFT JOIN FETCH e.participants WHERE e.status = :status ORDER BY e.createdAt ASC")
    List<Experiment> findByStatusWithParticipants(@org.springframework.data.repository.query.Param("status") Experiment.Status status);

    long countByStatus(Experiment.Status status);
}
