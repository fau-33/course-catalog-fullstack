package com.br.cursoapi.mapper;

import com.br.cursoapi.domain.Course;
import com.br.cursoapi.dto.CourseResponse;
import com.br.cursoapi.dto.CreateCourseRequest;
import com.br.cursoapi.dto.UpdateCourseRequest;
import org.springframework.stereotype.Component;

@Component
public class CourseMapper {

    public Course toEntity(CreateCourseRequest request) {
        return new Course(
                normalizeTitle(request.title()),
                normalizeDescription(request.description()),
                request.workload(),
                request.startDate()
        );
    }

    public void updateEntity(Course course, UpdateCourseRequest request) {
        course.updateDetails(
                normalizeTitle(request.title()),
                normalizeDescription(request.description()),
                request.workload(),
                request.startDate()
        );
        if (Boolean.TRUE.equals(request.active())) {
            course.activate();
        } else {
            course.deactivate();
        }
    }

    public CourseResponse toResponse(Course course) {
        int workloadHours = course.getWorkload() != null ? course.getWorkload().getHours() : 0;
        return new CourseResponse(
                course.getId(),
                course.getTitle(),
                course.getDescription(),
                course.getWorkload(),
                workloadHours,
                course.getStartDate(),
                course.isActive(),
                course.getCreatedAt(),
                course.getUpdatedAt()
        );
    }

    private String normalizeTitle(String title) {
        return title != null ? title.trim() : null;
    }

    private String normalizeDescription(String description) {
        return description != null ? description.trim() : null;
    }
}
