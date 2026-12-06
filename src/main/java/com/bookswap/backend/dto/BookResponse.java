package com.bookswap.backend.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.bookswap.backend.entity.Book;

public record BookResponse(

        Long id,
        String title,
        String author,
        String category,
        String bookCondition,
        BigDecimal price,
        String description,
        String location,
        String imageUrl,
        Long sellerId,
        String sellerName,
        String status,
        LocalDateTime createdAt

) {

    public static BookResponse fromEntity(Book book) {

        return new BookResponse(
                book.getId(),
                book.getTitle(),
                book.getAuthor(),
                book.getCategory(),
                book.getBookCondition(),
                book.getPrice(),
                book.getDescription(),
                book.getLocation(),
                book.getImageUrl(),
                book.getSeller().getId(),
                book.getSeller().getName(),
                book.getStatus(),
                book.getCreatedAt()
        );
    }
}