package com.focusland.service;

import com.focusland.dto.Requests;
import com.focusland.dto.Responses;
import com.focusland.entity.AiConversation;
import com.focusland.entity.AiMemory;
import com.focusland.entity.UserProfile;
import com.focusland.enums.MemoryType;
import com.focusland.repository.AiConversationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalTime;
import java.util.List;

@Service
public class AiChatService {
    private final UserService users;
    private final TaskService tasks;
    private final AiMemoryService memoryService;
    private final AiConversationRepository conversations;

    public AiChatService(UserService users, TaskService tasks, AiMemoryService memoryService, AiConversationRepository conversations) {
        this.users = users;
        this.tasks = tasks;
        this.memoryService = memoryService;
        this.conversations = conversations;
    }

    @Transactional
    public Responses.AiReply chat(Long userId, Requests.Chat req) {
        UserProfile user = users.get(userId);
        String reply = personalizedPrefix(user) + templateChat(req.message(), memoryService.top(userId));
        AiConversation conversation = new AiConversation();
        conversation.userId = userId;
        conversation.userMessage = req.message();
        conversation.aiResponse = reply;
        conversation.tokensUsed = Math.max(10, reply.length());
        conversations.save(conversation);
        AiMemory extracted = extractMemory(userId, req.message());
        return new Responses.AiReply(reply, conversation.tokensUsed, extracted == null ? List.of() : List.of(extracted));
    }

    @Transactional(readOnly = true)
    public List<AiConversation> history(Long userId) {
        return conversations.findTop50ByUserIdOrderByCreatedAtDesc(userId);
    }

    @Transactional(readOnly = true)
    public String greeting(Long userId) {
        UserProfile user = users.get(userId);
        String period = LocalTime.now().getHour() < 12 ? "早上好" : LocalTime.now().getHour() < 18 ? "下午好" : "晚上好";
        return "%s，%s。我记得你已经累计专注 %d 分钟，今天从一个小番茄开始。".formatted(period, user.nickname, user.totalFocusMinutes);
    }

    public String encouragement(Long userId) {
        UserProfile user = users.get(userId);
        return personalizedPrefix(user) + "休息一下，喝口水。下一轮我们继续把岛种绿。";
    }

    public String focusReminder(Long userId, int distractionCount, String taskName) {
        UserProfile user = users.get(userId);
        if (user.aiHumor.name().equals("HUMOROUS")) return "手机先放一边，" + nullSafeTask(taskName) + "不会自己长腿完成。";
        if (user.aiStrictness.name().equals("STRICT")) return "回到专注，" + nullSafeTask(taskName) + "还没结束。";
        return "刚刚走神了也没关系，慢慢把注意力拉回 " + nullSafeTask(taskName) + "。";
    }

    private AiMemory extractMemory(Long userId, String message) {
        String normalized = message == null ? "" : message.trim();
        if (normalized.length() < 6) return null;
        if (normalized.contains("喜欢") || normalized.contains("希望")) {
            return memoryService.remember(userId, MemoryType.PREFERENCE, normalized, "chat", 6);
        }
        if (normalized.contains("压力") || normalized.contains("累") || normalized.contains("开心")) {
            return memoryService.remember(userId, MemoryType.EMOTION, normalized, "chat", 7);
        }
        if (normalized.contains("考试") || normalized.contains("计划") || normalized.contains("目标")) {
            return memoryService.remember(userId, MemoryType.CONVERSATION, normalized, "chat", 7);
        }
        return null;
    }

    private String templateChat(String message, List<AiMemory> memories) {
        if (message.contains("鼓励")) return "你已经在路上了，先完成眼前这一小步就很好。";
        if (message.contains("累")) return "累的时候先降速，不要直接放弃。我们把任务切小一点。";
        if (!memories.isEmpty()) return "我记得你之前提到过「" + memories.get(0).content + "」。这次也按适合你的节奏来。";
        return "收到。我会记着你的节奏，先陪你把今天最重要的一件事推进。";
    }

    private String personalizedPrefix(UserProfile user) {
        return user.aiPartnerName + "：";
    }

    private String nullSafeTask(String taskName) {
        return taskName == null || taskName.isBlank() ? "当前任务" : taskName;
    }
}
