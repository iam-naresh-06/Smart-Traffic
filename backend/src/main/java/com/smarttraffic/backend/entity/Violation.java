package com.smarttraffic.backend.entity;

import jakarta.persistence.*;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Data
@Entity
@Table(name = "violations")
public class Violation {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Enumerated(EnumType.STRING)
    private ViolationType type;

    private String vehicleNumber;

    private String imageUrl; // Evidence
    private String videoUrl;

    private double latitude;
    private double longitude;

    private double confidenceScore; // ML Confidence

    @Column(columnDefinition = "vector(384)") // Using 384 dim (e.g., all-MiniLM-L6-v2)
    private List<Double> embedding;

    @Enumerated(EnumType.STRING)
    private ViolationStatus status = ViolationStatus.PENDING;

    @CreationTimestamp
    private LocalDateTime timestamp;

    public enum ViolationType {
        RED_LIGHT_JUMP,
        WRONG_WAY,
        NO_HELMET,
        NO_SEATBELT,
        OVERSPEEDING
    }

    public enum ViolationStatus {
        PENDING,
        APPROVED,
        REJECTED,
        CHALLAN_GENERATED
    }
}
