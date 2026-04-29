package com.focusland.controller;

import com.focusland.common.ApiResponse;
import com.focusland.dto.Requests;
import com.focusland.service.DistractionService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/distraction")
public class DistractionController {
    private final DistractionService distractions;

    public DistractionController(DistractionService distractions) {
        this.distractions = distractions;
    }

    @PostMapping("/detect")
    public ApiResponse<?> detect(@RequestHeader("X-User-Id") Long userId, @Valid @RequestBody Requests.DetectDistraction req) {
        return ApiResponse.ok(distractions.detect(userId, req));
    }

    @GetMapping("/logs")
    public ApiResponse<?> logs(@RequestHeader("X-User-Id") Long userId, @RequestParam Long pomodoroId) {
        return ApiResponse.ok(distractions.logs(userId, pomodoroId));
    }
}
