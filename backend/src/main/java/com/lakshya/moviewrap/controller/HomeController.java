package com.lakshya.moviewrap.controller;

import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import com.lakshya.moviewrap.dto.StatsResponse;
import com.lakshya.moviewrap.repository.MovieRepository;
import com.lakshya.moviewrap.repository.ReviewRepository;
import com.lakshya.moviewrap.repository.UserRepository;
import com.lakshya.moviewrap.service.MovieService;

import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@Tag(name = "Status")
public class HomeController {

    private final MovieRepository movieRepository;
    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;
    private final MovieService movieService;

    public HomeController(MovieRepository movieRepository,
                          ReviewRepository reviewRepository,
                          UserRepository userRepository,
                          MovieService movieService) {
        this.movieRepository = movieRepository;
        this.reviewRepository = reviewRepository;
        this.userRepository = userRepository;
        this.movieService = movieService;
    }

    @GetMapping("/")
    public Map<String, String> home() {
        return Map.of("name", "MovieWrap API", "status", "UP", "docs", "/swagger-ui.html");
    }

    /** Lightweight health check for the hosting provider (no database call). */
    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "UP");
    }

    @GetMapping("/stats")
    public StatsResponse stats() {
        return new StatsResponse(
                movieRepository.count(),
                reviewRepository.count(),
                userRepository.count(),
                movieService.getGenres().size());
    }
}
