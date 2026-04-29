package com.focusland.repository;

import com.focusland.entity.IslandDecoration;
import com.focusland.enums.DecorationType;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface IslandDecorationRepository extends JpaRepository<IslandDecoration, Long> {
    List<IslandDecoration> findByUserIdOrderByPlacedAtAsc(Long userId);
    long countByUserIdAndType(Long userId, DecorationType type);
    boolean existsByUserIdAndPositionXAndPositionY(Long userId, int positionX, int positionY);
    Optional<IslandDecoration> findByDecorationIdAndUserId(Long decorationId, Long userId);
}
