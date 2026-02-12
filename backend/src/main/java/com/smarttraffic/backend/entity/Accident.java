package com.smarttraffic.backend.entity;

import jakarta.persistence.*;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Entity
@Table(name = "accidents")
public class Accident {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    private double latitude;
    private double longitude;

    @Enumerated(EnumType.STRING)
    private Severity severity;

    private String snapshotUrl;

    private boolean emergencyAlertSent = false;

    @CreationTimestamp
    private LocalDateTime timestamp;

    public enum Severity {
        MINOR,
        MAJOR,
        CRITICAL
    }
}
