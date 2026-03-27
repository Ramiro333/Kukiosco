package com.kukiosco.model;

public enum PaymentStatus {
    PENDING("Pendiente"),
    COMPLETED("Completado"),
    CANCELLED("Cancelado"),
    REFUNDED("Reembolsado");

    private final String displayName;

    PaymentStatus(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }
}
