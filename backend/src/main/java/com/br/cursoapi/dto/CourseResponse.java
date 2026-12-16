package com.br.cursoapi.dto;

import com.br.cursoapi.domain.Workload;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record CourseResponse(
        UUID id,
        String title,
        String description,
        Workload workload,
        int workloadHours,
        LocalDate startDate,
        boolean active,
        Instant createdAt,
        Instant updatedAt
) {
}
