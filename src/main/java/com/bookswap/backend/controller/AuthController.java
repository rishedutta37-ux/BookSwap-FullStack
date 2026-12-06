package com.bookswap.backend.controller;

import java.util.Map;

import jakarta.validation.Valid;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;

import com.bookswap.backend.dto.RegisterRequest;
import com.bookswap.backend.service.UserService;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;

    public AuthController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/csrf")
    public CsrfToken csrf(CsrfToken token) {
        return token;
    }

    @PostMapping("/register")
    public ResponseEntity<Map<String, String>> register(
            @Valid @RequestBody RegisterRequest request) {

        try {

            userService.register(request);

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(Map.of(
                        "message",
                        "Registration successful!"
                    ));

        } catch (IllegalArgumentException |
                 DataIntegrityViolationException ex) {

            return ResponseEntity
                    .badRequest()
                    .body(Map.of(
                        "message",
                        "Unable to register. Check your details."
                    ));
        }
    }
}