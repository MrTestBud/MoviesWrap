package com.lakshya.moviewrap.service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Locale;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import com.lakshya.moviewrap.dto.AuthResponse;
import com.lakshya.moviewrap.dto.LoginRequest;
import com.lakshya.moviewrap.dto.RegisterRequest;
import com.lakshya.moviewrap.exception.ApiException;
import com.lakshya.moviewrap.model.User;
import com.lakshya.moviewrap.repository.UserRepository;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final LoginRateLimiter rateLimiter;

    public AuthService(UserRepository userRepository,
                       BCryptPasswordEncoder passwordEncoder,
                       JwtService jwtService,
                       LoginRateLimiter rateLimiter) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.rateLimiter = rateLimiter;
    }

    /** Creates the account and returns a token so the user is signed in right away. */
    public AuthResponse register(RegisterRequest request) {
        String username = request.username().trim();

        if (userRepository.existsByUsernameIgnoreCase(username)) {
            throw ApiException.conflict("That username is already taken");
        }

        User user = new User();
        user.setUsername(username);
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setRole(User.ROLE_USER);
        user.setWatchlistMovieIds(new ArrayList<>());
        user.setCreatedAt(Instant.now());
        userRepository.save(user);

        return toResponse(user);
    }

    public AuthResponse login(LoginRequest request, String clientAddress) {
        String username = request.username().trim();
        String limiterKey = clientAddress + "|" + username.toLowerCase(Locale.ROOT);

        if (rateLimiter.isBlocked(limiterKey)) {
            throw ApiException.tooManyRequests("Too many failed login attempts. Please wait a few minutes and try again.");
        }

        User user = userRepository.findByUsername(username).orElse(null);
        if (user == null || !passwordEncoder.matches(request.password(), user.getPassword())) {
            rateLimiter.recordFailure(limiterKey);
            throw ApiException.unauthorized("Invalid username or password");
        }

        rateLimiter.reset(limiterKey);
        return toResponse(user);
    }

    private AuthResponse toResponse(User user) {
        String role = user.getRole() == null ? User.ROLE_USER : user.getRole();
        return new AuthResponse(jwtService.generateToken(user.getUsername(), role), user.getUsername(), role);
    }
}
