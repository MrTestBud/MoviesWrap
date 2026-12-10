package com.lakshya.moviewrap.model;

import java.time.Instant;
import java.util.List;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
@Document(collection = "movies")
public class Movie {

    @Id
    private String id;

    @NotBlank(message = "Title is required")
    @Size(max = 200, message = "Title must be at most 200 characters")
    private String title;

    @NotBlank(message = "Genre is required")
    @Size(max = 40, message = "Genre must be at most 40 characters")
    private String genre;

    @NotBlank(message = "Description is required")
    @Size(max = 2000, message = "Description must be at most 2000 characters")
    private String description;

    @Min(value = 1888, message = "Release year looks too early")
    @Max(value = 2100, message = "Release year looks too far in the future")
    private Integer releaseYear;

    @Size(max = 1000, message = "Poster URL is too long")
    private String posterUrl;

    @Size(max = 1000, message = "Trailer URL is too long")
    private String trailerUrl;

    @Min(value = 1, message = "Runtime must be at least 1 minute")
    @Max(value = 1000, message = "Runtime looks too long")
    private Integer runtimeMinutes;

    @Size(max = 200, message = "Director must be at most 200 characters")
    private String director;

    private List<String> cast;

    // Maintained by the server from the reviews collection.
    private Double averageRating = 0.0;
    private Integer totalReviews = 0;

    private Instant createdAt;
}
