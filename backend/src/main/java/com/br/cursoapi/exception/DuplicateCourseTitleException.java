package com.br.cursoapi.exception;

public class DuplicateCourseTitleException extends RuntimeException {

    public DuplicateCourseTitleException(String title) {
        super("A course with title '" + title + "' already exists");
    }
}
