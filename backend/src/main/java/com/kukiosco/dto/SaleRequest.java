package com.kukiosco.dto;

import com.kukiosco.model.PaymentMethod;

import java.util.List;

public class SaleRequest {
    
    private List<SaleItemRequest> items;
    private PaymentMethod paymentMethod;
    private boolean generateInvoice;
    private ClientInfo clientInfo;
    private Long userId;

    public List<SaleItemRequest> getItems() { return items; }
    public void setItems(List<SaleItemRequest> items) { this.items = items; }

    public PaymentMethod getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(PaymentMethod paymentMethod) { this.paymentMethod = paymentMethod; }

    public boolean isGenerateInvoice() { return generateInvoice; }
    public void setGenerateInvoice(boolean generateInvoice) { this.generateInvoice = generateInvoice; }

    public ClientInfo getClientInfo() { return clientInfo; }
    public void setClientInfo(ClientInfo clientInfo) { this.clientInfo = clientInfo; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public static class SaleItemRequest {
        private Long productId;
        private Integer quantity;

        public Long getProductId() { return productId; }
        public void setProductId(Long productId) { this.productId = productId; }

        public Integer getQuantity() { return quantity; }
        public void setQuantity(Integer quantity) { this.quantity = quantity; }
    }
}
