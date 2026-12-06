package com.bookswap.backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.bookswap.backend.entity.Book;

@Repository
public interface BookRepository
        extends JpaRepository<Book, Long> {

    Page<Book> findByStatus(
            String status, Pageable pageable);

    List<Book> findBySellerId(Long sellerId);

    Optional<Book> findByIdAndSellerId(
            Long id, Long sellerId);

    Page<Book> findByCategoryIgnoreCaseAndStatus(
            String category,
            String status,
            Pageable pageable);

    Page<Book> findByStatusAndTitleContainingIgnoreCase(
            String status,
            String title,
            Pageable pageable);

    Page<Book> findByStatusAndAuthorContainingIgnoreCase(
            String status,
            String author,
            Pageable pageable);
}