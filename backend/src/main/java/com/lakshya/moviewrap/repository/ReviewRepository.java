package com.lakshya.moviewrap.repository;

import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.repository.MongoRepository;

import com.lakshya.moviewrap.model.Review;

public interface ReviewRepository extends MongoRepository<Review, String> {

    List<Review> findByMovieId(String movieId);

    List<Review> findByMovieId(String movieId, Sort sort);

    List<Review> findByReviewerNameIgnoreCase(String reviewerName, Sort sort);

    List<Review> findAllBy(Pageable pageable);

    long countByReviewerNameIgnoreCase(String reviewerName);

    boolean existsByMovieIdAndReviewerNameIgnoreCase(String movieId, String reviewerName);

    void deleteByMovieId(String movieId);
}
