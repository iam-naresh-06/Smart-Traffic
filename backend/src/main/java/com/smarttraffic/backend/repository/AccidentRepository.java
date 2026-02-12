package com.smarttraffic.backend.repository;

import com.smarttraffic.backend.entity.Accident;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface AccidentRepository extends JpaRepository<Accident, UUID> {
}
