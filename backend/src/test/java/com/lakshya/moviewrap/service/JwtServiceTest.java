package com.lakshya.moviewrap.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;

class JwtServiceTest {

    private final JwtService jwtService = new JwtService("a-test-secret-that-is-long-enough-123456", 1);

    @Test
    void tokenRoundTripKeepsUsernameAndRole() {
        String token = jwtService.generateToken("lakshya", "ADMIN");
        Claims claims = jwtService.parse(token);
        assertThat(claims.getSubject()).isEqualTo("lakshya");
        assertThat(JwtService.roleOf(claims)).isEqualTo("ADMIN");
    }

    @Test
    void tokenSignedWithAnotherSecretIsRejected() {
        String token = new JwtService("some-other-secret-that-is-long-enough-99", 1).generateToken("x", "USER");
        assertThatThrownBy(() -> jwtService.parse(token)).isInstanceOf(JwtException.class);
    }

    @Test
    void shortSecretsFailFast() {
        assertThatThrownBy(() -> new JwtService("too-short", 1)).isInstanceOf(IllegalStateException.class);
    }
}
