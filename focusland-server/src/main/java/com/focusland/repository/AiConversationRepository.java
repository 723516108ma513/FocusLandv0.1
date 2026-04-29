package com.focusland.repository;

import com.focusland.entity.AiConversation;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AiConversationRepository extends JpaRepository<AiConversation, Long> {
    List<AiConversation> findTop50ByUserIdOrderByCreatedAtDesc(Long userId);
}
