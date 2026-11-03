package com.lakshya.moviewrap.service;

import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import com.lakshya.moviewrap.exception.MovieNotFoundException;
import com.lakshya.moviewrap.model.Movie;
import com.lakshya.moviewrap.repository.MovieRepository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

@Service
public class MovieService {

    private final MovieRepository movieRepository;

    public MovieService(MovieRepository movieRepository) {
        this.movieRepository = movieRepository;
    }

    public Movie saveMovie(Movie movie) {
        return movieRepository.save(movie);
    }
    
    public List<Movie> getAllMovies() {
        return movieRepository.findAll();
    }
    
    public Movie getMovieById(String id) {
        return movieRepository.findById(id)
            .orElseThrow(() ->
                new MovieNotFoundException("Movie not found with id: " + id)
            );
    }

    public Movie deleteMovie(String id) {
        Movie movie = movieRepository.findById(id).orElse(null);
        if (movie != null) {
            movieRepository.deleteById(id);
        }
        return movie;
    }

    public Movie updateMovie(String id , Movie updatedMovie){
        Movie existingMovie = movieRepository.findById(id).orElse(null);
        if (existingMovie == null) {
            return null;
        }

        existingMovie.setTitle(updatedMovie.getTitle());
        existingMovie.setGenre(updatedMovie.getGenre());
        existingMovie.setDescription(updatedMovie.getDescription());
        existingMovie.setReleaseYear(updatedMovie.getReleaseYear());
        existingMovie.setPosterUrl(updatedMovie.getPosterUrl());
        existingMovie.setTrailerUrl(updatedMovie.getTrailerUrl());
        existingMovie.setRuntimeMinutes(updatedMovie.getRuntimeMinutes());
        existingMovie.setDirector(updatedMovie.getDirector());
        existingMovie.setCast(updatedMovie.getCast());

        return movieRepository.save(existingMovie);
    }

    public List<Movie> searchMovies(String title) {
        return movieRepository.findByTitleContainingIgnoreCase(title);
    }
    
    public List<Movie> getMoviesSortedByPopularity() {
        Sort sort = Sort.by(Sort.Direction.DESC, "totalReviews", "averageRating");
        return movieRepository.findAll(sort);
    }

    public List<Movie> getMoviesSortedByRating() {

        Sort sort = Sort.by(
                Sort.Direction.DESC,
                "averageRating"
        );

        return movieRepository.findAll(sort);
    }

    public List<Movie> getMoviesByGenre(String genre) {
        return movieRepository.findByGenreIgnoreCase(genre);
    }

    public Page<Movie> getMoviesPaginated(Pageable pageable) {
        return movieRepository.findAll(pageable);
    }
}