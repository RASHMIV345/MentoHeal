package com.mindora.controller;

import com.mindora.model.Mood;
import com.mindora.repository.MoodRepository;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/api/moods")
public class MoodController {

    private final MoodRepository repository;

    public MoodController(MoodRepository repository) {
        this.repository = repository;
    }

    @PostMapping
    public Mood saveMood(@RequestBody Map<String, String> data) {
        String moodName = data.get("mood");

        if (moodName == null ||
            !Set.of("Happy", "Okay", "Anxious", "Tired")
                .contains(moodName)) {
            throw new IllegalArgumentException("Invalid mood");
        }

        Mood mood = new Mood();
        mood.setMood(moodName);
        mood.setNote("");
        return repository.save(mood);
    }

    @GetMapping
    public List<Mood> getMoods() {
        return repository.findAll();
    }
}
