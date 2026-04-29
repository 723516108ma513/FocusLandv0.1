package com.focusland.dto;

import java.util.List;
import java.util.Map;

public final class Responses {
    private Responses() {}

    public record LoginResult(Long userId, String token, Object user) {}
    public record DailyStats(long total, long completed, double completionRate) {}
    public record Reward(int wood, int stone, int coins, String message) {}
    public record AiReply(String responseText, int tokensUsed, List<?> memoriesExtracted) {}
    public record IslandState(int width, int height, int maxTrees, Object user, List<?> decorations, Map<String, Object> level) {}
    public record InsightDashboard(Object today, Object week, Object distractions, Object island) {}
}
