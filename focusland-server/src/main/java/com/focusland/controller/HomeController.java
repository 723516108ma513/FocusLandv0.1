package com.focusland.controller;

import com.focusland.common.ApiResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.Map;

@RestController
public class HomeController {
    @GetMapping
    public ApiResponse<Map<String, Object>> home() {
        return ApiResponse.ok(Map.of("name", "FocusLand MVP API", "version", "0.1.0", "status", "running"));
    }
}
