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

import java.util.Arrays;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.BDDMockito.given;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(SimilaritySearchController.class)
public class SimilaritySearchControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private ViolationRepository violationRepository;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    public void shouldReturnSimilarViolations() throws Exception {
        Violation v1 = new Violation();
        v1.setId(UUID.randomUUID());
        v1.setVehicleNumber("TN-01-AB-1234");
        List<Double> embedding = Arrays.asList(0.1, 0.2, 0.3);

        given(violationRepository.findTop5ByEmbeddingOrderByEmbeddingEuclideanDistance(anyList()))
                .willReturn(Arrays.asList(v1));

        mockMvc.perform(post("/api/violations/search/similar")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(embedding)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].vehicleNumber").value("TN-01-AB-1234"));
    }

    @Test
    public void shouldReturnSimilarViolationsById() throws Exception {
        UUID id = UUID.randomUUID();
        Violation v1 = new Violation();
        v1.setId(id);
        v1.setVehicleNumber("TN-01-AB-5678");
        v1.setEmbedding(Arrays.asList(0.1, 0.2, 0.3));

        given(violationRepository.findById(id)).willReturn(Optional.of(v1));
        given(violationRepository.findTop5ByEmbeddingOrderByEmbeddingEuclideanDistance(anyList()))
                .willReturn(Arrays.asList(v1));

        mockMvc.perform(get("/api/violations/search/" + id + "/similar"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].vehicleNumber").value("TN-01-AB-5678"));
    }
}
