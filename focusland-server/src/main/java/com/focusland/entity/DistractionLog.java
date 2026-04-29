package com.focusland.entity;

import com.focusland.enums.InterventionLevel;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "distraction_log", indexes = {
        @Index(name = "idx_distraction_user_pomo", columnList = "userId,pomodoroId"),
        @Index(name = "idx_distraction_user_date", columnList = "userId,detectedAt")
})
public class DistractionLog {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long logId;
    public Long userId;
    public Long pomodoroId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    public InterventionLevel interventionLevel;

    @Column(nullable = false, columnDefinition = "TEXT")
    public String aiMessage;

    public String distractionType;
    public LocalDateTime detectedAt = LocalDateTime.now();
}
