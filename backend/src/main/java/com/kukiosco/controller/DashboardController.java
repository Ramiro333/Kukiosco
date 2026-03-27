package com.kukiosco.controller;

import com.kukiosco.dto.ProductResponse;
import com.kukiosco.dto.SaleResponse;
import com.kukiosco.model.Product;
import com.kukiosco.model.Sale;
import com.kukiosco.repository.ProductRepository;
import com.kukiosco.repository.SaleRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/dashboard")
@CrossOrigin(origins = "*")
public class DashboardController {

    private final SaleRepository saleRepository;
    private final ProductRepository productRepository;

    public DashboardController(SaleRepository saleRepository, ProductRepository productRepository) {
        this.saleRepository = saleRepository;
        this.productRepository = productRepository;
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getStats() {
        Map<String, Object> stats = new HashMap<>();
        
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime startOfDay = now.toLocalDate().atStartOfDay();
        LocalDateTime startOfWeek = now.minusDays(7);
        LocalDateTime startOfMonth = now.withDayOfMonth(1).withHour(0).withMinute(0).withSecond(0);
        
        Long todaySalesCount = saleRepository.countSalesInRange(startOfDay, now);
        Long weekSalesCount = saleRepository.countSalesInRange(startOfWeek, now);
        Long monthSalesCount = saleRepository.countSalesInRange(startOfMonth, now);
        
        BigDecimal todayRevenue = saleRepository.findByDateRange(startOfDay, now).stream()
            .map(Sale::getTotal)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        BigDecimal monthRevenue = saleRepository.findByDateRange(startOfMonth, now).stream()
            .map(Sale::getTotal)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        List<Product> lowStockProducts = productRepository.findLowStockProducts();
        List<Product> outOfStockProducts = productRepository.findOutOfStockProducts();
        
        stats.put("todaySalesCount", todaySalesCount);
        stats.put("weekSalesCount", weekSalesCount);
        stats.put("monthSalesCount", monthSalesCount);
        stats.put("todayRevenue", todayRevenue);
        stats.put("monthRevenue", monthRevenue);
        stats.put("lowStockCount", lowStockProducts.size());
        stats.put("outOfStockCount", outOfStockProducts.size());
        stats.put("totalProducts", productRepository.count());
        
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/recent-sales")
    public ResponseEntity<List<SaleResponse>> getRecentSales() {
        List<SaleResponse> sales = saleRepository.findRecentSales().stream()
            .limit(10)
            .map(SaleResponse::fromEntity)
            .collect(Collectors.toList());
        return ResponseEntity.ok(sales);
    }

    @GetMapping("/low-stock-products")
    public ResponseEntity<List<ProductResponse>> getLowStockProducts() {
        List<ProductResponse> products = productRepository.findLowStockProducts().stream()
            .map(ProductResponse::fromEntity)
            .collect(Collectors.toList());
        return ResponseEntity.ok(products);
    }
}
