package com.focusland.controller;

import com.focusland.common.ApiResponse;
import com.focusland.dto.Requests;
import com.focusland.enums.MemoryType;
import com.focusland.service.AiChatService;
import com.focusland.service.AiMemoryService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/ai")
public class AiController {
    private final AiChatService chat;
    private final AiMemoryService memories;

    public AiController(AiChatService chat, AiMemoryService memories) {
        this.chat = chat;
        this.memories = memories;
    }

    @PostMapping("/chat")
    public ApiResponse<?> chat(@RequestHeader("X-User-Id") Long userId, @Valid @RequestBody Requests.Chat req) {
        return ApiResponse.ok(chat.chat(userId, req));
    }

    @GetMapping("/chat/history")
    public ApiResponse<?> history(@RequestHeader("X-User-Id") Long userId) {
        return ApiResponse.ok(chat.history(userId));
    }

    @GetMapping("/greeting")
    public ApiResponse<?> greeting(@RequestHeader("X-User-Id") Long userId) {
        return ApiResponse.ok(chat.greeting(userId));
    }

    @GetMapping("/encouragement")
    public ApiResponse<?> encouragement(@RequestHeader("X-User-Id") Long userId) {
        return ApiResponse.ok(chat.encouragement(userId));
    }

    @GetMapping("/focus-reminder")
    public ApiResponse<?> reminder(@RequestHeader("X-User-Id") Long userId,
                                   @RequestParam(defaultValue = "1") int distractionCount,
                                   @RequestParam(required = false) String taskName) {
        return ApiResponse.ok(chat.focusReminder(userId, distractionCount, taskName));
    }

    @GetMapping("/memories")
    public ApiResponse<?> memories(@RequestHeader("X-User-Id") Long userId) {
        return ApiResponse.ok(memories.all(userId));
    }

    @GetMapping("/memories/type/{type}")
    public ApiResponse<?> memoriesByType(@RequestHeader("X-User-Id") Long userId, @PathVariable MemoryType type) {
        return ApiResponse.ok(memories.byType(userId, type));
    }

    @GetMapping("/memories/search")
    public ApiResponse<?> search(@RequestHeader("X-User-Id") Long userId, @RequestParam String keyword) {
        return ApiResponse.ok(memories.search(userId, keyword));
    }

    @GetMapping("/memories/stats")
    public ApiResponse<?> stats(@RequestHeader("X-User-Id") Long userId) {
        return ApiResponse.ok(memories.stats(userId));
    }
}
