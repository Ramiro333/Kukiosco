package com.kukiosco.model;

public enum InvoiceType {
    INVOICE_A("Factura A"),
    INVOICE_B("Factura B"),
    RECEIPT("Recibo"),
    CREDIT_NOTE("Nota de Crédito"),
    DEBIT_NOTE("Nota de Débito");

    private final String displayName;

    InvoiceType(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }
}
