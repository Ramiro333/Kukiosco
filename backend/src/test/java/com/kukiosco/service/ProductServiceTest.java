package com.kukiosco.service;

import com.kukiosco.model.Product;
import com.kukiosco.repository.ProductRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {

    @Mock
    private ProductRepository productRepository;

    @InjectMocks
    private ProductService productService;

    private Product testProduct;

    @BeforeEach
    void setUp() {
        testProduct = new Product();
        testProduct.setId(1L);
        testProduct.setName("Coca Cola 2L");
        testProduct.setSku("COCA002");
        testProduct.setSalePrice(new BigDecimal("1500.00"));
        testProduct.setStockQuantity(50);
        testProduct.setMinStockLevel(10);
        testProduct.setActive(true);
    }

    @Test
    void findAll_ShouldReturnAllProducts() {
        List<Product> products = Arrays.asList(testProduct);
        when(productRepository.findAll()).thenReturn(products);

        List<Product> result = productService.findAll();

        assertEquals(1, result.size());
        assertEquals("Coca Cola 2L", result.get(0).getName());
        verify(productRepository, times(1)).findAll();
    }

    @Test
    void findById_WhenExists_ShouldReturnProduct() {
        when(productRepository.findById(1L)).thenReturn(Optional.of(testProduct));

        Optional<Product> result = productService.findById(1L);

        assertTrue(result.isPresent());
        assertEquals("Coca Cola 2L", result.get().getName());
    }

    @Test
    void findById_WhenNotExists_ShouldReturnEmpty() {
        when(productRepository.findById(99L)).thenReturn(Optional.empty());

        Optional<Product> result = productService.findById(99L);

        assertFalse(result.isPresent());
    }

    @Test
    void save_WithValidProduct_ShouldSave() {
        when(productRepository.save(any(Product.class))).thenReturn(testProduct);

        Product result = productService.save(testProduct);

        assertNotNull(result);
        assertEquals("Coca Cola 2L", result.getName());
        verify(productRepository, times(1)).save(any(Product.class));
    }

    @Test
    void save_WithEmptyName_ShouldThrowException() {
        testProduct.setName("");

        assertThrows(IllegalArgumentException.class, () -> {
            productService.save(testProduct);
        });
    }

    @Test
    void save_WithZeroPrice_ShouldThrowException() {
        testProduct.setSalePrice(BigDecimal.ZERO);

        assertThrows(IllegalArgumentException.class, () -> {
            productService.save(testProduct);
        });
    }

    @Test
    void updateStock_WithSufficientStock_ShouldUpdate() {
        when(productRepository.findById(1L)).thenReturn(Optional.of(testProduct));
        when(productRepository.save(any(Product.class))).thenReturn(testProduct);

        Product result = productService.updateStock(1L, -10);

        assertEquals(40, result.getStockQuantity());
        verify(productRepository, times(1)).save(any(Product.class));
    }

    @Test
    void updateStock_WithInsufficientStock_ShouldThrowException() {
        when(productRepository.findById(1L)).thenReturn(Optional.of(testProduct));

        assertThrows(IllegalArgumentException.class, () -> {
            productService.updateStock(1L, -100);
        });
    }

    @Test
    void deleteById_WhenExists_ShouldSoftDelete() {
        when(productRepository.findById(1L)).thenReturn(Optional.of(testProduct));
        when(productRepository.save(any(Product.class))).thenReturn(testProduct);

        assertDoesNotThrow(() -> {
            productService.deleteById(1L);
        });

        assertFalse(testProduct.isActive());
        verify(productRepository, times(1)).save(any(Product.class));
    }

    @Test
    void deleteById_WhenNotExists_ShouldThrowException() {
        when(productRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(IllegalArgumentException.class, () -> {
            productService.deleteById(99L);
        });
    }

    @Test
    void isLowStock_WhenBelowMin_ShouldReturnTrue() {
        testProduct.setStockQuantity(5);
        testProduct.setMinStockLevel(10);

        assertTrue(testProduct.isLowStock());
    }

    @Test
    void isLowStock_WhenAboveMin_ShouldReturnFalse() {
        testProduct.setStockQuantity(50);

        assertFalse(testProduct.isLowStock());
    }
}
