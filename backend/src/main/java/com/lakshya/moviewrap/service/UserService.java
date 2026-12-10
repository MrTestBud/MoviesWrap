package com.lakshya.moviewrap.service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

import org.bson.types.ObjectId;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import com.lakshya.moviewrap.dto.ChangePasswordRequest;
import com.lakshya.moviewrap.dto.UserProfile;
import com.lakshya.moviewrap.exception.ApiException;
import com.lakshya.moviewrap.exception.MovieNotFoundException;
import com.lakshya.moviewrap.model.Review;
import com.lakshya.moviewrap.model.User;
import com.lakshya.moviewrap.repository.MovieRepository;
import com.lakshya.moviewrap.repository.UserRepository;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final MovieRepository movieRepository;
    private final ReviewService reviewService;
    private final BCryptPasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository,
                       MovieRepository movieRepository,
                       ReviewService reviewService,
                       BCryptPasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.movieRepository = movieRepository;
        this.reviewService = reviewService;
        this.passwordEncoder = passwordEncoder;
    }

    public User getCurrentUser(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> ApiException.unauthorized("Your account could not be found. Please log in again."));
    }

    public UserProfile getProfile(String username) {
        User user = getCurrentUser(username);
        List<Review> reviews = reviewService.getReviewsByReviewer(username);

        double average = reviews.stream()
                .filter(review -> review.getRating() != null)
                .mapToInt(Review::getRating)
                .average()
                .orElse(0.0);
        long helpfulVotes = reviews.stream().mapToLong(ReviewService::likeCount).sum();

        return new UserProfile(
                user.getUsername(),
                user.getRole() == null ? User.ROLE_USER : user.getRole(),
                memberSince(user),
                reviews.size(),
                watchlistOf(user).size(),
                Math.round(average * 100.0) / 100.0,
                helpfulVotes);
    }

    public void changePassword(String username, ChangePasswordRequest request) {
        User user = getCurrentUser(username);
        if (!passwordEncoder.matches(request.currentPassword(), user.getPassword())) {
            throw ApiException.badRequest("Your current password is incorrect");
        }
        if (request.currentPassword().equals(request.newPassword())) {
            throw ApiException.badRequest("Choose a new password that is different from the current one");
        }
        user.setPassword(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
    }

    public List<String> getWatchlist(String username) {
        return watchlistOf(getCurrentUser(username));
    }

    public List<String> addToWatchlist(String username, String movieId) {
        if (!movieRepository.existsById(movieId)) {
            throw new MovieNotFoundException("Movie not found with id: " + movieId);
        }
        User user = getCurrentUser(username);
        List<String> watchlist = watchlistOf(user);
        if (!watchlist.contains(movieId)) {
            watchlist.add(movieId);
            user.setWatchlistMovieIds(watchlist);
            userRepository.save(user);
        }
        return watchlist;
    }

    public List<String> removeFromWatchlist(String username, String movieId) {
        User user = getCurrentUser(username);
        List<String> watchlist = watchlistOf(user);
        if (watchlist.remove(movieId)) {
            user.setWatchlistMovieIds(watchlist);
            userRepository.save(user);
        }
        return watchlist;
    }

    private static List<String> watchlistOf(User user) {
        return user.getWatchlistMovieIds() == null ? new ArrayList<>() : new ArrayList<>(user.getWatchlistMovieIds());
    }

    private static Instant memberSince(User user) {
        if (user.getCreatedAt() != null) {
            return user.getCreatedAt();
        }
        if (user.getId() != null && ObjectId.isValid(user.getId())) {
            return new ObjectId(user.getId()).getDate().toInstant();
        }
        return null;
    }
}
