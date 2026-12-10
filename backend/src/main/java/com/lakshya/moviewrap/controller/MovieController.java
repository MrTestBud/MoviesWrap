package com.lakshya.moviewrap.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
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

import com.lakshya.moviewrap.dto.PageResponse;
import com.lakshya.moviewrap.model.Movie;
import com.lakshya.moviewrap.service.MovieService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/movies")
@Tag(name = "Movies")
public class MovieController {

    private final MovieService movieService;

    public MovieController(MovieService movieService) {
        this.movieService = movieService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Add a movie (admin only)")
    public Movie addMovie(@Valid @RequestBody Movie movie) {
        return movieService.saveMovie(movie);
    }

    @GetMapping
    @Operation(summary = "All movies, sorted by title")
    public List<Movie> getMovies() {
        return movieService.getAllMovies();
    }

    @GetMapping("/popular")
    public List<Movie> getMoviesPopular() {
        return movieService.getMoviesSortedByPopularity();
    }

    @GetMapping("/sorted")
    public List<Movie> getMoviesSortedByRating() {
        return movieService.getMoviesSortedByRating();
    }

    @GetMapping("/genres")
    @Operation(summary = "Distinct genres in the catalog")
    public List<String> getGenres() {
        return movieService.getGenres();
    }

    @GetMapping("/genre/{genre}")
    public List<Movie> getMoviesByGenre(@PathVariable String genre) {
        return movieService.getMoviesByGenre(genre);
    }

    @GetMapping("/search")
    public List<Movie> searchMovies(@RequestParam String title) {
        return movieService.searchMovies(title);
    }

    @GetMapping("/batch")
    @Operation(summary = "Several movies by id, in the order given (max 100)")
    public List<Movie> getMoviesByIds(@RequestParam List<String> ids) {
        return movieService.getMoviesByIds(ids);
    }

    @GetMapping("/page")
    @Operation(summary = "Browse with search, filters, sort (rating|popular|newest|oldest|title|added|lowest) and pagination")
    public PageResponse<Movie> browse(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String genre,
            @RequestParam(required = false) Double minRating,
            @RequestParam(defaultValue = "rating") String sort,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        return PageResponse.from(movieService.browse(q, genre, minRating, sort, page, size));
    }

    @GetMapping("/{id}")
    public Movie getMovieById(@PathVariable String id) {
        return movieService.getMovieById(id);
    }

    @GetMapping("/{id}/similar")
    @Operation(summary = "Highest rated movies in the same genre")
    public List<Movie> getSimilar(@PathVariable String id, @RequestParam(defaultValue = "8") int limit) {
        return movieService.getSimilarMovies(id, limit);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a movie (admin only)")
    public Movie updateMovie(@PathVariable String id, @Valid @RequestBody Movie updatedMovie) {
        return movieService.updateMovie(id, updatedMovie);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a movie with its reviews (admin only)")
    public Movie deleteMovie(@PathVariable String id) {
        return movieService.deleteMovie(id);
    }
}
