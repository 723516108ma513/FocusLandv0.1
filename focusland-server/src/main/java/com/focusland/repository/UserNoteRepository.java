package com.focusland.repository;

import com.focusland.entity.UserNote;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface UserNoteRepository extends JpaRepository<UserNote, Long> {
    List<UserNote> findByUserIdAndNoteDateOrderByUpdatedAtDesc(Long userId, LocalDate noteDate);
    Optional<UserNote> findByUserIdAndNoteTypeAndNoteDate(Long userId, String noteType, LocalDate noteDate);
}
