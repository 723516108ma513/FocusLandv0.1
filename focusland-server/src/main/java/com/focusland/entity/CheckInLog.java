package com.focusland.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "checkin_log", indexes = @Index(name = "idx_checkin_user_date", columnList = "userId,checkinDate"))
public class CheckInLog {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long checkinId;
    public Long userId;
    public LocalDate checkinDate;
    public boolean checked = true;
    public LocalDateTime createdAt = LocalDateTime.now();
}
