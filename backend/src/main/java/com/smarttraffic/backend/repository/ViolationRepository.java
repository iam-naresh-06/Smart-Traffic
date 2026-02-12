package com.smarttraffic.backend.repository;

import com.smarttraffic.backend.entity.Violation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ViolationRepository extends JpaRepository<Violation, UUID> {

    @Query(value = "SELECT * FROM violations ORDER BY embedding <-> cast(:embedding as vector) LIMIT 5", nativeQuery = true)
    List<Violation> findTop5ByEmbeddingOrderByEmbeddingEuclideanDistance(@Param("embedding") List<Double> embedding);
    List<Violation> findByStatus(Violation.ViolationStatus status);
}
