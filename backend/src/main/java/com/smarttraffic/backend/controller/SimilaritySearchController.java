package com.smarttraffic.backend.controller;

import com.smarttraffic.backend.entity.Violation;
import com.smarttraffic.backend.repository.ViolationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/violations/search")
@CrossOrigin(origins = "*") // Allow all origins for simplicity
public class SimilaritySearchController {

    @Autowired
    private ViolationRepository violationRepository;

    @PostMapping("/similar")
    public List<Violation> findSimilarViolations(@RequestBody List<Double> embedding) {
        // Find top 5 similar violations using L2 distance (Euclidean)
        // Note: Spring Data JPA with pgvector supports this if configured correctly
        // For now, we are relying on custom query in repository
        return violationRepository.findTop5ByEmbeddingOrderByEmbeddingEuclideanDistance(embedding);
    }
    
    @GetMapping("/{id}/similar")
    public List<Violation> findSimilarById(@PathVariable UUID id) {
        Violation v = violationRepository.findById(id).orElseThrow(() -> new RuntimeException("Violation not found"));
        if (v.getEmbedding() == null) {
            throw new RuntimeException("No embedding found for this violation");
        }
        return violationRepository.findTop5ByEmbeddingOrderByEmbeddingEuclideanDistance(v.getEmbedding());
    }
}
