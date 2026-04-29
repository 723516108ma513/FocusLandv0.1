package com.focusland.repository;

import com.focusland.entity.Task;
import com.focusland.enums.TaskStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findByUserIdOrderByTaskDateDescSortOrderAsc(Long userId);
    List<Task> findByUserIdAndTaskDateOrderBySortOrderAscCreatedAtAsc(Long userId, LocalDate taskDate);
    long countByUserIdAndTaskDate(Long userId, LocalDate taskDate);
    long countByUserIdAndTaskDateAndStatus(Long userId, LocalDate taskDate, TaskStatus status);
}
