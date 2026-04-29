package com.focusland.controller;

import com.focusland.common.ApiResponse;
import com.focusland.dto.Requests;
import com.focusland.service.UserService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/users")
public class UserController {
    private final UserService users;

    public UserController(UserService users) {
        this.users = users;
    }

    @PostMapping("/register")
    public ApiResponse<?> register(@Valid @RequestBody Requests.Register req) {
        return ApiResponse.ok(users.register(req));
    }

    @PostMapping("/login")
    public ApiResponse<?> login(@Valid @RequestBody Requests.Login req) {
        return ApiResponse.ok(users.login(req));
    }

    @GetMapping("/{userId}")
    public ApiResponse<?> get(@PathVariable Long userId) {
        return ApiResponse.ok(users.get(userId));
    }

    @PutMapping("/{userId}/personality-test")
    public ApiResponse<?> personality(@PathVariable Long userId, @Valid @RequestBody Requests.PersonalityTest req) {
        return ApiResponse.ok(users.updatePersonality(userId, req));
    }

    @PutMapping("/{userId}/profile")
    public ApiResponse<?> profile(@PathVariable Long userId, @RequestBody Requests.UpdateProfile req) {
        return ApiResponse.ok(users.updateProfile(userId, req));
    }
}
