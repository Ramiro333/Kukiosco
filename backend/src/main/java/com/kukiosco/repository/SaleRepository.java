package com.kukiosco.repository;

import com.kukiosco.model.Sale;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface SaleRepository extends JpaRepository<Sale, Long> {
    
    @Query("SELECT s FROM Sale s WHERE s.saleDate BETWEEN :start AND :end")
    List<Sale> findByDateRange(LocalDateTime start, LocalDateTime end);
    
    @Query("SELECT s FROM Sale s ORDER BY s.saleDate DESC")
    List<Sale> findRecentSales();
    
    @Query("SELECT COUNT(s) FROM Sale s WHERE s.saleDate BETWEEN :start AND :end")
    Long countSalesInRange(LocalDateTime start, LocalDateTime end);

    @Query("SELECT s FROM Sale s WHERE s.shift.id = :shiftId")
    List<Sale> findByShiftId(Long shiftId);
}
