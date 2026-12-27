package com.mindora.controller;

import com.mindora.model.Mood;
import com.mindora.model.User;
import com.mindora.repository.MoodRepository;
import com.mindora.repository.UserRepository;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/api/moods")
public class MoodController {

    private final MoodRepository moodRepository;
    private final UserRepository userRepository;

    public MoodController(
            MoodRepository moodRepository,
            UserRepository userRepository) {
        this.moodRepository = moodRepository;
        this.userRepository = userRepository;
    }

    @PostMapping
    public Map<String, Object> saveMood(
            @RequestBody Map<String, String> data,
            Authentication authentication) {

        String moodName = data.get("mood");

        if (moodName == null ||
            !Set.of("Happy", "Okay", "Anxious", "Tired")
                .contains(moodName)) {
            throw new IllegalArgumentException("Invalid mood");
        }

        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        Mood mood = new Mood();
        mood.setMood(moodName);
        mood.setNote("");
        mood.setUser(user);

        Mood saved = moodRepository.save(mood);

        return Map.of(
            "id", saved.getId(),
            "mood", saved.getMood(),
            "createdAt", saved.getCreatedAt()
        );
    }

    @GetMapping
    public List<Map<String, Object>> getMoods(
            Authentication authentication) {

        return moodRepository
                .findByUserEmailOrderByCreatedAtDesc(authentication.getName())
                .stream()
                .map(mood -> Map.<String, Object>of(
                    "id", mood.getId(),
                    "mood", mood.getMood(),
                    "createdAt", mood.getCreatedAt()
                ))
                .toList();
    }
}