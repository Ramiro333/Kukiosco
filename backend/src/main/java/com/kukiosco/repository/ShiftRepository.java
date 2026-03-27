package com.kukiosco.repository;

import com.kukiosco.model.Shift;
import com.kukiosco.model.ShiftStatus;
import com.kukiosco.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface ShiftRepository extends JpaRepository<Shift, Long> {

    Optional<Shift> findByUserAndStatus(User user, ShiftStatus status);

    Optional<Shift> findByStatus(ShiftStatus status);

    @Query("SELECT s FROM Shift s WHERE s.startTime BETWEEN :start AND :end")
    List<Shift> findByDateRange(LocalDateTime start, LocalDateTime end);

    @Query("SELECT s FROM Shift s WHERE s.user.id = :userId AND s.status = :status")
    Optional<Shift> findOpenShiftByUser(Long userId, ShiftStatus status);
}