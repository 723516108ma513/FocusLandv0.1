package com.focusland.repository;

import com.focusland.entity.Pomodoro;
import com.focusland.enums.PomodoroStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDateTime;
import java.util.List;

public interface PomodoroRepository extends JpaRepository<Pomodoro, Long> {
    List<Pomodoro> findTop50ByUserIdOrderByStartedAtDesc(Long userId);
    List<Pomodoro> findByUserIdAndStartedAtBetween(Long userId, LocalDateTime start, LocalDateTime end);
    List<Pomodoro> findByUserIdAndStatusIn(Long userId, List<PomodoroStatus> statuses);
}
