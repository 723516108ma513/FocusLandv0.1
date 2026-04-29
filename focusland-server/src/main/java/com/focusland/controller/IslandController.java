package com.focusland.controller;

import com.focusland.common.ApiResponse;
import com.focusland.dto.Requests;
import com.focusland.service.IslandService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/island")
public class IslandController {
    private final IslandService island;

    public IslandController(IslandService island) {
        this.island = island;
    }

    @GetMapping
    public ApiResponse<?> state(@RequestHeader("X-User-Id") Long userId) {
        return ApiResponse.ok(island.state(userId));
    }

    @PostMapping("/decorations")
    public ApiResponse<?> place(@RequestHeader("X-User-Id") Long userId, @Valid @RequestBody Requests.PlaceDecoration req) {
        return ApiResponse.ok(island.place(userId, req));
    }

    @GetMapping("/decorations")
    public ApiResponse<?> decorations(@RequestHeader("X-User-Id") Long userId) {
        return ApiResponse.ok(island.decorations(userId));
    }

    @DeleteMapping("/decorations/{id}")
    public ApiResponse<?> remove(@RequestHeader("X-User-Id") Long userId, @PathVariable Long id) {
        island.remove(userId, id);
        return ApiResponse.ok(true);
    }
}
