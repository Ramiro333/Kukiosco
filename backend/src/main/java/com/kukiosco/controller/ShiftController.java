package com.kukiosco.controller;

import com.kukiosco.model.Shift;
import com.kukiosco.service.ShiftService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/shifts")
@CrossOrigin(origins = "*")
public class ShiftController {

    private final ShiftService shiftService;

    public ShiftController(ShiftService shiftService) {
        this.shiftService = shiftService;
    }

    @PostMapping("/open")
    public ResponseEntity<?> openShift(@RequestBody Map<String, Object> request) {
        try {
            Long userId = Long.valueOf(request.get("userId").toString());
            BigDecimal initialCash = new BigDecimal(request.get("initialCash").toString());
            Shift shift = shiftService.openShift(userId, initialCash);
            return ResponseEntity.ok(shift);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/{id}/close")
    public ResponseEntity<?> closeShift(@PathVariable Long id, @RequestBody Map<String, Object> request) {
        try {
            BigDecimal finalCash = new BigDecimal(request.get("finalCash").toString());
            String notes = (String) request.getOrDefault("notes", "");
            Shift shift = shiftService.closeShift(id, finalCash, notes);
            return ResponseEntity.ok(shift);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/open/{userId}")
    public ResponseEntity<Shift> getOpenShift(@PathVariable Long userId) {
        Shift shift = shiftService.getOpenShift(userId);
        if (shift == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(shift);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Shift> getShiftById(@PathVariable Long id) {
        return shiftService.findById(id)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping
    public ResponseEntity<List<Shift>> getAllShifts() {
        return ResponseEntity.ok(shiftService.findAll());
    }

    @GetMapping("/{id}/report")
    public ResponseEntity<Map<String, Object>> getShiftReport(@PathVariable Long id) {
        try {
            Map<String, Object> report = shiftService.getShiftReport(id);
            return ResponseEntity.ok(report);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/report/today")
    public ResponseEntity<Map<String, Object>> getTodayReport() {
        var now = java.time.LocalDateTime.now();
        var startOfDay = now.toLocalDate().atStartOfDay();
        
        List<Shift> shifts = shiftService.findByDateRange(startOfDay, now);
        
        BigDecimal totalRevenue = BigDecimal.ZERO;
        int totalSales = 0;
        
        for (Shift shift : shifts) {
            if (shift.getStatus() == com.kukiosco.model.ShiftStatus.CLOSED) {
                totalRevenue = totalRevenue.add(shift.getTotalSales());
                totalSales += shift.getTotalSalesCount();
            }
        }
        
        return ResponseEntity.ok(Map.of(
            "totalRevenue", totalRevenue,
            "totalSales", totalSales,
            "shiftsCount", shifts.size()
        ));
    }
}