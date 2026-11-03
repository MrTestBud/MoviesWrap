package com.lakshya.moviewrap.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;


import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import com.lakshya.moviewrap.model.Movie;
import com.lakshya.moviewrap.service.MovieService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/movies")
public class MovieController {

    private final MovieService movieService;

    public MovieController(MovieService movieService) {
        this.movieService = movieService;
    }

    @PostMapping
    public Movie addMovie(@Valid @RequestBody Movie movie) {
        return movieService.saveMovie(movie);
    }

    // GET ALL MOVIES
    @GetMapping
    public List<Movie> getMovies() {
        return movieService.getAllMovies();
    }

    // GET MOVIES SORTED BY POPULARITY
    @GetMapping("/popular")
    public List<Movie> getMoviesPopular() {
        return movieService.getMoviesSortedByPopularity();
    }

    // GET MOVIES SORTED BY RATING
    @GetMapping("/sorted")
    public List<Movie> getMoviesSortedByRating() {
        return movieService.getMoviesSortedByRating();
    }

    // GET MOVIES BY GENRE
    @GetMapping("/genre/{genre}")
    public List<Movie> getMoviesByGenre(@PathVariable String genre) {
        return movieService.getMoviesByGenre(genre);
    }

    // GET MOVIE BY ID
    @GetMapping("/{id}")
    public ResponseEntity<Movie> getMovieById(@PathVariable String id) {

        Movie movie = movieService.getMovieById(id);
        if (movie == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(movie);
    }

    // DELETE MOVIE BY ID
    @DeleteMapping("/{id}")
    public ResponseEntity<Movie> deleteMovie(@PathVariable String id) {
        Movie deletedMovie = movieService.deleteMovie(id);
        if (deletedMovie == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(deletedMovie);
    }

    // UPDATE MOVIE BY ID
    @PutMapping("/{id}")
    public ResponseEntity<Movie> updateMovie(
            @PathVariable String id,
            @RequestBody Movie updatedMovie) {
        Movie movie = movieService.updateMovie(id, updatedMovie);
        if (movie == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(movie);
    }
    
    // SEARCH MOVIES BY TITLE
    @GetMapping("/search")
    public List<Movie> searchMovies(@RequestParam String title) {
        return movieService.searchMovies(title);
    }

    // GET MOVIES WITH PAGINATION
    @GetMapping("/page")
    public Page<Movie> getMoviesPaginated(Pageable pageable) {
    return movieService.getMoviesPaginated(pageable);
    }
}