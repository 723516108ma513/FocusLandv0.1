package com.focusland.service;

import com.focusland.common.BizException;
import com.focusland.dto.Requests;
import com.focusland.dto.Responses;
import com.focusland.entity.Pomodoro;
import com.focusland.entity.Task;
import com.focusland.entity.UserProfile;
import com.focusland.enums.PomodoroMode;
import com.focusland.enums.PomodoroStatus;
import com.focusland.enums.TaskStatus;
import com.focusland.repository.PomodoroRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class PomodoroService {
    private final PomodoroRepository pomodoros;
    private final UserService users;
    private final TaskService tasks;

    public PomodoroService(PomodoroRepository pomodoros, UserService users, TaskService tasks) {
        this.pomodoros = pomodoros;
        this.users = users;
        this.tasks = tasks;
    }

    @Transactional
    public Pomodoro start(Long userId, Requests.StartPomodoro req) {
        Pomodoro p = new Pomodoro();
        p.userId = userId;
        p.mode = req.mode();
        int[] durations = durations(req.mode(), req.customFocusMinutes(), req.customBreakMinutes());
        p.focusDuration = durations[0];
        p.breakDuration = durations[1];
        if (req.taskId() != null) {
            Task task = tasks.owned(userId, req.taskId());
            task.status = TaskStatus.IN_PROGRESS;
            p.taskId = task.taskId;
            p.taskName = task.title;
        } else {
            p.taskName = req.taskName();
        }
        return pomodoros.save(p);
    }

    @Transactional
    public Pomodoro completeFocus(Long userId, Long id, int actualFocusMinutes) {
        Pomodoro p = owned(userId, id);
        p.status = PomodoroStatus.BREAK;
        p.actualFocusMinutes = actualFocusMinutes;
        p.endedAt = LocalDateTime.now();
        if (p.taskId != null) {
            Task task = tasks.owned(userId, p.taskId);
            task.status = TaskStatus.COMPLETED;
            task.completedAt = LocalDateTime.now();
        }
        UserProfile user = users.get(userId);
        user.totalFocusMinutes += actualFocusMinutes;
        user.totalPomodoros += 1;
        user.lastFocusDate = LocalDateTime.now();
        return p;
    }

    @Transactional
    public Pomodoro completeBreak(Long userId, Long id) {
        Pomodoro p = owned(userId, id);
        p.status = PomodoroStatus.COMPLETED;
        if (p.endedAt == null) p.endedAt = LocalDateTime.now();
        return p;
    }

    @Transactional
    public Pomodoro pause(Long userId, Long id) {
        Pomodoro p = owned(userId, id);
        p.status = PomodoroStatus.PAUSED;
        return p;
    }

    @Transactional
    public Pomodoro cancel(Long userId, Long id) {
        Pomodoro p = owned(userId, id);
        p.status = PomodoroStatus.CANCELLED;
        p.endedAt = LocalDateTime.now();
        return p;
    }

    @Transactional
    public Responses.Reward claimReward(Long userId, Long id) {
        Pomodoro p = owned(userId, id);
        if (p.rewardClaimed) throw new BizException("reward already claimed");
        int minutes = p.actualFocusMinutes == null ? p.focusDuration : p.actualFocusMinutes;
        int wood = Math.max(1, minutes / 5);
        int stone = Math.max(0, minutes / 15);
        int coins = Math.max(1, minutes / 3);
        UserProfile user = users.get(userId);
        user.islandWood += wood;
        user.islandStone += stone;
        user.islandCoins += coins;
        p.rewardClaimed = true;
        return new Responses.Reward(wood, stone, coins, "专注完成，岛屿资源已到账");
    }

    @Transactional(readOnly = true)
    public List<Pomodoro> history(Long userId) {
        return pomodoros.findTop50ByUserIdOrderByStartedAtDesc(userId);
    }

    public Pomodoro owned(Long userId, Long id) {
        Pomodoro p = pomodoros.findById(id).orElseThrow(() -> new BizException("pomodoro not found"));
        if (!p.userId.equals(userId)) throw new BizException("pomodoro not found");
        return p;
    }

    private int[] durations(PomodoroMode mode, Integer focus, Integer rest) {
        return switch (mode) {
            case CLASSIC -> new int[]{25, 5};
            case DEEP_FOCUS -> new int[]{50, 10};
            case EXAM, FREE -> new int[]{focus == null ? 45 : focus, rest == null ? 10 : rest};
        };
    }
}
