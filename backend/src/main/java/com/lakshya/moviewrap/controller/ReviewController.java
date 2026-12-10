package com.lakshya.moviewrap.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.lakshya.moviewrap.model.Review;
import com.lakshya.moviewrap.service.ReviewService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/reviews")
@Tag(name = "Reviews")
public class ReviewController {

    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Review addReview(@Valid @RequestBody Review review, Authentication authentication) {
        return reviewService.addReview(review, authentication.getName());
    }

    @GetMapping("/me")
    @Operation(summary = "Reviews written by the signed-in user, newest first")
    public List<Review> getMyReviews(Authentication authentication) {
        return reviewService.getReviewsByReviewer(authentication.getName());
    }

    @GetMapping("/recent")
    @Operation(summary = "Latest reviews across the whole catalog")
    public List<Review> getRecent(@RequestParam(defaultValue = "12") int limit) {
        return reviewService.getRecentReviews(limit);
    }

    @GetMapping("/{movieId}/distribution")
    public Map<Integer, Long> getDistribution(@PathVariable String movieId) {
        return reviewService.getDistribution(movieId);
    }

    @GetMapping("/{movieId}")
    @Operation(summary = "Reviews for a movie. sort: newest | oldest | highest | lowest | helpful")
    public List<Review> getReviews(@PathVariable String movieId,
                                   @RequestParam(defaultValue = "newest") String sort) {
        return reviewService.getReviewsByMovieId(movieId, sort);
    }

    @PutMapping("/{id}")
    public Review updateReview(@PathVariable String id,
                               @Valid @RequestBody Review updatedReview,
                               Authentication authentication) {
        return reviewService.updateReview(id, updatedReview, authentication.getName());
    }

    @PostMapping("/{id}/like")
    @Operation(summary = "Toggle a 'helpful' vote on someone else's review")
    public Review toggleLike(@PathVariable String id, Authentication authentication) {
        return reviewService.toggleLike(id, authentication.getName());
    }

    @DeleteMapping("/{id}")
    public Review deleteReview(@PathVariable String id, Authentication authentication) {
        boolean admin = authentication.getAuthorities().stream()
                .anyMatch(authority -> "ROLE_ADMIN".equals(authority.getAuthority()));
        return reviewService.deleteReview(id, authentication.getName(), admin);
    }
}
