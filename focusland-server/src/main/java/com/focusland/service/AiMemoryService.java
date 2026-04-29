package com.focusland.service;

import com.focusland.entity.AiMemory;
import com.focusland.enums.MemoryType;
import com.focusland.repository.AiMemoryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class AiMemoryService {
    private final AiMemoryRepository memories;

    public AiMemoryService(AiMemoryRepository memories) {
        this.memories = memories;
    }

    @Transactional
    public AiMemory remember(Long userId, MemoryType type, String content, String context, int importance) {
        AiMemory memory = new AiMemory();
        memory.userId = userId;
        memory.memoryType = type;
        memory.content = content;
        memory.context = context;
        memory.importance = Math.max(1, Math.min(10, importance));
        return memories.save(memory);
    }

    @Transactional(readOnly = true)
    public List<AiMemory> top(Long userId) {
        return memories.findTop10ByUserIdOrderByImportanceDescCreatedAtDesc(userId);
    }

    @Transactional(readOnly = true)
    public List<AiMemory> all(Long userId) {
        return memories.findByUserIdOrderByCreatedAtDesc(userId);
    }

    @Transactional(readOnly = true)
    public List<AiMemory> byType(Long userId, MemoryType type) {
        return memories.findByUserIdAndMemoryTypeOrderByImportanceDescCreatedAtDesc(userId, type);
    }

    @Transactional(readOnly = true)
    public List<AiMemory> search(Long userId, String keyword) {
        return memories.findByUserIdAndContentContainingIgnoreCaseOrderByCreatedAtDesc(userId, keyword == null ? "" : keyword);
    }

    @Transactional(readOnly = true)
    public Map<MemoryType, Long> stats(Long userId) {
        return all(userId).stream().collect(Collectors.groupingBy(m -> m.memoryType, Collectors.counting()));
    }
}
