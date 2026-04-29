package com.focusland.dto;

import com.focusland.enums.*;
import jakarta.validation.constraints.*;
import java.time.LocalDate;

public final class Requests {
    private Requests() {}

    public record Register(@NotBlank String username, @NotBlank String password, @NotBlank String nickname) {}
    public record Login(@NotBlank String username, @NotBlank String password) {}
    public record PersonalityTest(
            @NotBlank String aiPartnerName,
            @NotNull PersonalityScale strictness,
            @NotNull PersonalityScale rationality,
            @NotNull PersonalityScale talkativeness,
            @NotNull PersonalityScale humor) {}
    public record UpdateProfile(String nickname, String avatar) {}

    public record CreateTask(
            @NotBlank String title,
            String description,
            TaskLevel level,
            LocalDate taskDate,
            Integer sortOrder,
            Long parentTaskId) {}
    public record UpdateTask(String title, String description, TaskStatus status, Integer sortOrder) {}

    public record StartPomodoro(
            @NotNull PomodoroMode mode,
            Integer customFocusMinutes,
            Integer customBreakMinutes,
            Long taskId,
            String taskName) {}
    public record CompleteFocus(@Min(1) int actualFocusMinutes) {}

    public record Chat(@NotBlank String message, Long pomodoroId) {}
    public record DetectDistraction(@NotNull Long pomodoroId, @NotBlank String distractionType) {}
    public record PlaceDecoration(
            @NotBlank String name,
            String description,
            @NotNull DecorationType type,
            @Min(0) int positionX,
            @Min(0) int positionY) {}

    public record UpsertGoal(
            @NotNull GoalLevel level,
            @NotBlank String title,
            String description,
            @Min(0) @Max(100) Integer progress,
            LocalDate targetDate) {}
    public record UpdateGoal(String title, String description, @Min(0) @Max(100) Integer progress, Boolean completed) {}
    public record SaveNote(@NotBlank String noteType, @NotBlank String content, LocalDate noteDate) {}
    public record CheckIn(LocalDate checkinDate) {}
}
