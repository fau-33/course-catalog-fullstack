package com.br.cursoapi.controller;

import com.br.cursoapi.config.WebConfig;
import com.br.cursoapi.domain.Workload;
import com.br.cursoapi.dto.CourseResponse;
import com.br.cursoapi.dto.CreateCourseRequest;
import com.br.cursoapi.exception.CourseNotFoundException;
import com.br.cursoapi.exception.DuplicateCourseTitleException;
import com.br.cursoapi.exception.GlobalExceptionHandler;
import com.br.cursoapi.service.CourseService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import static org.hamcrest.Matchers.endsWith;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(CourseController.class)
@Import({GlobalExceptionHandler.class, WebConfig.class})
class CourseControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private CourseService courseService;

    @Test
    void createShouldReturn201WithLocationHeaderAndBody() throws Exception {
        UUID id = UUID.randomUUID();
        Instant now = Instant.parse("2026-02-01T10:00:00Z");
        CourseResponse response = new CourseResponse(
                id,
                "Spring Boot Mastery",
                "Production APIs with Spring Boot 4",
                Workload.FORTY_HOURS,
                40,
                LocalDate.of(2026, 3, 15),
                true,
                now,
                now
        );
        when(courseService.create(any(CreateCourseRequest.class))).thenReturn(response);

        String payload = """
                {
                  "title": "Spring Boot Mastery",
                  "description": "Production APIs with Spring Boot 4",
                  "workload": "FORTY_HOURS",
                  "startDate": "2026-03-15"
                }
                """;

        mockMvc.perform(post("/api/v1/courses")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", endsWith("/api/v1/courses/" + id)))
                .andExpect(jsonPath("$.id").value(id.toString()))
                .andExpect(jsonPath("$.title").value("Spring Boot Mastery"))
                .andExpect(jsonPath("$.workload").value("FORTY_HOURS"))
                .andExpect(jsonPath("$.workloadHours").value(40))
                .andExpect(jsonPath("$.active").value(true));
    }

    @Test
    void createShouldReturn400ProblemDetailWithFieldErrorsWhenPayloadIsInvalid() throws Exception {
        String payload = """
                {
                  "title": "ab",
                  "workload": null,
                  "startDate": null
                }
                """;

        mockMvc.perform(post("/api/v1/courses")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.title").value("Validation Failed"))
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.timestamp").exists())
                .andExpect(jsonPath("$.fieldErrors.title").exists())
                .andExpect(jsonPath("$.fieldErrors.workload").exists())
                .andExpect(jsonPath("$.fieldErrors.startDate").exists());
    }

    @Test
    void createShouldReturn409ProblemDetailWhenTitleIsDuplicated() throws Exception {
        when(courseService.create(any(CreateCourseRequest.class)))
                .thenThrow(new DuplicateCourseTitleException("Spring Boot Mastery"));

        String payload = """
                {
                  "title": "Spring Boot Mastery",
                  "description": "Duplicate title test",
                  "workload": "TWENTY_HOURS",
                  "startDate": "2026-03-15"
                }
                """;

        mockMvc.perform(post("/api/v1/courses")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.title").value("Duplicate Course Title"))
                .andExpect(jsonPath("$.status").value(409))
                .andExpect(jsonPath("$.detail").value("A course with title 'Spring Boot Mastery' already exists"))
                .andExpect(jsonPath("$.timestamp").exists());
    }

    @Test
    void findByIdShouldReturn404ProblemDetailWhenCourseDoesNotExist() throws Exception {
        UUID id = UUID.randomUUID();
        when(courseService.findById(id)).thenThrow(new CourseNotFoundException(id));

        mockMvc.perform(get("/api/v1/courses/{id}", id))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.title").value("Course Not Found"))
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.detail").value("Course not found with id: " + id))
                .andExpect(jsonPath("$.timestamp").exists());
    }

    @Test
    void findAllShouldReturn200WithPaginatedCourses() throws Exception {
        UUID id = UUID.randomUUID();
        Instant now = Instant.parse("2026-02-01T10:00:00Z");
        CourseResponse course = new CourseResponse(
                id,
                "React with TypeScript",
                "Frontend fundamentals",
                Workload.THIRTY_HOURS,
                30,
                LocalDate.of(2026, 4, 1),
                true,
                now,
                now
        );
        Page<CourseResponse> page = new PageImpl<>(List.of(course), PageRequest.of(0, 10), 1);
        when(courseService.findAll(isNull(), eq(Workload.THIRTY_HOURS), eq(true), any(Pageable.class)))
                .thenReturn(page);

        mockMvc.perform(get("/api/v1/courses")
                        .param("workload", "THIRTY_HOURS")
                        .param("active", "true"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].id").value(id.toString()))
                .andExpect(jsonPath("$.content[0].title").value("React with TypeScript"))
                .andExpect(jsonPath("$.content[0].workloadHours").value(30))
                .andExpect(jsonPath("$.page.size").value(10))
                .andExpect(jsonPath("$.page.number").value(0))
                .andExpect(jsonPath("$.page.totalElements").value(1))
                .andExpect(jsonPath("$.page.totalPages").value(1));
    }

    @Test
    void deactivateShouldReturn204NoContent() throws Exception {
        UUID id = UUID.randomUUID();
        doNothing().when(courseService).deactivate(id);

        mockMvc.perform(delete("/api/v1/courses/{id}", id))
                .andExpect(status().isNoContent());

        verify(courseService).deactivate(id);
    }
}
