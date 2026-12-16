package com.br.cursoapi.domain;

public enum Workload {
    TWENTY_HOURS(20),
    THIRTY_HOURS(30),
    FORTY_HOURS(40),
    SIXTY_HOURS(60);

    private final int hours;

    Workload(int hours) {
        this.hours = hours;
    }

    public int getHours() {
        return hours;
    }
}
