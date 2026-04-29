package com.focusland.entity;

import com.focusland.enums.GoalLevel;
import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "goal", indexes = @Index(name = "idx_goal_user_level", columnList = "userId,level"))
public class Goal {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long goalId;
    public Long userId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    public GoalLevel level;

    @Column(nullable = false, length = 200)
    public String title;

    @Column(length = 500)
    public String description;

    public int progress = 0;
    public boolean completed = false;
    public LocalDate targetDate;
    public LocalDateTime createdAt = LocalDateTime.now();
    public LocalDateTime updatedAt = LocalDateTime.now();

    @PreUpdate
    void touch() {
        updatedAt = LocalDateTime.now();
    }
}
