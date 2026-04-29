package com.focusland.entity;

import com.focusland.enums.PersonalityScale;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "user_profile", indexes = @Index(name = "idx_username", columnList = "username"))
public class UserProfile {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long userId;

    @Column(nullable = false, unique = true, length = 50)
    public String username;

    @Column(nullable = false)
    public String passwordHash;

    @Column(nullable = false, length = 50)
    public String nickname;

    public String avatar;

    @Column(nullable = false, length = 50)
    public String aiPartnerName = "小专";

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    public PersonalityScale aiStrictness = PersonalityScale.BALANCED;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    public PersonalityScale aiRationality = PersonalityScale.RATIONAL;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    public PersonalityScale aiTalkativeness = PersonalityScale.MODERATE;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    public PersonalityScale aiHumor = PersonalityScale.SERIOUS;

    public int islandWood = 0;
    public int islandStone = 0;
    public int islandCoins = 50;
    public int totalFocusMinutes = 0;
    public int totalPomodoros = 0;
    public int consecutiveDays = 0;
    public LocalDateTime lastFocusDate;
    public LocalDateTime lastLoginAt;

    @Column(nullable = false)
    public LocalDateTime createdAt = LocalDateTime.now();

    @Column(nullable = false)
    public LocalDateTime updatedAt = LocalDateTime.now();

    @PreUpdate
    void touch() {
        updatedAt = LocalDateTime.now();
    }
}
