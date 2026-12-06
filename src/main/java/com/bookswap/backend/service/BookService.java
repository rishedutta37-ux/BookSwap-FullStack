
package com.bookswap.backend.service;

import java.util.List;
import java.util.Locale;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.bookswap.backend.dto.BookRequest;
import com.bookswap.backend.dto.BookResponse;
import com.bookswap.backend.entity.Book;
import com.bookswap.backend.entity.User;
import com.bookswap.backend.repository.BookRepository;
import com.bookswap.backend.repository.UserRepository;

@Service
@Transactional
public class BookService {

    private final BookRepository bookRepository;
    private final UserRepository userRepository;

    public BookService(
            BookRepository bookRepository,
            UserRepository userRepository) {

        this.bookRepository = bookRepository;
        this.userRepository = userRepository;
    }

    // Find authenticated user

    private User findUser(String email) {

        return userRepository.findByEmail(
                email.trim().toLowerCase(Locale.ROOT))

                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.UNAUTHORIZED,
                                "User not found"));
    }

    // Copy request data into book

    private void applyRequest(
            Book book, BookRequest request) {

        book.setTitle(request.getTitle().trim());

        book.setAuthor(request.getAuthor().trim());

        book.setCategory(request.getCategory().trim());

        book.setBookCondition(
                request.getBookCondition().trim());

        book.setPrice(request.getPrice());

        book.setLocation(request.getLocation().trim());

        book.setDescription(
                request.getDescription() == null
                ? null
                : request.getDescription().trim());
    }

    // CREATE: Publish a new book

    public BookResponse createBook(
            BookRequest request, String email) {

        User seller = findUser(email);

        Book book = new Book();

        applyRequest(book, request);

        book.setSeller(seller);

        book.setStatus("AVAILABLE");

        Book savedBook = bookRepository.save(book);

        return BookResponse.fromEntity(savedBook);
    }

    // READ: Get all available books

    @Transactional(readOnly = true)
    public Page<BookResponse> getAllBooks(
            int page, int size) {

        Pageable pageable = PageRequest.of(
                Math.max(0, page),
                Math.min(Math.max(1, size), 50),
                Sort.by("createdAt").descending());

        return bookRepository
                .findByStatus("AVAILABLE", pageable)
                .map(BookResponse::fromEntity);
    }

    // READ: Get a single available book

    @Transactional(readOnly = true)
    public BookResponse getBookById(Long id) {

        Book book = bookRepository.findById(id)

                .filter(b ->
                        "AVAILABLE".equals(b.getStatus()))

                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Book not found"));

        return BookResponse.fromEntity(book);
    }

    // Get books listed by current user

    @Transactional(readOnly = true)
    public List<BookResponse> getMyBooks(String email) {

        User seller = findUser(email);

        return bookRepository
                .findBySellerId(seller.getId())
                .stream()
                .map(BookResponse::fromEntity)
                .toList();
    }

    // UPDATE: Update own book

    public BookResponse updateBook(
            Long id,
            BookRequest request,
            String email) {

        User seller = findUser(email);

        Book book = bookRepository
                .findByIdAndSellerId(id, seller.getId())

                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Book not found"));

        applyRequest(book, request);

        return BookResponse.fromEntity(
                bookRepository.save(book));
    }

    // DELETE: Delete own book

    public void deleteBook(Long id, String email) {

        User seller = findUser(email);

        Book book = bookRepository
                .findByIdAndSellerId(id, seller.getId())

                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Book not found"));

        bookRepository.delete(book);
    }

    // Filter books by category

    @Transactional(readOnly = true)
    public Page<BookResponse> getBooksByCategory(
            String category, int page, int size) {

        Pageable pageable = PageRequest.of(
                Math.max(0, page),
                Math.min(Math.max(1, size), 50),
                Sort.by("createdAt").descending());

        return bookRepository
                .findByCategoryIgnoreCaseAndStatus(
                        category, "AVAILABLE", pageable)
                .map(BookResponse::fromEntity);
    }

    // Search books by title

    @Transactional(readOnly = true)
    public Page<BookResponse> searchBooks(
            String keyword, int page, int size) {

        Pageable pageable = PageRequest.of(
                Math.max(0, page),
                Math.min(Math.max(1, size), 50),
                Sort.by("createdAt").descending());

        return bookRepository
                .findByStatusAndTitleContainingIgnoreCase(
                        "AVAILABLE",
                        keyword.trim(),
                        pageable)
                .map(BookResponse::fromEntity);
    }

    // NEW FEATURE: Mark own book as sold

    public BookResponse markAsSold(
            Long id, String email) {

        User seller = findUser(email);

        Book book = bookRepository
                .findByIdAndSellerId(id, seller.getId())

                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Book not found or access denied"));

        book.setStatus("SOLD");

        Book updatedBook = bookRepository.save(book);

        return BookResponse.fromEntity(updatedBook);
    }

}
