package com.focusland.entity;

import com.focusland.enums.PomodoroMode;
import com.focusland.enums.PomodoroStatus;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "pomodoro", indexes = {
        @Index(name = "idx_pomo_user_started", columnList = "userId,startedAt"),
        @Index(name = "idx_pomo_user_status", columnList = "userId,status")
})
public class Pomodoro {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long pomodoroId;
    public Long userId;
    public Long taskId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    public PomodoroMode mode;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    public PomodoroStatus status = PomodoroStatus.RUNNING;

    public int focusDuration;
    public int breakDuration;
    public Integer actualFocusMinutes;
    public int distractionCount = 0;
    public String taskName;
    public boolean rewardClaimed = false;
    public LocalDateTime startedAt = LocalDateTime.now();
    public LocalDateTime endedAt;
    public LocalDateTime createdAt = LocalDateTime.now();
}
