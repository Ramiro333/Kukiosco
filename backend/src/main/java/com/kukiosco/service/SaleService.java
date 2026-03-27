package com.kukiosco.service;

import com.kukiosco.dto.SaleRequest;
import com.kukiosco.dto.SaleResponse;
import com.kukiosco.model.*;
import com.kukiosco.repository.ProductRepository;
import com.kukiosco.repository.SaleRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class SaleService {

    private final SaleRepository saleRepository;
    private final ProductRepository productRepository;
    private final InvoiceService invoiceService;
    private final ShiftService shiftService;

    public SaleService(SaleRepository saleRepository, ProductRepository productRepository, 
                       InvoiceService invoiceService, ShiftService shiftService) {
        this.saleRepository = saleRepository;
        this.productRepository = productRepository;
        this.invoiceService = invoiceService;
        this.shiftService = shiftService;
    }

    public SaleResponse createSale(SaleRequest request) {
        Sale sale = new Sale();
        sale.setSaleDate(LocalDateTime.now());
        sale.setPaymentMethod(request.getPaymentMethod());
        
        if (request.getUserId() != null) {
            var shift = shiftService.getOpenShift(request.getUserId());
            if (shift != null) {
                sale.setShift(shift);
            }
        }
        
        List<SaleItem> items = new ArrayList<>();
        BigDecimal subtotal = BigDecimal.ZERO;
        
        for (SaleRequest.SaleItemRequest itemRequest : request.getItems()) {
            Product product = productRepository.findById(itemRequest.getProductId())
                .orElseThrow(() -> new IllegalArgumentException("Product not found: " + itemRequest.getProductId()));
            
            if (product.getStockQuantity() < itemRequest.getQuantity()) {
                throw new IllegalArgumentException("Insufficient stock for product: " + product.getName());
            }
            
            product.setStockQuantity(product.getStockQuantity() - itemRequest.getQuantity());
            productRepository.save(product);
            
            SaleItem item = new SaleItem();
            item.setProduct(product);
            item.setQuantity(itemRequest.getQuantity());
            item.setUnitPrice(product.getSalePrice());
            item.setSale(sale);
            items.add(item);
            
            subtotal = subtotal.add(product.getSalePrice().multiply(BigDecimal.valueOf(itemRequest.getQuantity())));
        }
        
        sale.setItems(items);
        
        BigDecimal taxRate = new BigDecimal("21.00");
        sale.setTaxRate(taxRate);
        sale.setTaxIncluded(true);
        
        BigDecimal taxableAmount = subtotal.divide(BigDecimal.ONE.add(taxRate.divide(BigDecimal.valueOf(100))), 2, RoundingMode.HALF_UP);
        BigDecimal taxAmount = taxableAmount.multiply(taxRate.divide(BigDecimal.valueOf(100))).setScale(2, RoundingMode.HALF_UP);
        
        sale.setSubtotal(subtotal);
        sale.setTaxAmount(taxAmount);
        sale.setTotal(subtotal);
        
        Sale savedSale = saleRepository.save(sale);
        
        if (savedSale.getShift() != null) {
            shiftService.addSaleToShift(savedSale.getShift(), savedSale);
        }
        
        if (request.isGenerateInvoice()) {
            Invoice invoice = invoiceService.createInvoiceFromSale(savedSale, request.getClientInfo());
            savedSale.setInvoice(invoice);
        }
        
        return SaleResponse.fromEntity(savedSale);
    }

    public List<SaleResponse> findAll() {
        return saleRepository.findAll().stream()
            .map(SaleResponse::fromEntity)
            .collect(Collectors.toList());
    }

    public SaleResponse findById(Long id) {
        return saleRepository.findById(id)
            .map(SaleResponse::fromEntity)
            .orElseThrow(() -> new IllegalArgumentException("Sale not found: " + id));
    }

    public List<SaleResponse> findByDateRange(LocalDateTime start, LocalDateTime end) {
        return saleRepository.findByDateRange(start, end).stream()
            .map(SaleResponse::fromEntity)
            .collect(Collectors.toList());
    }
}
