
# BookSwap

### A Web-Based Student Book Exchange and Marketplace System

![Java](https://img.shields.io/badge/Java-25-orange)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-Backend-green)
![MySQL](https://img.shields.io/badge/MySQL-Database-blue)
![Version](https://img.shields.io/badge/Version-1.0-blue)
![Project](https://img.shields.io/badge/Project-MCA%20Minor-purple)

## About the Project

BookSwap is a full-stack web application designed to help
students buy and sell second-hand academic books.

The platform allows students to publish book listings,
browse available books, search by category, upload book
images and manage their listings through a seller dashboard.

The project promotes affordable education, book reuse
and sustainable student communities.

## Developer Information

- Developer: Protyush Dutta
- University: Techno India University
- Course: Master of Computer Applications (MCA)
- Year: 2nd Year
- Semester: 3rd
- Project Type: Minor Project
- Version: 1.0

## Features

### User Authentication

- User registration
- Secure login and logout
- BCrypt password hashing
- Session-based authentication
- CSRF protection
- Protected user routes

### Book Marketplace

- Publish second-hand books
- Browse available books
- Search by title and author
- Category filtering
- Book condition filtering
- Book image uploading
- Dynamic homepage listings
- Pickup location information

### Seller Dashboard

- View personal book listings
- Total book statistics
- Available and sold book statistics
- Edit book details
- Delete book listings
- Mark books as sold
- Filter listings by status
- Seller ownership protection

## Technology Stack

| Layer | Technology |
|-------|------------|
| Frontend | HTML5, CSS3, JavaScript |
| Backend | Java, Spring Boot |
| Security | Spring Security |
| ORM | Spring Data JPA, Hibernate |
| Database | MySQL |
| Build Tool | Maven |
| Server | Embedded Tomcat |
| IDE | Eclipse |
| Version Control | Git and GitHub |

## System Architecture

Browser
    |
    v
HTML / CSS / JavaScript
    |
    v
Spring Security
    |
    v
REST Controllers
    |
    v
Service Layer
    |
    v
JPA Repository Layer
    |
    v
MySQL Database

## Project Structure

    bookswap-backend/
    ├── src/
    │   ├── main/
    │   │   ├── java/com/bookswap/backend/
    │   │   │   ├── config/
    │   │   │   ├── controller/
    │   │   │   ├── dto/
    │   │   │   ├── entity/
    │   │   │   ├── repository/
    │   │   │   ├── security/
    │   │   │   └── service/
    │   │   └── resources/
    │   │       ├── static/
    │   │       └── application.properties
    │   └── test/
    ├── .mvn/
    ├── .gitignore
    ├── database.sql
    ├── pom.xml
    ├── mvnw
    ├── mvnw.cmd
    └── README.md

## Database Design

Database Name: bookswap_db

### Users Table

- id
- name
- email
- password
- role
- enabled
- created_at

### Books Table

- id
- title
- author
- category
- book_condition
- price
- description
- location
- image_url
- seller_id
- status
- created_at

Relationship: One user can publish multiple books.

## REST API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | User login |
| POST | /api/auth/logout | User logout |
| GET | /api/auth/csrf | CSRF token |
| GET | /api/user/me | User profile |
| POST | /api/books | Publish book |
| GET | /api/books | Available books |
| GET | /api/books/{id} | Book details |
| GET | /api/books/my | Seller listings |
| PUT | /api/books/{id} | Update book |
| DELETE | /api/books/{id} | Delete book |
| PATCH | /api/books/{id}/sold | Mark as sold |
| POST | /api/books/{id}/image | Upload image |
| GET | /api/books/category | Category filter |
| GET | /api/books/search | Search books |

Protected write requests require authentication
and a valid CSRF token, except public registration,
which requires a CSRF token but not authentication.

## Installation and Setup

### Prerequisites

- JDK 25
- MySQL Server
- Eclipse IDE or another Java IDE
- Git (for cloning)
- Internet connection for Maven dependencies

### Step 1: Download the Project

Clone or download this repository.

### Step 2: Configure MySQL

Execute database.sql using MySQL Workbench
with an administrative account.

Create a dedicated application database user:

    CREATE USER IF NOT EXISTS
    'bookswap_app'@'localhost'
    IDENTIFIED BY 'YOUR_PRIVATE_PASSWORD';

    GRANT SELECT, INSERT, UPDATE, DELETE,
    CREATE, ALTER, INDEX, REFERENCES
    ON bookswap_db.*
    TO 'bookswap_app'@'localhost';

Replace YOUR_PRIVATE_PASSWORD with a strong private
password before executing the command.

### Step 3: Configure Environment Variable

Set the following environment variable:

    BOOKSWAP_DB_PASSWORD

Its value must match your MySQL application user password.

For Windows PowerShell:

    $env:BOOKSWAP_DB_PASSWORD = "YOUR_PRIVATE_PASSWORD"

Never commit your actual database password to GitHub.

### Step 4: Run the Application

Import the project into Eclipse as an existing Maven project.

Configure BOOKSWAP_DB_PASSWORD in the Eclipse
Run Configuration environment and run
BookswapBackendApplication.java.

Alternatively, on Windows:

    .\mvnw.cmd spring-boot:run

### Step 5: Open BookSwap

Visit:

http://localhost:8081

## Security Implementation

- BCrypt password hashing with cost factor 12
- Spring Security authentication
- CSRF protection
- Session-based access control
- Seller-specific authorization
- Server-side input validation
- Image format and size validation
- Environment-based database credentials

## Testing Results

| Test Category | Reported Result |
|---------------|-----------------|
| CRUD testing | 10/10 passed |
| Final feature testing | 12/12 passed |
| Security verification | 10/10 passed |
| API ownership responses | 3 expected HTTP 404 responses |

These results are based on manual project testing.

Final database confirmation of the API ownership
tests remains pending. These checks do not constitute
a comprehensive security audit.

## Current Limitations

- Local server deployment
- Local image storage
- No integrated online payment system
- No real-time buyer-seller messaging
- Contact Seller is not connected
- No automated password recovery
- No advanced administration dashboard
- No automatic cleanup of unused uploaded images
- College information is not stored during registration

## Future Scope - BookSwap 2.0

The following features are planned for future
major project development:

- AI-powered book recommendations
- Online payment integration
- Real-time chat
- Advanced admin dashboard
- Seller ratings and reviews
- Wishlist
- Email and application notifications
- ISBN barcode scanner
- Cloud database and image storage
- Production deployment

## Project Status

BookSwap Version 1.0 is developed as an MCA minor
project. Core application features are implemented
and manually tested.

Advanced features are reserved for BookSwap 2.0.

## Acknowledgement

This project was developed as part of the Master of
Computer Applications curriculum at Techno India
University.

## Author

Protyush Dutta

MCA Student | Java | Spring Boot | MySQL

---

Developed by Protyush Dutta.
