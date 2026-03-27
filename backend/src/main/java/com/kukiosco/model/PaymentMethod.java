package com.kukiosco.model;

public enum PaymentMethod {
    CASH("Efectivo"),
    DEBIT("Tarjeta de Débito"),
    CREDIT("Tarjeta de Crédito"),
    TRANSFER("Transferencia"),
    QR("Pago QR");

    private final String displayName;

    PaymentMethod(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }
}
