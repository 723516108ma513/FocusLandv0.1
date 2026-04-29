package com.focusland.repository;

import com.focusland.entity.Goal;
import com.focusland.enums.GoalLevel;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface GoalRepository extends JpaRepository<Goal, Long> {
    List<Goal> findByUserIdAndLevelOrderByCreatedAtDesc(Long userId, GoalLevel level);
    List<Goal> findByUserIdOrderByCreatedAtDesc(Long userId);
    Optional<Goal> findByGoalIdAndUserId(Long goalId, Long userId);
}
