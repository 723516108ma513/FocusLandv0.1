package com.focusland.entity;

import com.focusland.enums.MemoryType;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "ai_memory", indexes = {
        @Index(name = "idx_memory_user_type", columnList = "userId,memoryType"),
        @Index(name = "idx_memory_user_importance", columnList = "userId,importance"),
        @Index(name = "idx_memory_user_created", columnList = "userId,createdAt")
})
public class AiMemory {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long memoryId;
    public Long userId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    public MemoryType memoryType;

    @Column(nullable = false, columnDefinition = "TEXT")
    public String content;

    public String context;
    public int importance = 5;
    public int accessCount = 0;
    public LocalDateTime createdAt = LocalDateTime.now();
}
