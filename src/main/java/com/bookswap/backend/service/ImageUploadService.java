package com.bookswap.backend.service;

import java.awt.image.BufferedImage;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import javax.imageio.stream.ImageInputStream;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

@Service
public class ImageUploadService {

    @Value("${app.upload.dir}")
    private String uploadDir;

    private static final long MAX_SIZE =
            5L * 1024 * 1024;

    public String uploadImage(MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please select an image."
            );
        }

        if (file.getSize() > MAX_SIZE) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Image must be under 5 MB."
            );
        }

        try (ImageInputStream input =
                ImageIO.createImageInputStream(
                        file.getInputStream())) {

            if (input == null) {
                throw invalidImage();
            }

            var readers = ImageIO.getImageReaders(input);

            if (!readers.hasNext()) {
                throw invalidImage();
            }

            ImageReader reader = readers.next();

            try {

                reader.setInput(input);

                String format =
                        reader.getFormatName().toLowerCase(
                                java.util.Locale.ROOT);

                if (!format.equals("jpeg") &&
                    !format.equals("jpg") &&
                    !format.equals("png")) {

                    throw invalidImage();
                }

                int width = reader.getWidth(0);
                int height = reader.getHeight(0);

                if (width > 6000 || height > 6000 ||
                    (long) width * height > 20000000L) {

                    throw new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "Image dimensions are too large."
                    );
                }

                BufferedImage image = reader.read(0);

                String extension =
                        format.equals("png") ? "png" : "jpg";

                String fileName =
                        UUID.randomUUID() + "." + extension;

                Path directory = Paths.get(uploadDir)
                        .toAbsolutePath()
                        .normalize();

                Files.createDirectories(directory);

                Path destination =
                        directory.resolve(fileName);

                boolean saved = ImageIO.write(
                        image,
                        extension,
                        destination.toFile()
                );

                if (!saved) {
                    Files.deleteIfExists(destination);

                    throw new IOException(
                            "Image could not be saved."
                    );
                }

                return "/uploads/books/" + fileName;

            } finally {
                reader.dispose();
            }

        } catch (IOException e) {

            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Unable to process image.",
                    e
            );
        }
    }

    private ResponseStatusException invalidImage() {

        return new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Only valid JPG, JPEG and PNG images are allowed."
        );
    }
}