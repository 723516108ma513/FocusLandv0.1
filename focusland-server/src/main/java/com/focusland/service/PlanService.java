package com.focusland.service;

import com.focusland.common.BizException;
import com.focusland.dto.Requests;
import com.focusland.entity.CheckInLog;
import com.focusland.entity.Goal;
import com.focusland.entity.UserNote;
import com.focusland.enums.GoalLevel;
import com.focusland.repository.CheckInLogRepository;
import com.focusland.repository.GoalRepository;
import com.focusland.repository.UserNoteRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Service
public class PlanService {
    private final GoalRepository goals;
    private final UserNoteRepository notes;
    private final CheckInLogRepository checkins;

    public PlanService(GoalRepository goals, UserNoteRepository notes, CheckInLogRepository checkins) {
        this.goals = goals;
        this.notes = notes;
        this.checkins = checkins;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> dashboard(Long userId) {
        LocalDate today = LocalDate.now();
        LocalDate monday = today.with(DayOfWeek.MONDAY);
        return Map.of(
                "longTermGoals", goals.findByUserIdAndLevelOrderByCreatedAtDesc(userId, GoalLevel.LONG_TERM),
                "weeklyGoals", goals.findByUserIdAndLevelOrderByCreatedAtDesc(userId, GoalLevel.WEEKLY),
                "dailyGoals", goals.findByUserIdAndLevelOrderByCreatedAtDesc(userId, GoalLevel.DAILY),
                "notes", notes.findByUserIdAndNoteDateOrderByUpdatedAtDesc(userId, today),
                "checkins", checkins.findByUserIdAndCheckinDateBetweenOrderByCheckinDateAsc(userId, monday, monday.plusDays(6))
        );
    }

    @Transactional
    public Goal createGoal(Long userId, Requests.UpsertGoal req) {
        Goal goal = new Goal();
        goal.userId = userId;
        goal.level = req.level();
        goal.title = req.title();
        goal.description = req.description();
        goal.progress = req.progress() == null ? 0 : req.progress();
        goal.targetDate = req.targetDate();
        return goals.save(goal);
    }

    @Transactional
    public Goal updateGoal(Long userId, Long goalId, Requests.UpdateGoal req) {
        Goal goal = goals.findByGoalIdAndUserId(goalId, userId).orElseThrow(() -> new BizException("goal not found"));
        if (req.title() != null && !req.title().isBlank()) goal.title = req.title();
        if (req.description() != null) goal.description = req.description();
        if (req.progress() != null) goal.progress = req.progress();
        if (req.completed() != null) goal.completed = req.completed();
        if (goal.completed) goal.progress = 100;
        return goal;
    }

    @Transactional(readOnly = true)
    public List<Goal> goals(Long userId, GoalLevel level) {
        return level == null ? goals.findByUserIdOrderByCreatedAtDesc(userId) : goals.findByUserIdAndLevelOrderByCreatedAtDesc(userId, level);
    }

    @Transactional
    public UserNote saveNote(Long userId, Requests.SaveNote req) {
        LocalDate date = req.noteDate() == null ? LocalDate.now() : req.noteDate();
        UserNote note = notes.findByUserIdAndNoteTypeAndNoteDate(userId, req.noteType(), date).orElseGet(UserNote::new);
        note.userId = userId;
        note.noteType = req.noteType();
        note.noteDate = date;
        note.content = req.content();
        return notes.save(note);
    }

    @Transactional(readOnly = true)
    public List<UserNote> notes(Long userId, LocalDate date) {
        return notes.findByUserIdAndNoteDateOrderByUpdatedAtDesc(userId, date == null ? LocalDate.now() : date);
    }

    @Transactional
    public CheckInLog checkIn(Long userId, Requests.CheckIn req) {
        LocalDate date = req.checkinDate() == null ? LocalDate.now() : req.checkinDate();
        return checkins.findByUserIdAndCheckinDate(userId, date).orElseGet(() -> {
            CheckInLog log = new CheckInLog();
            log.userId = userId;
            log.checkinDate = date;
            return checkins.save(log);
        });
    }
}
