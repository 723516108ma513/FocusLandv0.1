package com.focusland.repository;

import com.focusland.entity.DistractionLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDateTime;
import java.util.List;

public interface DistractionLogRepository extends JpaRepository<DistractionLog, Long> {
    List<DistractionLog> findByUserIdAndPomodoroIdOrderByDetectedAtDesc(Long userId, Long pomodoroId);
    List<DistractionLog> findByUserIdAndDetectedAtBetween(Long userId, LocalDateTime start, LocalDateTime end);
}
