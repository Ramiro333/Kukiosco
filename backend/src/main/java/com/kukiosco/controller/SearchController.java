package com.kukiosco.controller;

import com.kukiosco.service.SearchService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/search")
@CrossOrigin(origins = "*")
public class SearchController {

    private final SearchService searchService;

    public SearchController(SearchService searchService) {
        this.searchService = searchService;
    }

    @GetMapping
    public ResponseEntity<?> globalSearch(@RequestParam String q) {
        try {
            var result = searchService.globalSearch(q);
            return ResponseEntity.ok(Map.of(
                "products", result.products().stream().map(this::productToMap).toList(),
                "categories", result.categories().stream().map(this::categoryToMap).toList()
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/products")
    public ResponseEntity<List<Map<String, Object>>> searchProducts(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) Long categoryId) {
        
        var products = searchService.searchProducts(q, categoryId);
        return ResponseEntity.ok(products.stream().map(this::productToMap).toList());
    }

    private Map<String, Object> productToMap(com.kukiosco.model.Product p) {
        return Map.of(
            "id", p.getId(),
            "name", p.getName(),
            "sku", p.getSku() != null ? p.getSku() : "",
            "salePrice", p.getSalePrice(),
            "stockQuantity", p.getStockQuantity(),
            "categoryName", p.getCategory() != null ? p.getCategory().getName() : ""
        );
    }

    private Map<String, Object> categoryToMap(com.kukiosco.model.Category c) {
        return Map.of(
            "id", c.getId(),
            "name", c.getName(),
            "description", c.getDescription() != null ? c.getDescription() : ""
        );
    }
}