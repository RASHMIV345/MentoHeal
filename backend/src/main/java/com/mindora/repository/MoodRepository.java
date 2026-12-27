package com.mindora.repository;

import com.mindora.model.Mood;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MoodRepository extends JpaRepository<Mood, Long> {

    List<Mood> findByUserEmailOrderByCreatedAtDesc(String email);
}