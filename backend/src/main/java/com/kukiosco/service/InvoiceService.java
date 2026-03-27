package com.kukiosco.service;

import com.kukiosco.dto.ClientInfo;
import com.kukiosco.model.Invoice;
import com.kukiosco.model.InvoiceType;
import com.kukiosco.model.Sale;
import com.kukiosco.repository.InvoiceRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Optional;

@Service
@Transactional
public class InvoiceService {

    private final InvoiceRepository invoiceRepository;

    public InvoiceService(InvoiceRepository invoiceRepository) {
        this.invoiceRepository = invoiceRepository;
    }

    public Invoice createInvoiceFromSale(Sale sale, ClientInfo clientInfo) {
        Invoice invoice = new Invoice();
        
        invoice.setInvoiceType(InvoiceType.RECEIPT);
        invoice.setDate(sale.getSaleDate());
        invoice.setSale(sale);
        
        if (clientInfo != null) {
            invoice.setClientName(clientInfo.getName());
            invoice.setClientDocument(clientInfo.getDocument());
            invoice.setClientAddress(clientInfo.getAddress());
        }
        
        invoice.setSubtotal(sale.getSubtotal());
        invoice.setTaxRate(sale.getTaxRate());
        invoice.setTaxAmount(sale.getTaxAmount());
        invoice.setTotal(sale.getTotal());
        invoice.setPaymentMethod(sale.getPaymentMethod());
        
        return invoiceRepository.save(invoice);
    }

    public Optional<Invoice> findById(Long id) {
        return invoiceRepository.findById(id);
    }

    public Optional<Invoice> findByInvoiceNumber(String invoiceNumber) {
        return invoiceRepository.findByInvoiceNumber(invoiceNumber);
    }
}
