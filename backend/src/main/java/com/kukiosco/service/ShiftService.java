package com.kukiosco.service;

import com.kukiosco.model.*;
import com.kukiosco.repository.SaleRepository;
import com.kukiosco.repository.ShiftRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
@Transactional
public class ShiftService {

    private final ShiftRepository shiftRepository;
    private final SaleRepository saleRepository;
    private final UserService userService;

    public ShiftService(ShiftRepository shiftRepository, SaleRepository saleRepository, UserService userService) {
        this.shiftRepository = shiftRepository;
        this.saleRepository = saleRepository;
        this.userService = userService;
    }

    public Shift openShift(Long userId, BigDecimal initialCash) {
        Optional<Shift> openShift = shiftRepository.findOpenShiftByUser(userId, ShiftStatus.OPEN);
        if (openShift.isPresent()) {
            throw new IllegalArgumentException("Ya existe un turno abierto");
        }

        User user = userService.findById(userId)
            .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado"));

        Shift shift = new Shift();
        shift.setUser(user);
        shift.setStartTime(LocalDateTime.now());
        shift.setInitialCash(initialCash);
        shift.setStatus(ShiftStatus.OPEN);
        shift.setTotalSales(BigDecimal.ZERO);
        shift.setTotalCash(BigDecimal.ZERO);
        shift.setTotalDebit(BigDecimal.ZERO);
        shift.setTotalCredit(BigDecimal.ZERO);
        shift.setTotalTransfer(BigDecimal.ZERO);
        shift.setTotalQR(BigDecimal.ZERO);
        shift.setTotalSalesCount(0);

        return shiftRepository.save(shift);
    }

    public Shift closeShift(Long shiftId, BigDecimal finalCash, String notes) {
        Shift shift = shiftRepository.findById(shiftId)
            .orElseThrow(() -> new IllegalArgumentException("Turno no encontrado"));

        if (shift.getStatus() == ShiftStatus.CLOSED) {
            throw new IllegalArgumentException("El turno ya está cerrado");
        }

        calculateShiftTotals(shift);
        shift.setEndTime(LocalDateTime.now());
        shift.setFinalCash(finalCash);
        shift.setNotes(notes);
        shift.setStatus(ShiftStatus.CLOSED);

        return shiftRepository.save(shift);
    }

    public Shift getOpenShift(Long userId) {
        return shiftRepository.findOpenShiftByUser(userId, ShiftStatus.OPEN).orElse(null);
    }

    public Optional<Shift> findById(Long id) {
        return shiftRepository.findById(id);
    }

    public List<Shift> findAll() {
        return shiftRepository.findAll();
    }

    public List<Shift> findByDateRange(LocalDateTime start, LocalDateTime end) {
        return shiftRepository.findByDateRange(start, end);
    }

    public void addSaleToShift(Shift shift, Sale sale) {
        BigDecimal amount = sale.getTotal();
        shift.setTotalSales(shift.getTotalSales().add(amount));
        shift.setTotalSalesCount(shift.getTotalSalesCount() + 1);

        switch (sale.getPaymentMethod()) {
            case CASH -> shift.setTotalCash(shift.getTotalCash().add(amount));
            case DEBIT -> shift.setTotalDebit(shift.getTotalDebit().add(amount));
            case CREDIT -> shift.setTotalCredit(shift.getTotalCredit().add(amount));
            case TRANSFER -> shift.setTotalTransfer(shift.getTotalTransfer().add(amount));
            case QR -> shift.setTotalQR(shift.getTotalQR().add(amount));
        }

        shiftRepository.save(shift);
    }

    private void calculateShiftTotals(Shift shift) {
        List<Sale> sales = saleRepository.findByShiftId(shift.getId());
        
        BigDecimal totalSales = BigDecimal.ZERO;
        BigDecimal totalCash = BigDecimal.ZERO;
        BigDecimal totalDebit = BigDecimal.ZERO;
        BigDecimal totalCredit = BigDecimal.ZERO;
        BigDecimal totalTransfer = BigDecimal.ZERO;
        BigDecimal totalQR = BigDecimal.ZERO;
        int count = 0;

        for (Sale sale : sales) {
            if (sale.getPaymentStatus() == PaymentStatus.COMPLETED) {
                totalSales = totalSales.add(sale.getTotal());
                count++;
                
                switch (sale.getPaymentMethod()) {
                    case CASH -> totalCash = totalCash.add(sale.getTotal());
                    case DEBIT -> totalDebit = totalDebit.add(sale.getTotal());
                    case CREDIT -> totalCredit = totalCredit.add(sale.getTotal());
                    case TRANSFER -> totalTransfer = totalTransfer.add(sale.getTotal());
                    case QR -> totalQR = totalQR.add(sale.getTotal());
                }
            }
        }

        shift.setTotalSales(totalSales);
        shift.setTotalSalesCount(count);
        shift.setTotalCash(totalCash);
        shift.setTotalDebit(totalDebit);
        shift.setTotalCredit(totalCredit);
        shift.setTotalTransfer(totalTransfer);
        shift.setTotalQR(totalQR);
    }

    public Map<String, Object> getShiftReport(Long shiftId) {
        Shift shift = shiftRepository.findById(shiftId)
            .orElseThrow(() -> new IllegalArgumentException("Turno no encontrado"));

        calculateShiftTotals(shift);
        
        List<Sale> sales = saleRepository.findByShiftId(shiftId);
        
        Map<String, Object> report = new HashMap<>();
        report.put("shiftId", shift.getId());
        report.put("userName", shift.getUser().getName());
        report.put("startTime", shift.getStartTime());
        report.put("endTime", shift.getEndTime());
        report.put("initialCash", shift.getInitialCash());
        report.put("finalCash", shift.getFinalCash());
        report.put("expectedCash", shift.getExpectedCash());
        report.put("difference", shift.getDifference());
        
        Map<String, BigDecimal> byMethod = new HashMap<>();
        byMethod.put("CASH", shift.getTotalCash());
        byMethod.put("DEBIT", shift.getTotalDebit());
        byMethod.put("CREDIT", shift.getTotalCredit());
        byMethod.put("TRANSFER", shift.getTotalTransfer());
        byMethod.put("QR", shift.getTotalQR());
        report.put("byPaymentMethod", byMethod);
        
        report.put("totalSales", shift.getTotalSales());
        report.put("totalSalesCount", shift.getTotalSalesCount());
        report.put("sales", sales.stream().map(this::saleToMap).toList());
        
        return report;
    }

    private Map<String, Object> saleToMap(Sale sale) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", sale.getId());
        map.put("date", sale.getSaleDate());
        map.put("total", sale.getTotal());
        map.put("paymentMethod", sale.getPaymentMethod().name());
        map.put("itemsCount", sale.getItems().size());
        return map;
    }
}