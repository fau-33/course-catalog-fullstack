package com.br.cursoapi.exception;

import java.util.UUID;

public class CourseNotFoundException extends RuntimeException {

    public CourseNotFoundException(UUID id) {
        super("Course not found with id: " + id);
    }
}
