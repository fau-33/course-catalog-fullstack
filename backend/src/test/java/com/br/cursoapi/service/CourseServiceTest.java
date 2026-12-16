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
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CourseServiceTest {

    @Mock
    private CourseRepository courseRepository;

    @Spy
    private CourseMapper courseMapper = new CourseMapper();

    @InjectMocks
    private CourseService courseService;

    @Test
    void createShouldSaveAndReturnCourseWhenTitleIsUnique() {
        CreateCourseRequest request = new CreateCourseRequest(
                "  Spring Boot Mastery  ",
                "Build production REST APIs",
                Workload.FORTY_HOURS,
                LocalDate.of(2026, 2, 1)
        );
        when(courseRepository.existsByTitleIgnoreCase("Spring Boot Mastery")).thenReturn(false);
        when(courseRepository.save(any(Course.class))).thenAnswer(invocation -> invocation.getArgument(0));

        CourseResponse response = courseService.create(request);

        assertThat(response.title()).isEqualTo("Spring Boot Mastery");
        assertThat(response.description()).isEqualTo("Build production REST APIs");
        assertThat(response.workload()).isEqualTo(Workload.FORTY_HOURS);
        assertThat(response.workloadHours()).isEqualTo(40);
        assertThat(response.startDate()).isEqualTo(LocalDate.of(2026, 2, 1));
        assertThat(response.active()).isTrue();
        verify(courseRepository).save(any(Course.class));
    }

    @Test
    void createShouldThrowExceptionWhenTitleAlreadyExists() {
        CreateCourseRequest request = new CreateCourseRequest(
                "Spring Boot Mastery",
                "Duplicate course",
                Workload.TWENTY_HOURS,
                LocalDate.of(2026, 3, 1)
        );
        when(courseRepository.existsByTitleIgnoreCase("Spring Boot Mastery")).thenReturn(true);

        assertThatThrownBy(() -> courseService.create(request))
                .isInstanceOf(DuplicateCourseTitleException.class)
                .hasMessageContaining("Spring Boot Mastery");

        verify(courseRepository, never()).save(any(Course.class));
    }

    @Test
    void findByIdShouldReturnCourseWhenFound() {
        UUID id = UUID.randomUUID();
        Course course = new Course(
                "Clean Architecture",
                "Domain-first design",
                Workload.THIRTY_HOURS,
                LocalDate.of(2026, 4, 10)
        );
        when(courseRepository.findById(id)).thenReturn(Optional.of(course));

        CourseResponse response = courseService.findById(id);

        assertThat(response.title()).isEqualTo("Clean Architecture");
        assertThat(response.workload()).isEqualTo(Workload.THIRTY_HOURS);
        assertThat(response.workloadHours()).isEqualTo(30);
    }

    @Test
    void findByIdShouldThrowExceptionWhenNotFound() {
        UUID id = UUID.randomUUID();
        when(courseRepository.findById(id)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> courseService.findById(id))
                .isInstanceOf(CourseNotFoundException.class)
                .hasMessageContaining(id.toString());
    }

    @Test
    void updateShouldModifyAndReturnCourseWhenTitleIsUnique() {
        UUID id = UUID.randomUUID();
        Course existing = new Course(
                "Java Fundamentals",
                "Initial description",
                Workload.TWENTY_HOURS,
                LocalDate.of(2026, 1, 15)
        );
        UpdateCourseRequest request = new UpdateCourseRequest(
                "Java Advanced",
                "Updated description",
                Workload.SIXTY_HOURS,
                LocalDate.of(2026, 5, 1),
                false
        );
        when(courseRepository.findById(id)).thenReturn(Optional.of(existing));
        when(courseRepository.existsByTitleIgnoreCaseAndIdNot("Java Advanced", id)).thenReturn(false);
        when(courseRepository.save(existing)).thenReturn(existing);

        CourseResponse response = courseService.update(id, request);

        assertThat(response.title()).isEqualTo("Java Advanced");
        assertThat(response.description()).isEqualTo("Updated description");
        assertThat(response.workload()).isEqualTo(Workload.SIXTY_HOURS);
        assertThat(response.workloadHours()).isEqualTo(60);
        assertThat(response.startDate()).isEqualTo(LocalDate.of(2026, 5, 1));
        assertThat(response.active()).isFalse();
        verify(courseRepository).save(existing);
    }

    @Test
    void updateShouldThrowExceptionWhenTitleBelongsToAnotherCourse() {
        UUID id = UUID.randomUUID();
        Course existing = new Course(
                "Java Fundamentals",
                "Initial description",
                Workload.TWENTY_HOURS,
                LocalDate.of(2026, 1, 15)
        );
        UpdateCourseRequest request = new UpdateCourseRequest(
                "Spring Boot Mastery",
                "Updated description",
                Workload.FORTY_HOURS,
                LocalDate.of(2026, 5, 1),
                true
        );
        when(courseRepository.findById(id)).thenReturn(Optional.of(existing));
        when(courseRepository.existsByTitleIgnoreCaseAndIdNot("Spring Boot Mastery", id)).thenReturn(true);

        assertThatThrownBy(() -> courseService.update(id, request))
                .isInstanceOf(DuplicateCourseTitleException.class)
                .hasMessageContaining("Spring Boot Mastery");

        verify(courseRepository, never()).save(any(Course.class));
    }

    @Test
    void deactivateShouldSetCourseInactiveAndSave() {
        UUID id = UUID.randomUUID();
        Course existing = new Course(
                "Docker Essentials",
                "Container fundamentals",
                Workload.TWENTY_HOURS,
                LocalDate.of(2026, 6, 1)
        );
        when(courseRepository.findById(id)).thenReturn(Optional.of(existing));
        when(courseRepository.save(existing)).thenReturn(existing);

        courseService.deactivate(id);

        assertThat(existing.isActive()).isFalse();
        verify(courseRepository).save(existing);
    }
}
