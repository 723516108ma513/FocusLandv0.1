package com.focusland.entity;

import com.focusland.enums.DecorationType;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "island_decoration", indexes = {
        @Index(name = "idx_decoration_user", columnList = "userId"),
        @Index(name = "idx_decoration_position", columnList = "userId,positionX,positionY")
})
public class IslandDecoration {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long decorationId;
    public Long userId;

    @Column(nullable = false, length = 100)
    public String name;

    public String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    public DecorationType type;

    public int costWood = 0;
    public int costStone = 0;
    public int costCoins = 0;
    public int positionX = 0;
    public int positionY = 0;
    public LocalDateTime placedAt = LocalDateTime.now();
}
