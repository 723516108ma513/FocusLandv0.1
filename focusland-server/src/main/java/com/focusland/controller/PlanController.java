package com.focusland.controller;

import com.focusland.common.ApiResponse;
import com.focusland.dto.Requests;
import com.focusland.enums.GoalLevel;
import com.focusland.service.PlanService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;

@RestController
@RequestMapping("/plan")
public class PlanController {
    private final PlanService plans;

    public PlanController(PlanService plans) {
        this.plans = plans;
    }

    @GetMapping
    public ApiResponse<?> dashboard(@RequestHeader("X-User-Id") Long userId) {
        return ApiResponse.ok(plans.dashboard(userId));
    }

    @GetMapping("/goals")
    public ApiResponse<?> goals(@RequestHeader("X-User-Id") Long userId, @RequestParam(required = false) GoalLevel level) {
        return ApiResponse.ok(plans.goals(userId, level));
    }

    @PostMapping("/goals")
    public ApiResponse<?> createGoal(@RequestHeader("X-User-Id") Long userId, @Valid @RequestBody Requests.UpsertGoal req) {
        return ApiResponse.ok(plans.createGoal(userId, req));
    }

    @PutMapping("/goals/{goalId}")
    public ApiResponse<?> updateGoal(@RequestHeader("X-User-Id") Long userId, @PathVariable Long goalId, @RequestBody Requests.UpdateGoal req) {
        return ApiResponse.ok(plans.updateGoal(userId, goalId, req));
    }

    @GetMapping("/notes")
    public ApiResponse<?> notes(@RequestHeader("X-User-Id") Long userId,
                                @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ApiResponse.ok(plans.notes(userId, date));
    }

    @PostMapping("/notes")
    public ApiResponse<?> saveNote(@RequestHeader("X-User-Id") Long userId, @Valid @RequestBody Requests.SaveNote req) {
        return ApiResponse.ok(plans.saveNote(userId, req));
    }

    @PostMapping("/checkins")
    public ApiResponse<?> checkIn(@RequestHeader("X-User-Id") Long userId, @RequestBody Requests.CheckIn req) {
        return ApiResponse.ok(plans.checkIn(userId, req));
    }
}
