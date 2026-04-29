package com.focusland.service;

import com.focusland.dto.Requests;
import com.focusland.entity.DistractionLog;
import com.focusland.entity.Pomodoro;
import com.focusland.enums.InterventionLevel;
import com.focusland.enums.MemoryType;
import com.focusland.repository.DistractionLogRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class DistractionService {
    private final DistractionLogRepository logs;
    private final PomodoroService pomodoros;
    private final AiChatService ai;
    private final AiMemoryService memories;

    public DistractionService(DistractionLogRepository logs, PomodoroService pomodoros, AiChatService ai, AiMemoryService memories) {
        this.logs = logs;
        this.pomodoros = pomodoros;
        this.ai = ai;
        this.memories = memories;
    }

    @Transactional
    public DistractionLog detect(Long userId, Requests.DetectDistraction req) {
        Pomodoro p = pomodoros.owned(userId, req.pomodoroId());
        p.distractionCount += 1;
        InterventionLevel level = p.distractionCount >= 5 ? InterventionLevel.STRONG : p.distractionCount >= 3 ? InterventionLevel.MODERATE : InterventionLevel.LIGHT;
        DistractionLog log = new DistractionLog();
        log.userId = userId;
        log.pomodoroId = p.pomodoroId;
        log.interventionLevel = level;
        log.distractionType = req.distractionType();
        log.aiMessage = ai.focusReminder(userId, p.distractionCount, p.taskName);
        memories.remember(userId, MemoryType.BEHAVIOR, "专注时发生分心：" + req.distractionType(), "pomodoro:" + p.pomodoroId, Math.min(8, 3 + p.distractionCount));
        return logs.save(log);
    }

    @Transactional(readOnly = true)
    public List<DistractionLog> logs(Long userId, Long pomodoroId) {
        return logs.findByUserIdAndPomodoroIdOrderByDetectedAtDesc(userId, pomodoroId);
    }
}
