package com.focusland.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "user_note", indexes = @Index(name = "idx_note_user_date", columnList = "userId,noteDate"))
public class UserNote {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long noteId;
    public Long userId;

    @Column(nullable = false, length = 30)
    public String noteType;

    @Column(nullable = false, columnDefinition = "TEXT")
    public String content;

    public LocalDate noteDate = LocalDate.now();
    public LocalDateTime updatedAt = LocalDateTime.now();

    @PreUpdate
    void touch() {
        updatedAt = LocalDateTime.now();
    }
}
