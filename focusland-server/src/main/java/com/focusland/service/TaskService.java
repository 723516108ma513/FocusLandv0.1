package com.focusland.service;

import com.focusland.common.BizException;
import com.focusland.dto.Requests;
import com.focusland.dto.Responses;
import com.focusland.entity.Task;
import com.focusland.enums.TaskLevel;
import com.focusland.enums.TaskStatus;
import com.focusland.repository.TaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class TaskService {
    private final TaskRepository tasks;

    public TaskService(TaskRepository tasks) {
        this.tasks = tasks;
    }

    @Transactional
    public Task create(Long userId, Requests.CreateTask req) {
        Task task = new Task();
        task.userId = userId;
        task.title = req.title();
        task.description = req.description();
        task.level = req.level() == null ? TaskLevel.DAILY : req.level();
        task.taskDate = req.taskDate() == null ? LocalDate.now() : req.taskDate();
        task.sortOrder = req.sortOrder() == null ? 0 : req.sortOrder();
        task.parentTaskId = req.parentTaskId();
        return tasks.save(task);
    }

    @Transactional
    public Task update(Long userId, Long taskId, Requests.UpdateTask req) {
        Task task = owned(userId, taskId);
        if (req.title() != null && !req.title().isBlank()) task.title = req.title();
        if (req.description() != null) task.description = req.description();
        if (req.sortOrder() != null) task.sortOrder = req.sortOrder();
        if (req.status() != null) {
            task.status = req.status();
            task.completedAt = req.status() == TaskStatus.COMPLETED ? LocalDateTime.now() : null;
        }
        return task;
    }

    @Transactional
    public void delete(Long userId, Long taskId) {
        tasks.delete(owned(userId, taskId));
    }

    @Transactional(readOnly = true)
    public List<Task> all(Long userId) {
        return tasks.findByUserIdOrderByTaskDateDescSortOrderAsc(userId);
    }

    @Transactional(readOnly = true)
    public List<Task> daily(Long userId, LocalDate date) {
        return tasks.findByUserIdAndTaskDateOrderBySortOrderAscCreatedAtAsc(userId, date == null ? LocalDate.now() : date);
    }

    @Transactional(readOnly = true)
    public Responses.DailyStats dailyStats(Long userId, LocalDate date) {
        LocalDate target = date == null ? LocalDate.now() : date;
        long total = tasks.countByUserIdAndTaskDate(userId, target);
        long completed = tasks.countByUserIdAndTaskDateAndStatus(userId, target, TaskStatus.COMPLETED);
        return new Responses.DailyStats(total, completed, total == 0 ? 0 : completed * 1.0 / total);
    }

    public Task owned(Long userId, Long taskId) {
        Task task = tasks.findById(taskId).orElseThrow(() -> new BizException("task not found"));
        if (!task.userId.equals(userId)) throw new BizException("task not found");
        return task;
    }
}
