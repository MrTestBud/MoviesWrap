package com.lakshya.moviewrap.service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.regex.Pattern;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.data.support.PageableExecutionUtils;
import org.springframework.stereotype.Service;

import com.lakshya.moviewrap.exception.MovieNotFoundException;
import com.lakshya.moviewrap.model.Movie;
import com.lakshya.moviewrap.model.User;
import com.lakshya.moviewrap.repository.MovieRepository;
import com.lakshya.moviewrap.repository.ReviewRepository;

@Service
public class MovieService {

    public static final int MAX_PAGE_SIZE = 48;

    private final MovieRepository movieRepository;
    private final ReviewRepository reviewRepository;
    private final MongoTemplate mongoTemplate;

    public MovieService(MovieRepository movieRepository,
                        ReviewRepository reviewRepository,
                        MongoTemplate mongoTemplate) {
        this.movieRepository = movieRepository;
        this.reviewRepository = reviewRepository;
        this.mongoTemplate = mongoTemplate;
    }

    public Movie saveMovie(Movie movie) {
        movie.setId(null);
        normalize(movie);
        movie.setAverageRating(0.0);
        movie.setTotalReviews(0);
        movie.setCreatedAt(Instant.now());
        return movieRepository.save(movie);
    }

    public List<Movie> getAllMovies() {
        return movieRepository.findAll(Sort.by("title"));
    }

    public Movie getMovieById(String id) {
        return movieRepository.findById(id)
                .orElseThrow(() -> new MovieNotFoundException("Movie not found with id: " + id));
    }

    /** Deletes the movie together with its reviews and removes it from every watchlist. */
    public Movie deleteMovie(String id) {
        Movie movie = getMovieById(id);
        reviewRepository.deleteByMovieId(id);
        mongoTemplate.updateMulti(
                Query.query(Criteria.where("watchlistMovieIds").is(id)),
                new Update().pull("watchlistMovieIds", id),
                User.class);
        movieRepository.deleteById(id);
        return movie;
    }

    public Movie updateMovie(String id, Movie updatedMovie) {
        Movie existingMovie = getMovieById(id);
        normalize(updatedMovie);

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
        return movieRepository.findByTitleContainingIgnoreCase(title.trim());
    }

    public List<Movie> getMoviesSortedByPopularity() {
        return movieRepository.findAll(sortFor("popular"));
    }

    public List<Movie> getMoviesSortedByRating() {
        return movieRepository.findAll(sortFor("rating"));
    }

    public List<Movie> getMoviesByGenre(String genre) {
        return movieRepository.findByGenreIgnoreCase(genre);
    }

    /**
     * Server-side browse: free-text search across title, director and cast,
     * optional genre and minimum rating filters, a whitelisted sort and pagination.
     */
    public Page<Movie> browse(String q, String genre, Double minRating, String sort, int page, int size) {
        Query query = new Query();

        if (q != null && !q.isBlank()) {
            String pattern = Pattern.quote(q.trim());
            query.addCriteria(new Criteria().orOperator(
                    Criteria.where("title").regex(pattern, "i"),
                    Criteria.where("director").regex(pattern, "i"),
                    Criteria.where("cast").regex(pattern, "i")));
        }
        if (genre != null && !genre.isBlank()) {
            query.addCriteria(Criteria.where("genre").regex("^" + Pattern.quote(genre.trim()) + "$", "i"));
        }
        if (minRating != null && minRating > 0) {
            query.addCriteria(Criteria.where("averageRating").gte(minRating));
        }

        Pageable pageable = PageRequest.of(
                Math.max(0, page),
                Math.min(Math.max(1, size), MAX_PAGE_SIZE),
                sortFor(sort));

        long total = mongoTemplate.count(query, Movie.class);
        List<Movie> content = mongoTemplate.find(query.with(pageable), Movie.class);
        return PageableExecutionUtils.getPage(content, pageable, () -> total);
    }

    /** Returns the requested movies in the order of the ids given; unknown ids are skipped. */
    public List<Movie> getMoviesByIds(List<String> ids) {
        List<String> unique = ids.stream().filter(Objects::nonNull).distinct().limit(100).toList();
        Map<String, Movie> byId = new LinkedHashMap<>();
        movieRepository.findAllById(unique).forEach(movie -> byId.put(movie.getId(), movie));
        List<Movie> ordered = new ArrayList<>();
        for (String id : unique) {
            Movie movie = byId.get(id);
            if (movie != null) {
                ordered.add(movie);
            }
        }
        return ordered;
    }

    public List<Movie> getSimilarMovies(String id, int limit) {
        Movie movie = getMovieById(id);
        int size = Math.min(Math.max(1, limit), 24);
        return movieRepository.findByGenreIgnoreCaseAndIdNot(
                movie.getGenre(), id, PageRequest.of(0, size, sortFor("rating")));
    }

    public List<String> getGenres() {
        return mongoTemplate.findDistinct(new Query(), "genre", Movie.class, String.class).stream()
                .filter(genre -> genre != null && !genre.isBlank())
                .sorted(Comparator.comparing(String::toLowerCase))
                .toList();
    }

    static Sort sortFor(String key) {
        String value = key == null ? "rating" : key.toLowerCase();
        return switch (value) {
            case "popular" -> Sort.by(Sort.Order.desc("totalReviews"), Sort.Order.desc("averageRating"), Sort.Order.asc("title"));
            case "newest" -> Sort.by(Sort.Order.desc("releaseYear"), Sort.Order.asc("title"));
            case "oldest" -> Sort.by(Sort.Order.asc("releaseYear"), Sort.Order.asc("title"));
            case "title" -> Sort.by(Sort.Order.asc("title"));
            case "added" -> Sort.by(Sort.Order.desc("_id"));
            case "lowest" -> Sort.by(Sort.Order.asc("averageRating"), Sort.Order.asc("title"));
            default -> Sort.by(Sort.Order.desc("averageRating"), Sort.Order.desc("totalReviews"), Sort.Order.asc("title"));
        };
    }

    private void normalize(Movie movie) {
        movie.setTitle(trim(movie.getTitle()));
        movie.setGenre(trim(movie.getGenre()));
        movie.setDescription(trim(movie.getDescription()));
        movie.setDirector(blankToNull(movie.getDirector()));
        movie.setPosterUrl(blankToNull(movie.getPosterUrl()));
        movie.setTrailerUrl(blankToNull(movie.getTrailerUrl()));
        if (movie.getCast() != null) {
            movie.setCast(movie.getCast().stream()
                    .map(MovieService::trim)
                    .filter(name -> name != null && !name.isEmpty())
                    .distinct()
                    .limit(30)
                    .toList());
        }
    }

    private static String trim(String value) {
        return value == null ? null : value.trim();
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
