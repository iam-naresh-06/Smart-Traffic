package com.smarttraffic.backend.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.smarttraffic.backend.entity.Violation;
import com.smarttraffic.backend.repository.ViolationRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class KafkaConsumerService {

    @Autowired
    private ViolationRepository violationRepository;

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @KafkaListener(topics = "traffic-violations", groupId = "smart-traffic-group")
    public void listenViolation(String message) {
        log.info("Received Message: " + message);
        try {
            // Assuming message is JSON matching Violation entity
            Violation violation = objectMapper.readValue(message, Violation.class);
            
            // Save to DB
            Violation saved = violationRepository.save(violation);
            
            // Push to Frontend
            messagingTemplate.convertAndSend("/topic/violations", saved);
            
        } catch (Exception e) {
            log.error("Error processing message: {}", message, e);
        }
    }
}
