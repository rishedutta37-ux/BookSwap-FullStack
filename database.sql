
-- ==========================================
-- BookSwap - MCA Minor Project
-- Developer: Protyush Dutta
-- University: Techno India University
-- Database: MySQL
-- Version: 1.0
-- ==========================================

CREATE DATABASE IF NOT EXISTS bookswap_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE bookswap_db;

-- Users Table

CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(254) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'USER',
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME(6) NOT NULL
        DEFAULT CURRENT_TIMESTAMP(6)
);

-- Books Table

CREATE TABLE IF NOT EXISTS books (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    author VARCHAR(150) NOT NULL,
    category VARCHAR(100) NOT NULL,
    book_condition VARCHAR(50) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    description VARCHAR(2000),
    location VARCHAR(200),
    image_url VARCHAR(500),
    seller_id BIGINT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'AVAILABLE',
    created_at DATETIME(6) NOT NULL
        DEFAULT CURRENT_TIMESTAMP(6),

    CONSTRAINT fk_books_seller
        FOREIGN KEY (seller_id)
        REFERENCES users(id)
);

-- Database verification

SHOW TABLES;

DESCRIBE users;

DESCRIBE books;
