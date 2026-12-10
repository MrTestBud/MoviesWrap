package com.lakshya.moviewrap.service;

import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.stereotype.Component;

/**
 * Small in-memory brute-force guard for the login endpoint.
 * After MAX_FAILURES failed attempts for the same client + username within WINDOW,
 * further attempts are rejected until the window expires.
 */
@Component
public class LoginRateLimiter {

    static final int MAX_FAILURES = 8;
    static final Duration WINDOW = Duration.ofMinutes(10);

    private record Attempts(int failures, Instant windowStart) {
    }

    private final Map<String, Attempts> attempts = new ConcurrentHashMap<>();

    public boolean isBlocked(String key) {
        Attempts current = attempts.get(key);
        if (current == null) {
            return false;
        }
        if (current.windowStart().plus(WINDOW).isBefore(Instant.now())) {
            attempts.remove(key);
            return false;
        }
        return current.failures() >= MAX_FAILURES;
    }

    public void recordFailure(String key) {
        Instant now = Instant.now();
        attempts.compute(key, (k, current) -> {
            if (current == null || current.windowStart().plus(WINDOW).isBefore(now)) {
                return new Attempts(1, now);
            }
            return new Attempts(current.failures() + 1, current.windowStart());
        });
        if (attempts.size() > 10_000) {
            attempts.entrySet().removeIf(entry -> entry.getValue().windowStart().plus(WINDOW).isBefore(now));
        }
    }

    public void reset(String key) {
        attempts.remove(key);
    }
}
