package com.focusland.service;

import com.focusland.dto.Responses;
import com.focusland.entity.Pomodoro;
import com.focusland.entity.UserProfile;
import com.focusland.enums.TaskStatus;
import com.focusland.repository.DistractionLogRepository;
import com.focusland.repository.PomodoroRepository;
import com.focusland.repository.TaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.LinkedHashMap;
import java.util.Map;

@Service
public class InsightService {
    private final UserService users;
    private final TaskRepository tasks;
    private final PomodoroRepository pomodoros;
    private final DistractionLogRepository distractions;
    private final IslandService islandService;

    public InsightService(UserService users, TaskRepository tasks, PomodoroRepository pomodoros,
                          DistractionLogRepository distractions, IslandService islandService) {
        this.users = users;
        this.tasks = tasks;
        this.pomodoros = pomodoros;
        this.distractions = distractions;
        this.islandService = islandService;
    }

    @Transactional(readOnly = true)
    public Responses.InsightDashboard dashboard(Long userId) {
        LocalDate today = LocalDate.now();
        LocalDateTime start = today.atStartOfDay();
        LocalDateTime end = today.atTime(LocalTime.MAX);
        int minutes = pomodoros.findByUserIdAndStartedAtBetween(userId, start, end).stream()
                .mapToInt(p -> p.actualFocusMinutes == null ? 0 : p.actualFocusMinutes)
                .sum();
        long totalTasks = tasks.countByUserIdAndTaskDate(userId, today);
        long completedTasks = tasks.countByUserIdAndTaskDateAndStatus(userId, today, TaskStatus.COMPLETED);
        UserProfile user = users.get(userId);
        return new Responses.InsightDashboard(
                Map.of("focusMinutes", minutes, "pomodoros", pomodoros.findByUserIdAndStartedAtBetween(userId, start, end).size(),
                        "taskCompletionRate", totalTasks == 0 ? 0 : completedTasks * 1.0 / totalTasks),
                week(userId),
                Map.of("todayCount", distractions.findByUserIdAndDetectedAtBetween(userId, start, end).size()),
                Map.of("level", islandService.level(user.totalFocusMinutes), "wood", user.islandWood, "stone", user.islandStone, "coins", user.islandCoins)
        );
    }

    @Transactional(readOnly = true)
    public Map<String, Object> report(Long userId, String period) {
        UserProfile user = users.get(userId);
        return Map.of(
                "period", period,
                "totalFocusMinutes", user.totalFocusMinutes,
                "totalPomodoros", user.totalPomodoros,
                "summary", "你已经累计专注 " + user.totalFocusMinutes + " 分钟，小岛正在稳定成长。",
                "week", week(userId)
        );
    }

    private Map<String, Integer> week(Long userId) {
        Map<String, Integer> result = new LinkedHashMap<>();
        LocalDate today = LocalDate.now();
        for (int i = 6; i >= 0; i--) {
            LocalDate day = today.minusDays(i);
            int minutes = pomodoros.findByUserIdAndStartedAtBetween(userId, day.atStartOfDay(), day.atTime(LocalTime.MAX)).stream()
                    .mapToInt(p -> p.actualFocusMinutes == null ? 0 : p.actualFocusMinutes)
                    .sum();
            result.put(day.toString(), minutes);
        }
        return result;
    }
}
