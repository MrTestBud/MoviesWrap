package com.lakshya.moviewrap.config;

import java.io.InputStream;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.index.Index;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;

import com.lakshya.moviewrap.model.Movie;
import com.lakshya.moviewrap.model.Review;
import com.lakshya.moviewrap.model.User;
import com.lakshya.moviewrap.repository.MovieRepository;
import com.lakshya.moviewrap.repository.UserRepository;

import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;

/**
 * Runs once on startup:
 *  1. creates the MongoDB indexes the queries rely on,
 *  2. creates or promotes the admin account from ADMIN_USERNAME / ADMIN_PASSWORD,
 *  3. inserts the starter movie catalog when the database has no movies yet.
 */
@Component
public class DataInitializer implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);
    private static final String DEV_SECRET = "my-super-secret-key-for-moviewrap-jwt-123456";

    private final MongoTemplate mongoTemplate;
    private final MovieRepository movieRepository;
    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder;
    private final ObjectMapper objectMapper;

    @Value("${moviewrap.admin.username:}")
    private String adminUsername;

    @Value("${moviewrap.admin.password:}")
    private String adminPassword;

    @Value("${moviewrap.seed.enabled:true}")
    private boolean seedEnabled;

    @Value("${moviewrap.jwt.secret}")
    private String jwtSecret;

    public DataInitializer(MongoTemplate mongoTemplate,
                           MovieRepository movieRepository,
                           UserRepository userRepository,
                           BCryptPasswordEncoder passwordEncoder,
                           ObjectMapper objectMapper) {
        this.mongoTemplate = mongoTemplate;
        this.movieRepository = movieRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.objectMapper = objectMapper;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (DEV_SECRET.equals(jwtSecret)) {
            log.warn("Using the built-in development JWT secret. Set JWT_SECRET before deploying!");
        }
        createIndexes();
        ensureAdmin();
        seedMovies();
    }

    private void createIndexes() {
        safeIndex(User.class, new Index().on("username", Sort.Direction.ASC).unique().named("username_unique"));
        safeIndex(Review.class, new Index().on("movieId", Sort.Direction.ASC).named("movieId"));
        safeIndex(Review.class, new Index().on("reviewerName", Sort.Direction.ASC).named("reviewerName"));
        safeIndex(Movie.class, new Index().on("genre", Sort.Direction.ASC).named("genre"));
        safeIndex(Movie.class, new Index().on("averageRating", Sort.Direction.DESC).named("averageRating"));
    }

    private void safeIndex(Class<?> type, Index index) {
        try {
            mongoTemplate.indexOps(type).createIndex(index);
        } catch (RuntimeException e) {
            // e.g. duplicate usernames already in an old database: keep running, just log it.
            log.warn("Could not create index on {}: {}", type.getSimpleName(), e.getMessage());
        }
    }

    private void ensureAdmin() {
        String username = adminUsername == null ? "" : adminUsername.trim();
        if (username.isEmpty()) {
            return;
        }

        User existing = userRepository.findByUsername(username).orElse(null);
        if (existing != null) {
            if (!existing.isAdmin()) {
                existing.setRole(User.ROLE_ADMIN);
                userRepository.save(existing);
                log.info("Promoted '{}' to admin", username);
            }
            return;
        }

        if (adminPassword == null || adminPassword.length() < 6) {
            log.warn("ADMIN_USERNAME '{}' does not exist yet. Set ADMIN_PASSWORD (6+ chars) to create it, "
                    + "or register that username and restart.", username);
            return;
        }

        User admin = new User();
        admin.setUsername(username);
        admin.setPassword(passwordEncoder.encode(adminPassword));
        admin.setRole(User.ROLE_ADMIN);
        admin.setWatchlistMovieIds(new ArrayList<>());
        admin.setCreatedAt(Instant.now());
        userRepository.save(admin);
        log.info("Created admin account '{}'", username);
    }

    private void seedMovies() {
        if (!seedEnabled || movieRepository.count() > 0) {
            return;
        }
        try (InputStream input = new ClassPathResource("seed/movies.json").getInputStream()) {
            List<Movie> movies = objectMapper.readValue(input, new TypeReference<List<Movie>>() { });
            Instant now = Instant.now();
            movies.forEach(movie -> {
                movie.setId(null);
                movie.setAverageRating(0.0);
                movie.setTotalReviews(0);
                movie.setCreatedAt(now);
            });
            movieRepository.saveAll(movies);
            log.info("Seeded {} starter movies", movies.size());
        } catch (Exception e) {
            log.warn("Could not seed starter movies: {}", e.getMessage());
        }
    }
}
