package com.kukiosco.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "shifts")
public class Shift {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "start_time", nullable = false)
    private LocalDateTime startTime;

    @Column(name = "end_time")
    private LocalDateTime endTime;

    @Column(name = "initial_cash", precision = 10, scale = 2)
    private BigDecimal initialCash = BigDecimal.ZERO;

    @Column(name = "final_cash", precision = 10, scale = 2)
    private BigDecimal finalCash = BigDecimal.ZERO;

    @Column(name = "total_sales", precision = 10, scale = 2)
    private BigDecimal totalSales = BigDecimal.ZERO;

    @Column(name = "total_cash", precision = 10, scale = 2)
    private BigDecimal totalCash = BigDecimal.ZERO;

    @Column(name = "total_debit", precision = 10, scale = 2)
    private BigDecimal totalDebit = BigDecimal.ZERO;

    @Column(name = "total_credit", precision = 10, scale = 2)
    private BigDecimal totalCredit = BigDecimal.ZERO;

    @Column(name = "total_transfer", precision = 10, scale = 2)
    private BigDecimal totalTransfer = BigDecimal.ZERO;

    @Column(name = "total_qr", precision = 10, scale = 2)
    private BigDecimal totalQR = BigDecimal.ZERO;

    @Column
    private Integer totalSalesCount = 0;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ShiftStatus status = ShiftStatus.OPEN;

    @Column(name = "notes", length = 1000)
    private String notes;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        if (startTime == null) {
            startTime = LocalDateTime.now();
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public LocalDateTime getStartTime() { return startTime; }
    public void setStartTime(LocalDateTime startTime) { this.startTime = startTime; }

    public LocalDateTime getEndTime() { return endTime; }
    public void setEndTime(LocalDateTime endTime) { this.endTime = endTime; }

    public BigDecimal getInitialCash() { return initialCash; }
    public void setInitialCash(BigDecimal initialCash) { this.initialCash = initialCash; }

    public BigDecimal getFinalCash() { return finalCash; }
    public void setFinalCash(BigDecimal finalCash) { this.finalCash = finalCash; }

    public BigDecimal getTotalSales() { return totalSales; }
    public void setTotalSales(BigDecimal totalSales) { this.totalSales = totalSales; }

    public BigDecimal getTotalCash() { return totalCash; }
    public void setTotalCash(BigDecimal totalCash) { this.totalCash = totalCash; }

    public BigDecimal getTotalDebit() { return totalDebit; }
    public void setTotalDebit(BigDecimal totalDebit) { this.totalDebit = totalDebit; }

    public BigDecimal getTotalCredit() { return totalCredit; }
    public void setTotalCredit(BigDecimal totalCredit) { this.totalCredit = totalCredit; }

    public BigDecimal getTotalTransfer() { return totalTransfer; }
    public void setTotalTransfer(BigDecimal totalTransfer) { this.totalTransfer = totalTransfer; }

    public BigDecimal getTotalQR() { return totalQR; }
    public void setTotalQR(BigDecimal totalQR) { this.totalQR = totalQR; }

    public Integer getTotalSalesCount() { return totalSalesCount; }
    public void setTotalSalesCount(Integer totalSalesCount) { this.totalSalesCount = totalSalesCount; }

    public ShiftStatus getStatus() { return status; }
    public void setStatus(ShiftStatus status) { this.status = status; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public BigDecimal getExpectedCash() {
        return initialCash.add(totalCash);
    }

    public BigDecimal getDifference() {
        return finalCash.subtract(getExpectedCash());
    }
}