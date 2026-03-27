package com.kukiosco.service;

import com.kukiosco.model.Category;
import com.kukiosco.model.Product;
import com.kukiosco.repository.CategoryRepository;
import com.kukiosco.repository.ProductRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class SearchService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    public SearchService(ProductRepository productRepository, CategoryRepository categoryRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
    }

    public SearchResult globalSearch(String query) {
        if (query == null || query.trim().isEmpty()) {
            return new SearchResult(List.of(), List.of());
        }

        String searchTerm = "%" + query.toLowerCase() + "%";

        List<Product> products = productRepository.findAll().stream()
            .filter(p -> p.isActive() && (
                (p.getName() != null && p.getName().toLowerCase().contains(query.toLowerCase())) ||
                (p.getSku() != null && p.getSku().toLowerCase().contains(query.toLowerCase())) ||
                (p.getBarCode() != null && p.getBarCode().contains(query))
            ))
            .limit(20)
            .collect(Collectors.toList());

        List<Category> categories = categoryRepository.findAll().stream()
            .filter(c -> c.getName().toLowerCase().contains(query.toLowerCase()))
            .limit(10)
            .collect(Collectors.toList());

        return new SearchResult(products, categories);
    }

    public List<Product> searchProducts(String query, Long categoryId) {
        List<Product> products = productRepository.findByActiveTrue();

        return products.stream()
            .filter(p -> {
                boolean matchesQuery = query == null || query.isEmpty() ||
                    p.getName().toLowerCase().contains(query.toLowerCase()) ||
                    (p.getSku() != null && p.getSku().toLowerCase().contains(query.toLowerCase()));
                
                boolean matchesCategory = categoryId == null || 
                    (p.getCategory() != null && p.getCategory().getId().equals(categoryId));
                
                return matchesQuery && matchesCategory;
            })
            .collect(Collectors.toList());
    }

    public record SearchResult(List<Product> products, List<Category> categories) {}
}