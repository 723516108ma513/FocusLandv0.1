package com.focusland.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "ai_conversation", indexes = @Index(name = "idx_conv_user_created", columnList = "userId,createdAt"))
public class AiConversation {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long conversationId;
    public Long userId;

    @Column(nullable = false, columnDefinition = "TEXT")
    public String userMessage;

    @Column(nullable = false, columnDefinition = "TEXT")
    public String aiResponse;

    public int tokensUsed = 0;
    public LocalDateTime createdAt = LocalDateTime.now();
}
