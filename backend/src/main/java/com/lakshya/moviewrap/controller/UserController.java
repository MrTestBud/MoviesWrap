package com.lakshya.moviewrap.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.lakshya.moviewrap.dto.ChangePasswordRequest;
import com.lakshya.moviewrap.dto.UserProfile;
import com.lakshya.moviewrap.service.UserService;

import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/users/me")
@Tag(name = "Account")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    public UserProfile profile(Authentication auth) {
        return userService.getProfile(auth.getName());
    }

    @PutMapping("/password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changePassword(@Valid @RequestBody ChangePasswordRequest request, Authentication auth) {
        userService.changePassword(auth.getName(), request);
    }

    @GetMapping("/watchlist")
    public List<String> getWatchlist(Authentication auth) {
        return userService.getWatchlist(auth.getName());
    }

    @PostMapping("/watchlist/{movieId}")
    public List<String> add(@PathVariable String movieId, Authentication auth) {
        return userService.addToWatchlist(auth.getName(), movieId);
    }

    @DeleteMapping("/watchlist/{movieId}")
    public List<String> remove(@PathVariable String movieId, Authentication auth) {
        return userService.removeFromWatchlist(auth.getName(), movieId);
    }
}
