package com.lakshya.moviewrap.model;

import java.time.Instant;
import java.util.LinkedHashSet;
import java.util.Set;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
@Document(collection = "reviews")
public class Review {

    @Id
    private String id;

    @NotBlank(message = "Movie id is required")
    private String movieId;

    // Always taken from the JWT, never from the request body.
    private String reviewerName;

    @NotNull(message = "Rating is required")
    @Min(value = 1, message = "Rating must be between 1 and 5")
    @Max(value = 5, message = "Rating must be between 1 and 5")
    private Integer rating;

    @NotBlank(message = "Comment is required")
    @Size(min = 2, max = 2000, message = "Comment must be between 2 and 2000 characters")
    private String comment;

    private Instant createdAt;
    private Instant updatedAt;

    // Usernames of people who marked this review as helpful.
    private Set<String> likedBy = new LinkedHashSet<>();
}
