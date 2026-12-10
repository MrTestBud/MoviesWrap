package com.lakshya.moviewrap.service;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class LoginRateLimiterTest {

    @Test
    void blocksAfterTooManyFailuresAndResetsOnSuccess() {
        LoginRateLimiter limiter = new LoginRateLimiter();
        for (int i = 0; i < LoginRateLimiter.MAX_FAILURES; i++) {
            assertThat(limiter.isBlocked("ip|user")).isFalse();
            limiter.recordFailure("ip|user");
        }
        assertThat(limiter.isBlocked("ip|user")).isTrue();
        assertThat(limiter.isBlocked("ip|someone-else")).isFalse();

        limiter.reset("ip|user");
        assertThat(limiter.isBlocked("ip|user")).isFalse();
    }
}
