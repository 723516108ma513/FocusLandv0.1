package com.focusland.controller;

import com.focusland.common.ApiResponse;
import com.focusland.service.InsightService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/insights")
public class InsightController {
    private final InsightService insights;

    public InsightController(InsightService insights) {
        this.insights = insights;
    }

    @GetMapping("/dashboard")
    public ApiResponse<?> dashboard(@RequestHeader("X-User-Id") Long userId) {
        return ApiResponse.ok(insights.dashboard(userId));
    }

    @GetMapping("/report/{period}")
    public ApiResponse<?> report(@RequestHeader("X-User-Id") Long userId, @PathVariable String period) {
        return ApiResponse.ok(insights.report(userId, period));
    }
}
