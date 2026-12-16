package com.br.cursoapi.service;

import com.br.cursoapi.domain.Course;
import com.br.cursoapi.domain.Workload;
import com.br.cursoapi.dto.CourseResponse;
import com.br.cursoapi.dto.CreateCourseRequest;
import com.br.cursoapi.dto.UpdateCourseRequest;
import com.br.cursoapi.exception.CourseNotFoundException;
import com.br.cursoapi.exception.DuplicateCourseTitleException;
import com.br.cursoapi.mapper.CourseMapper;
import com.br.cursoapi.repository.CourseRepository;
import com.br.cursoapi.repository.CourseSpecifications;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class CourseService {

    private final CourseRepository courseRepository;
    private final CourseMapper courseMapper;

    public CourseService(CourseRepository courseRepository, CourseMapper courseMapper) {
        this.courseRepository = courseRepository;
        this.courseMapper = courseMapper;
    }

    @Transactional
    public CourseResponse create(CreateCourseRequest request) {
        String normalizedTitle = request.title().trim();
        if (courseRepository.existsByTitleIgnoreCase(normalizedTitle)) {
            throw new DuplicateCourseTitleException(normalizedTitle);
        }

        Course course = courseMapper.toEntity(request);
        Course savedCourse = courseRepository.save(course);
        return courseMapper.toResponse(savedCourse);
    }

    public Page<CourseResponse> findAll(String search, Workload workload, Boolean active, Pageable pageable) {
        Specification<Course> specification = CourseSpecifications.withFilters(search, workload, active);
        return courseRepository.findAll(specification, pageable)
                .map(courseMapper::toResponse);
    }

    public CourseResponse findById(UUID id) {
        Course course = getCourseOrThrow(id);
        return courseMapper.toResponse(course);
    }

    @Transactional
    public CourseResponse update(UUID id, UpdateCourseRequest request) {
        Course course = getCourseOrThrow(id);

        String normalizedTitle = request.title().trim();
        if (courseRepository.existsByTitleIgnoreCaseAndIdNot(normalizedTitle, id)) {
            throw new DuplicateCourseTitleException(normalizedTitle);
        }

        courseMapper.updateEntity(course, request);
        Course updatedCourse = courseRepository.save(course);
        return courseMapper.toResponse(updatedCourse);
    }

    @Transactional
    public void deactivate(UUID id) {
        Course course = getCourseOrThrow(id);
        course.deactivate();
        courseRepository.save(course);
    }

    private Course getCourseOrThrow(UUID id) {
        return courseRepository.findById(id)
                .orElseThrow(() -> new CourseNotFoundException(id));
    }
}
