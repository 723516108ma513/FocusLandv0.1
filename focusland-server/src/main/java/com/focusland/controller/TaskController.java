package com.focusland.controller;

import com.focusland.common.ApiResponse;
import com.focusland.dto.Requests;
import com.focusland.service.TaskService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;

@RestController
@RequestMapping("/tasks")
public class TaskController {
    private final TaskService tasks;

    public TaskController(TaskService tasks) {
        this.tasks = tasks;
    }

    @PostMapping
    public ApiResponse<?> create(@RequestHeader("X-User-Id") Long userId, @Valid @RequestBody Requests.CreateTask req) {
        return ApiResponse.ok(tasks.create(userId, req));
    }

    @PutMapping("/{taskId}")
    public ApiResponse<?> update(@RequestHeader("X-User-Id") Long userId, @PathVariable Long taskId, @RequestBody Requests.UpdateTask req) {
        return ApiResponse.ok(tasks.update(userId, taskId, req));
    }

    @DeleteMapping("/{taskId}")
    public ApiResponse<?> delete(@RequestHeader("X-User-Id") Long userId, @PathVariable Long taskId) {
        tasks.delete(userId, taskId);
        return ApiResponse.ok(true);
    }

    @GetMapping
    public ApiResponse<?> all(@RequestHeader("X-User-Id") Long userId) {
        return ApiResponse.ok(tasks.all(userId));
    }

    @GetMapping("/daily")
    public ApiResponse<?> daily(@RequestHeader("X-User-Id") Long userId,
                                @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ApiResponse.ok(tasks.daily(userId, date));
    }

    @GetMapping("/daily/stats")
    public ApiResponse<?> dailyStats(@RequestHeader("X-User-Id") Long userId,
                                     @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ApiResponse.ok(tasks.dailyStats(userId, date));
    }
}
