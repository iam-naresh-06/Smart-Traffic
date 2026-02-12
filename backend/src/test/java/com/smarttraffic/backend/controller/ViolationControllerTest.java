package com.smarttraffic.backend.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.smarttraffic.backend.entity.Violation;
import com.smarttraffic.backend.repository.ViolationRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(ViolationController.class)
public class ViolationControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private ViolationRepository violationRepository;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    public void shouldReturnAllViolations() throws Exception {
        Violation v1 = new Violation();
        v1.setId(UUID.randomUUID());
        v1.setVehicleNumber("TN-01-AB-1234");
        v1.setType(Violation.ViolationType.OVERSPEEDING);
        v1.setTimestamp(LocalDateTime.now());
        v1.setStatus(Violation.ViolationStatus.PENDING);

        given(violationRepository.findAll()).willReturn(Arrays.asList(v1));

        mockMvc.perform(get("/api/violations"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].vehicleNumber").value("TN-01-AB-1234"));
    }

    @Test
    public void shouldReportViolation() throws Exception {
        Violation v1 = new Violation();
        v1.setVehicleNumber("TN-01-AB-5678");
        v1.setType(Violation.ViolationType.RED_LIGHT_JUMP);
        v1.setStatus(Violation.ViolationStatus.PENDING);

        given(violationRepository.save(any(Violation.class))).willReturn(v1);

        mockMvc.perform(post("/api/violations")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(v1)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.vehicleNumber").value("TN-01-AB-5678"));
    }
}
