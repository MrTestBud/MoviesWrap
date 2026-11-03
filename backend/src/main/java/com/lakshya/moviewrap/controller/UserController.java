package com.lakshya.moviewrap.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.lakshya.moviewrap.model.User;
import com.lakshya.moviewrap.repository.UserRepository;

@RestController
@RequestMapping("/users/me/watchlist")
public class UserController {
    private final UserRepository userRepository;
    public UserController(UserRepository userRepository) { this.userRepository = userRepository; }

    @GetMapping
    public ResponseEntity<List<String>> getWatchlist(Authentication auth) {
        User user = userRepository.findByUsername(auth.getName()).orElseThrow();
        return ResponseEntity.ok(user.getWatchlistMovieIds());
    }

    @PostMapping("/{movieId}")
    public ResponseEntity<List<String>> add(@PathVariable String movieId, Authentication auth) {
        User user = userRepository.findByUsername(auth.getName()).orElseThrow();
        if (!user.getWatchlistMovieIds().contains(movieId)) user.getWatchlistMovieIds().add(movieId);
        userRepository.save(user);
        return ResponseEntity.ok(user.getWatchlistMovieIds());
    }

    @DeleteMapping("/{movieId}")
    public ResponseEntity<List<String>> remove(@PathVariable String movieId, Authentication auth) {
        User user = userRepository.findByUsername(auth.getName()).orElseThrow();
        user.getWatchlistMovieIds().remove(movieId);
        userRepository.save(user);
        return ResponseEntity.ok(user.getWatchlistMovieIds());
    }
}
