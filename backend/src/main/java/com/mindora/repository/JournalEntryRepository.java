package com.mindora.repository;

import com.mindora.model.JournalEntry;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface JournalEntryRepository extends JpaRepository<JournalEntry, Long> {
    List<JournalEntry> findByUserEmailOrderByUpdatedAtDesc(String email);
    Optional<JournalEntry> findByIdAndUserEmail(Long id, String email);
}
