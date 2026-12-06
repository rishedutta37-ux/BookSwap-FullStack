document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("sellForm");
    const imageInput = document.getElementById("book-image");
    const preview = document.getElementById("image-preview");
    const previewContainer = document.getElementById(
        "image-preview-container"
    );

    if (!form) return;

    const submitButton = form.querySelector(
        'button[type="submit"]'
    );

    let previewUrl = null;
    let publishedBookId = null;

    // Validate selected image

    function validateImage(file) {

        if (!file) return true;

        const allowedTypes = ["image/jpeg", "image/png"];

        if (!allowedTypes.includes(file.type)) {
            alert("Only JPG, JPEG and PNG images are allowed.");
            return false;
        }

        if (file.size > 5 * 1024 * 1024) {
            alert("Image must not exceed 5 MB.");
            return false;
        }

        return true;
    }

    // Live image preview

    imageInput.addEventListener("change", () => {

        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
            previewUrl = null;
        }

        const file = imageInput.files[0];

        previewContainer.style.display = "none";
        preview.removeAttribute("src");

        if (!file) return;

        if (!validateImage(file)) {
            imageInput.value = "";
            return;
        }

        previewUrl = URL.createObjectURL(file);

        preview.src = previewUrl;
        previewContainer.style.display = "block";
    });

    // Get CSRF token

    async function getCsrfToken() {

        const response = await fetch("/api/auth/csrf", {
            credentials: "same-origin",
            cache: "no-store"
        });

        if (!response.ok || response.redirected) {
            throw new Error("Unable to get security token.");
        }

        return await response.json();
    }

    // Publish book

    form.addEventListener("submit", async (event) => {

        event.preventDefault();

        if (!form.reportValidity()) return;

        const file = imageInput.files[0];

        if (!validateImage(file)) return;

        const originalButton = submitButton.innerHTML;

        submitButton.disabled = true;
        submitButton.textContent = "Publishing...";

        try {

            // Create book only once

            if (publishedBookId === null) {

                const book = {

                    title: document.getElementById(
                        "book-title"
                    ).value.trim(),

                    author: document.getElementById(
                        "book-author"
                    ).value.trim(),

                    category: document.getElementById(
                        "book-category"
                    ).value,

                    bookCondition: document.getElementById(
                        "book-condition"
                    ).value,

                    price: Number(document.getElementById(
                        "book-price"
                    ).value),

                    location: document.getElementById(
                        "book-location"
                    ).value.trim(),

                    description: document.getElementById(
                        "book-description"
                    ).value.trim()
                };

                const csrf = await getCsrfToken();

                const response = await fetch("/api/books", {

                    method: "POST",

                    credentials: "same-origin",

                    headers: {
                        "Content-Type": "application/json",
                        [csrf.headerName]: csrf.token
                    },

                    body: JSON.stringify(book)
                });

                if (response.redirected ||
                    response.status === 401) {

                    window.location.href = "login.html";
                    return;
                }

                if (!response.ok) {
                    throw new Error(
                        "Book publishing failed. HTTP " +
                        response.status
                    );
                }

                const savedBook = await response.json();

                publishedBookId = savedBook.id;
            }

            // Upload selected image

            if (file) {

                submitButton.textContent = "Uploading image...";

                const formData = new FormData();

                formData.append("file", file);

                const csrf = await getCsrfToken();

                const imageResponse = await fetch(
                    `/api/books/${publishedBookId}/image`,
                    {
                        method: "POST",

                        credentials: "same-origin",

                        headers: {
                            [csrf.headerName]: csrf.token
                        },

                        body: formData
                    }
                );

                if (imageResponse.redirected ||
                    imageResponse.status === 401) {

                    throw new Error(
                        "Session expired. Please log in again."
                    );
                }

                if (!imageResponse.ok) {

                    throw new Error(
                        "Image upload failed. HTTP " +
                        imageResponse.status
                    );
                }

                const imageResult =
                    await imageResponse.json();

                console.log("Uploaded image:", imageResult);
            }

            alert(
                "Book published successfully!\nBook ID: " +
                publishedBookId
            );

            form.reset();

            publishedBookId = null;

            window.location.href = "books.html";

        } catch (error) {

            console.error(error);

            if (publishedBookId !== null) {

                alert(
                    "Book ID " + publishedBookId +
                    " has been saved, but the image upload failed.\n" +
                    error.message +
                    "\nYou can retry without creating another book."
                );

            } else {

                alert(error.message);
            }

        } finally {

            submitButton.disabled = false;
            submitButton.innerHTML = originalButton;
        }
    });
});