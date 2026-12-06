package com.bookswap.backend.dto;

import java.math.BigDecimal;
import jakarta.validation.constraints.*;

public class BookRequest {

    @NotBlank(message = "Book title is required")
    @Size(max = 200)
    private String title;

    @NotBlank(message = "Author name is required")
    @Size(max = 150)
    private String author;

    @NotBlank(message = "Category is required")
    @Size(max = 100)
    private String category;

    @NotBlank(message = "Book condition is required")
    @Size(max = 50)
    private String bookCondition;

    @NotNull(message = "Price is required")
    @DecimalMin(value = "0.00")
    @DecimalMax(value = "99999999.99")
    @Digits(integer = 8, fraction = 2)
    private BigDecimal price;

    @Size(max = 2000)
    private String description;

    @NotBlank(message = "Pickup location is required")
    @Size(max = 200)
    private String location;

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getAuthor() {
        return author;
    }

    public void setAuthor(String author) {
        this.author = author;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getBookCondition() {
        return bookCondition;
    }

    public void setBookCondition(String bookCondition) {
        this.bookCondition = bookCondition;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public void setPrice(BigDecimal price) {
        this.price = price;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }
}