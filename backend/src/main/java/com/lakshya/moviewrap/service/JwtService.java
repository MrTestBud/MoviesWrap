package com.lakshya.moviewrap.service;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Date;

import javax.crypto.SecretKey;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

@Service
public class JwtService {

    static final String ROLE_CLAIM = "role";

    private final SecretKey key;
    private final Duration lifetime;

    public JwtService(
            @Value("${moviewrap.jwt.secret}") String secret,
            @Value("${moviewrap.jwt.expiration-hours:72}") long expirationHours) {
        byte[] bytes = secret.getBytes(StandardCharsets.UTF_8);
        if (bytes.length < 32) {
            throw new IllegalStateException(
                    "JWT_SECRET must be at least 32 characters long (currently " + bytes.length + ")");
        }
        this.key = Keys.hmacShaKeyFor(bytes);
        this.lifetime = Duration.ofHours(Math.max(1, expirationHours));
    }

    public String generateToken(String username, String role) {
        long now = System.currentTimeMillis();
        return Jwts.builder()
                .subject(username)
                .claim(ROLE_CLAIM, role)
                .issuedAt(new Date(now))
                .expiration(new Date(now + lifetime.toMillis()))
                .signWith(key)
                .compact();
    }

    /** Parses and verifies a token. Throws a JwtException if it is invalid or expired. */
    public Claims parse(String token) {
        return Jwts.parser()
                .verifyWith(key)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    public String extractUsername(String token) {
        return parse(token).getSubject();
    }

    public static String roleOf(Claims claims) {
        Object role = claims.get(ROLE_CLAIM);
        return role instanceof String value && !value.isBlank() ? value : "USER";
    }
}
