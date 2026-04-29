package com.focusland.entity;

import com.focusland.enums.TaskLevel;
import com.focusland.enums.TaskStatus;
import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "task", indexes = {
        @Index(name = "idx_task_user_date", columnList = "userId,taskDate"),
        @Index(name = "idx_task_user_level", columnList = "userId,level")
})
public class Task {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long taskId;
    public Long userId;

    @Column(nullable = false, length = 200)
    public String title;

    @Column(columnDefinition = "TEXT")
    public String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    public TaskLevel level = TaskLevel.DAILY;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    public TaskStatus status = TaskStatus.PENDING;

    public Long parentTaskId;
    public LocalDate taskDate;
    public int sortOrder = 0;
    public boolean aiGenerated = false;
    public LocalDateTime createdAt = LocalDateTime.now();
    public LocalDateTime completedAt;
    public LocalDateTime updatedAt = LocalDateTime.now();

    @PreUpdate
    void touch() {
        updatedAt = LocalDateTime.now();
    }
}
