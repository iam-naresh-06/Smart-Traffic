package com.smarttraffic.backend.controller;

import com.smarttraffic.backend.entity.Violation;
import com.smarttraffic.backend.repository.ViolationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/violations")
@CrossOrigin(origins = "*") // Allow all for dev
public class ViolationController {

    @Autowired
    private ViolationRepository violationRepository;

    @GetMapping
    public List<Violation> getAllViolations() {
        return violationRepository.findAll();
    }

    @PostMapping
    public Violation reportViolation(@RequestBody Violation violation) {
        return violationRepository.save(violation);
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<Violation> updateStatus(@PathVariable UUID id, @RequestParam Violation.ViolationStatus status) {
        return violationRepository.findById(id)
                .map(violation -> {
                    violation.setStatus(status);
                    return ResponseEntity.ok(violationRepository.save(violation));
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
