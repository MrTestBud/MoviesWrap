package com.lakshya.moviewrap.dto;

import java.time.Instant;

public record UserProfile(
        String username,
        String role,
        Instant memberSince,
        long reviewCount,
        int watchlistCount,
        double averageRatingGiven,
        long helpfulVotesReceived) {
}
