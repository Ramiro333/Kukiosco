package com.kukiosco.service;

import com.kukiosco.dto.ProductRequest;
import com.kukiosco.model.Category;
import com.kukiosco.model.Provider;
import com.kukiosco.model.Product;
import com.kukiosco.repository.CategoryRepository;
import com.kukiosco.repository.ProviderRepository;
import com.kukiosco.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class ProductService {

    private final ProductRepository productRepository;
    private final ProviderRepository providerRepository;
    private final CategoryRepository categoryRepository;

    public ProductService(ProductRepository productRepository, 
                          ProviderRepository providerRepository,
                          CategoryRepository categoryRepository) {
        this.productRepository = productRepository;
        this.providerRepository = providerRepository;
        this.categoryRepository = categoryRepository;
    }

    public List<Product> findAll() {
        return productRepository.findAll();
    }

    public Optional<Product> findById(Long id) {
        return productRepository.findById(id);
    }

    public Product save(Product product) {
        validateProduct(product);
        return productRepository.save(product);
    }

    public Product saveFromRequest(ProductRequest request) {
        Product product = new Product();
        product.setName(request.getName());
        product.setSku(request.getSku());
        product.setBarCode(request.getBarCode());
        product.setSalePrice(request.getSalePrice());
        product.setPurchasePrice(request.getPurchasePrice());
        product.setStockQuantity(request.getStockQuantity());
        product.setMinStockLevel(request.getMinStockLevel());
        product.setTaxIncluded(request.getTaxIncluded() != null ? request.getTaxIncluded() : true);
        product.setDescription(request.getDescription());
        
        if (request.getProviderId() != null) {
            Provider provider = providerRepository.findById(request.getProviderId())
                .orElseThrow(() -> new IllegalArgumentException("Provider not found: " + request.getProviderId()));
            product.setProvider(provider);
        }
        
        if (request.getCategoryId() != null) {
            Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new IllegalArgumentException("Category not found: " + request.getCategoryId()));
            product.setCategory(category);
        }
        
        validateProduct(product);
        return productRepository.save(product);
    }

    public Product updateFromRequest(Long id, ProductRequest request) {
        Product product = productRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Product not found: " + id));
        
        product.setName(request.getName());
        product.setSku(request.getSku());
        product.setBarCode(request.getBarCode());
        product.setSalePrice(request.getSalePrice());
        product.setPurchasePrice(request.getPurchasePrice());
        product.setStockQuantity(request.getStockQuantity());
        product.setMinStockLevel(request.getMinStockLevel());
        product.setTaxIncluded(request.getTaxIncluded() != null ? request.getTaxIncluded() : true);
        product.setDescription(request.getDescription());
        
        if (request.getProviderId() != null && request.getProviderId() > 0) {
            Provider provider = providerRepository.findById(request.getProviderId())
                .orElseThrow(() -> new IllegalArgumentException("Provider not found: " + request.getProviderId()));
            product.setProvider(provider);
        } else {
            product.setProvider(null);
        }
        
        if (request.getCategoryId() != null && request.getCategoryId() > 0) {
            Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new IllegalArgumentException("Category not found: " + request.getCategoryId()));
            product.setCategory(category);
        } else {
            product.setCategory(null);
        }
        
        validateProduct(product);
        return productRepository.save(product);
    }

    public void deleteById(Long id) {
        Product product = productRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Product not found with id: " + id));
        
        product.setActive(false);
        productRepository.save(product);
    }

    public Product activate(Long id) {
        Product product = productRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Product not found with id: " + id));
        
        product.setActive(true);
        return productRepository.save(product);
    }

    public List<Product> findActiveProducts() {
        return productRepository.findByActiveTrue();
    }

    public List<Product> findLowStockProducts() {
        return productRepository.findLowStockProducts();
    }

    public List<Product> findOutOfStockProducts() {
        return productRepository.findOutOfStockProducts();
    }

    public Product updateStock(Long productId, Integer quantityChange) {
        Product product = productRepository.findById(productId)
            .orElseThrow(() -> new IllegalArgumentException("Product not found"));
        
        int newStock = product.getStockQuantity() + quantityChange;
        if (newStock < 0) {
            throw new IllegalArgumentException("Insufficient stock. Available: " + product.getStockQuantity());
        }
        
        product.setStockQuantity(newStock);
        return productRepository.save(product);
    }

    private void validateProduct(Product product) {
        if (product.getName() == null || product.getName().trim().isEmpty()) {
            throw new IllegalArgumentException("Product name cannot be empty");
        }
        if (product.getSalePrice() == null || product.getSalePrice().signum() <= 0) {
            throw new IllegalArgumentException("Sale price must be greater than zero");
        }
    }
}
