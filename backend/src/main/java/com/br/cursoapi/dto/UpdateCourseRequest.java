package com.br.cursoapi.dto;

import com.br.cursoapi.domain.Workload;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record UpdateCourseRequest(
        @NotBlank(message = "Title is required")
        @Size(min = 3, max = 120, message = "Title must be between 3 and 120 characters")
        String title,

        @Size(max = 500, message = "Description must be at most 500 characters")
        String description,

        @NotNull(message = "Workload is required")
        Workload workload,

        @NotNull(message = "Start date is required")
        LocalDate startDate,

        @NotNull(message = "Active status is required")
        Boolean active
) {
}
