package com.lakshya.moviewrap.service;

import java.time.Instant;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import com.lakshya.moviewrap.exception.ApiException;
import com.lakshya.moviewrap.exception.ForbiddenException;
import com.lakshya.moviewrap.exception.MovieNotFoundException;
import com.lakshya.moviewrap.exception.ReviewNotFoundException;
import com.lakshya.moviewrap.model.Movie;
import com.lakshya.moviewrap.model.Review;
import com.lakshya.moviewrap.repository.MovieRepository;
import com.lakshya.moviewrap.repository.ReviewRepository;

@Service
public class ReviewService {

    // ObjectIds grow over time, so sorting by _id gives creation order even for
    // reviews written before createdAt existed.
    private static final Sort NEWEST_FIRST = Sort.by(Sort.Order.desc("_id"));

    private final ReviewRepository reviewRepository;
    private final MovieRepository movieRepository;

    public ReviewService(ReviewRepository reviewRepository, MovieRepository movieRepository) {
        this.reviewRepository = reviewRepository;
        this.movieRepository = movieRepository;
    }

    public Review addReview(Review review, String username) {
        if (!movieRepository.existsById(review.getMovieId())) {
            throw new MovieNotFoundException("Movie not found with id: " + review.getMovieId());
        }
        if (reviewRepository.existsByMovieIdAndReviewerNameIgnoreCase(review.getMovieId(), username)) {
            throw ApiException.conflict("You have already reviewed this movie. Edit your existing review instead.");
        }

        Instant now = Instant.now();
        review.setId(null);
        review.setReviewerName(username);
        review.setComment(review.getComment().trim());
        review.setCreatedAt(now);
        review.setUpdatedAt(null);
        review.setLikedBy(new LinkedHashSet<>());

        Review saved = reviewRepository.save(review);
        updateMovieRating(review.getMovieId());
        return saved;
    }

    /** sort: newest (default), oldest, highest, lowest or helpful. */
    public List<Review> getReviewsByMovieId(String movieId, String sort) {
        String key = sort == null ? "newest" : sort.toLowerCase();
        return switch (key) {
            case "oldest" -> reviewRepository.findByMovieId(movieId, Sort.by(Sort.Order.asc("_id")));
            case "highest" -> reviewRepository.findByMovieId(movieId, Sort.by(Sort.Order.desc("rating"), Sort.Order.desc("_id")));
            case "lowest" -> reviewRepository.findByMovieId(movieId, Sort.by(Sort.Order.asc("rating"), Sort.Order.desc("_id")));
            case "helpful" -> reviewRepository.findByMovieId(movieId, NEWEST_FIRST).stream()
                    .sorted(Comparator.comparingInt((Review r) -> likeCount(r)).reversed())
                    .toList();
            default -> reviewRepository.findByMovieId(movieId, NEWEST_FIRST);
        };
    }

    public Map<Integer, Long> getDistribution(String movieId) {
        List<Review> reviews = reviewRepository.findByMovieId(movieId);
        Map<Integer, Long> result = new LinkedHashMap<>();
        for (int rating = 5; rating >= 1; rating--) {
            final int value = rating;
            result.put(value, reviews.stream().filter(r -> r.getRating() != null && r.getRating() == value).count());
        }
        return result;
    }

    public List<Review> getReviewsByReviewer(String username) {
        return reviewRepository.findByReviewerNameIgnoreCase(username, NEWEST_FIRST);
    }

    public List<Review> getRecentReviews(int limit) {
        int size = Math.min(Math.max(1, limit), 50);
        return reviewRepository.findAllBy(PageRequest.of(0, size, NEWEST_FIRST));
    }

    public Review updateReview(String id, Review updatedReview, String username) {
        Review existingReview = findReview(id);
        if (!isOwner(existingReview, username)) {
            throw new ForbiddenException("You can only edit your own reviews");
        }

        existingReview.setRating(updatedReview.getRating());
        existingReview.setComment(updatedReview.getComment().trim());
        existingReview.setUpdatedAt(Instant.now());

        Review savedReview = reviewRepository.save(existingReview);
        updateMovieRating(existingReview.getMovieId());
        return savedReview;
    }

    /** Owners can delete their reviews; admins can delete any review for moderation. */
    public Review deleteReview(String id, String username, boolean admin) {
        Review review = findReview(id);
        if (!admin && !isOwner(review, username)) {
            throw new ForbiddenException("You can only delete your own reviews");
        }

        reviewRepository.deleteById(id);
        updateMovieRating(review.getMovieId());
        return review;
    }

    /** Toggles the current user's "helpful" vote on a review. */
    public Review toggleLike(String id, String username) {
        Review review = findReview(id);
        if (isOwner(review, username)) {
            throw ApiException.badRequest("You can't mark your own review as helpful");
        }
        if (review.getLikedBy() == null) {
            review.setLikedBy(new LinkedHashSet<>());
        }
        if (!review.getLikedBy().remove(username)) {
            review.getLikedBy().add(username);
        }
        return reviewRepository.save(review);
    }

    public long countByReviewer(String username) {
        return reviewRepository.countByReviewerNameIgnoreCase(username);
    }

    private Review findReview(String id) {
        return reviewRepository.findById(id)
                .orElseThrow(() -> new ReviewNotFoundException("Review not found with id: " + id));
    }

    private static boolean isOwner(Review review, String username) {
        return review.getReviewerName() != null && review.getReviewerName().equalsIgnoreCase(username);
    }

    static int likeCount(Review review) {
        return review.getLikedBy() == null ? 0 : review.getLikedBy().size();
    }

    void updateMovieRating(String movieId) {
        Movie movie = movieRepository.findById(movieId).orElse(null);
        if (movie == null) {
            return;
        }

        List<Review> reviews = reviewRepository.findByMovieId(movieId).stream()
                .filter(review -> review.getRating() != null)
                .toList();

        if (reviews.isEmpty()) {
            movie.setAverageRating(0.0);
            movie.setTotalReviews(0);
        } else {
            double total = reviews.stream().mapToInt(Review::getRating).sum();
            double average = Math.round((total / reviews.size()) * 100.0) / 100.0;
            movie.setAverageRating(average);
            movie.setTotalReviews(reviews.size());
        }

        movieRepository.save(movie);
    }
}
