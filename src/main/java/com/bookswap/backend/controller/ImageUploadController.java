package com.bookswap.backend.controller;

import java.security.Principal;
import java.util.Locale;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.bookswap.backend.entity.Book;
import com.bookswap.backend.entity.User;
import com.bookswap.backend.repository.BookRepository;
import com.bookswap.backend.repository.UserRepository;
import com.bookswap.backend.service.ImageUploadService;

@RestController
@RequestMapping("/api/books")
public class ImageUploadController {

    private final ImageUploadService imageUploadService;

    private final BookRepository bookRepository;

    private final UserRepository userRepository;

    public ImageUploadController(
            ImageUploadService imageUploadService,
            BookRepository bookRepository,
            UserRepository userRepository) {

        this.imageUploadService = imageUploadService;
        this.bookRepository = bookRepository;
        this.userRepository = userRepository;
    }

    @PostMapping(
        value = "/{bookId}/image",
        consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<?> uploadBookImage(

            @PathVariable Long bookId,

            @RequestParam("file") MultipartFile file,

            Principal principal) {

        // Verify authentication

        if (principal == null) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Please log in first."
            );
        }

        String email = principal.getName()
                .trim()
                .toLowerCase(Locale.ROOT);

        // Find logged-in seller

        User seller = userRepository.findByEmail(email)
                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "User not found."
                    )
                );

        // Verify book ownership

        Book book = bookRepository
                .findByIdAndSellerId(
                    bookId,
                    seller.getId()
                )
                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Book not found."
                    )
                );

        // Upload image

        String imageUrl =
                imageUploadService.uploadImage(file);

        // Save image URL in MySQL

        book.setImageUrl(imageUrl);

        bookRepository.save(book);

        return ResponseEntity.ok(
                Map.of(
                    "message", "Image uploaded successfully",
                    "bookId", book.getId(),
                    "imageUrl", imageUrl
                )
        );
    }
}