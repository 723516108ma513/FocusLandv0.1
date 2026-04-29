package com.focusland.controller;

import com.focusland.common.ApiResponse;
import com.focusland.dto.Requests;
import com.focusland.service.PomodoroService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/pomodoros")
public class PomodoroController {
    private final PomodoroService pomodoros;

    public PomodoroController(PomodoroService pomodoros) {
        this.pomodoros = pomodoros;
    }

    @PostMapping("/start")
    public ApiResponse<?> start(@RequestHeader("X-User-Id") Long userId, @Valid @RequestBody Requests.StartPomodoro req) {
        return ApiResponse.ok(pomodoros.start(userId, req));
    }

    @PutMapping("/{id}/complete-focus")
    public ApiResponse<?> completeFocus(@RequestHeader("X-User-Id") Long userId, @PathVariable Long id, @Valid @RequestBody Requests.CompleteFocus req) {
        return ApiResponse.ok(pomodoros.completeFocus(userId, id, req.actualFocusMinutes()));
    }

    @PutMapping("/{id}/complete-break")
    public ApiResponse<?> completeBreak(@RequestHeader("X-User-Id") Long userId, @PathVariable Long id) {
        return ApiResponse.ok(pomodoros.completeBreak(userId, id));
    }

    @PutMapping("/{id}/pause")
    public ApiResponse<?> pause(@RequestHeader("X-User-Id") Long userId, @PathVariable Long id) {
        return ApiResponse.ok(pomodoros.pause(userId, id));
    }

    @PutMapping("/{id}/cancel")
    public ApiResponse<?> cancel(@RequestHeader("X-User-Id") Long userId, @PathVariable Long id) {
        return ApiResponse.ok(pomodoros.cancel(userId, id));
    }

    @GetMapping("/history")
    public ApiResponse<?> history(@RequestHeader("X-User-Id") Long userId) {
        return ApiResponse.ok(pomodoros.history(userId));
    }

    @PostMapping("/{id}/claim-reward")
    public ApiResponse<?> reward(@RequestHeader("X-User-Id") Long userId, @PathVariable Long id) {
        return ApiResponse.ok(pomodoros.claimReward(userId, id));
    }
}
