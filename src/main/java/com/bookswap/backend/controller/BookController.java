
package com.bookswap.backend.controller;

import java.security.Principal;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.bookswap.backend.dto.BookRequest;
import com.bookswap.backend.dto.BookResponse;
import com.bookswap.backend.service.BookService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/books")
public class BookController {

    private final BookService bookService;

    public BookController(BookService bookService) {

        this.bookService = bookService;
    }

    // CREATE: Publish a new book

    @PostMapping
    public ResponseEntity<BookResponse> createBook(
            @Valid @RequestBody BookRequest request,
            Principal principal) {

        BookResponse response = bookService.createBook(
                request, principal.getName());

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // READ: Get all available books

    @GetMapping
    public Page<BookResponse> getAllBooks(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {

        return bookService.getAllBooks(page, size);
    }

    // READ: Get book details

    @GetMapping("/{id}")
    public BookResponse getBookById(
            @PathVariable Long id) {

        return bookService.getBookById(id);
    }

    // Get current user's listings

    @GetMapping("/my")
    public List<BookResponse> getMyBooks(
            Principal principal) {

        return bookService.getMyBooks(
                principal.getName());
    }

    // UPDATE: Update own book

    @PutMapping("/{id}")
    public BookResponse updateBook(
            @PathVariable Long id,
            @Valid @RequestBody BookRequest request,
            Principal principal) {

        return bookService.updateBook(
                id, request, principal.getName());
    }

    // DELETE: Delete own book

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBook(
            @PathVariable Long id,
            Principal principal) {

        bookService.deleteBook(
                id, principal.getName());

        return ResponseEntity.noContent().build();
    }

    // Filter by category

    @GetMapping("/category")
    public Page<BookResponse> getBooksByCategory(
            @RequestParam String category,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {

        return bookService.getBooksByCategory(
                category, page, size);
    }

    // Search books

    @GetMapping("/search")
    public Page<BookResponse> searchBooks(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {

        return bookService.searchBooks(
                keyword, page, size);
    }

    // NEW FEATURE: Mark own book as sold

    @PatchMapping("/{id}/sold")
    public ResponseEntity<BookResponse> markAsSold(
            @PathVariable Long id,
            Principal principal) {

        BookResponse response = bookService.markAsSold(
                id, principal.getName());

        return ResponseEntity.ok(response);
    }

}
