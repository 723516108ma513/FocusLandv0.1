package com.focusland.repository;

import com.focusland.entity.CheckInLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface CheckInLogRepository extends JpaRepository<CheckInLog, Long> {
    List<CheckInLog> findByUserIdAndCheckinDateBetweenOrderByCheckinDateAsc(Long userId, LocalDate start, LocalDate end);
    Optional<CheckInLog> findByUserIdAndCheckinDate(Long userId, LocalDate checkinDate);
}
