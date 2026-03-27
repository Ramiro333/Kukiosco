package com.kukiosco.model;

public enum ShiftStatus {
    OPEN("Abierto"),
    CLOSED("Cerrado"),
    CANCELLED("Cancelado");

    private final String displayName;

    ShiftStatus(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }
}