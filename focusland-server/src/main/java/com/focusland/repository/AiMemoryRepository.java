package com.focusland.repository;

import com.focusland.entity.AiMemory;
import com.focusland.enums.MemoryType;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AiMemoryRepository extends JpaRepository<AiMemory, Long> {
    List<AiMemory> findTop10ByUserIdOrderByImportanceDescCreatedAtDesc(Long userId);
    List<AiMemory> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<AiMemory> findByUserIdAndMemoryTypeOrderByImportanceDescCreatedAtDesc(Long userId, MemoryType memoryType);
    List<AiMemory> findByUserIdAndContentContainingIgnoreCaseOrderByCreatedAtDesc(Long userId, String keyword);
}
