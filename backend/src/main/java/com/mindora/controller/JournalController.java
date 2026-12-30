package com.mindora.controller;

import com.mindora.model.JournalEntry;
import com.mindora.model.User;
import com.mindora.repository.JournalEntryRepository;
import com.mindora.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/journal")
public class JournalController {

    private final JournalEntryRepository journalRepository;
    private final UserRepository userRepository;

    public JournalController(
            JournalEntryRepository journalRepository,
            UserRepository userRepository) {
        this.journalRepository = journalRepository;
        this.userRepository = userRepository;
    }

    @GetMapping
    public List<Map<String, Object>> getEntries(Authentication auth) {
        return journalRepository
                .findByUserEmailOrderByUpdatedAtDesc(auth.getName())
                .stream().map(this::toResponse).toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> createEntry(
            @RequestBody Map<String, String> body,
            Authentication auth) {

        String title = clean(body.get("title"));
        String content = clean(body.get("content"));

        validate(title, content);

        User user = userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));

        JournalEntry entry = new JournalEntry();
        entry.setTitle(title);
        entry.setContent(content);
        entry.setUser(user);

        return toResponse(journalRepository.save(entry));
    }

    @PutMapping("/{id}")
    public Map<String, Object> updateEntry(
            @PathVariable Long id,
            @RequestBody Map<String, String> body,
            Authentication auth) {

        JournalEntry entry = ownedEntry(id, auth);
        String title = clean(body.get("title"));
        String content = clean(body.get("content"));

        validate(title, content);

        entry.setTitle(title);
        entry.setContent(content);

        return toResponse(journalRepository.save(entry));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteEntry(@PathVariable Long id, Authentication auth) {
        journalRepository.delete(ownedEntry(id, auth));
    }

    private JournalEntry ownedEntry(Long id, Authentication auth) {
        return journalRepository.findByIdAndUserEmail(id, auth.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    private String clean(String value) {
        return value == null ? "" : value.trim();
    }

    private void validate(String title, String content) {
        if (title.isBlank() || title.length() > 120 ||
                content.isBlank() || content.length() > 10000) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Enter a title and content. Keep the title under 120 characters and entry under 10,000 characters."
            );
        }
    }

    private Map<String, Object> toResponse(JournalEntry entry) {
        return Map.of(
                "id", entry.getId(),
                "title", entry.getTitle(),
                "content", entry.getContent(),
                "createdAt", entry.getCreatedAt(),
                "updatedAt", entry.getUpdatedAt()
        );
    }
}
