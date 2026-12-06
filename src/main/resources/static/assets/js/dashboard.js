
document.addEventListener("DOMContentLoaded", async () => {

    const grid = document.getElementById("my-book-grid");
    const message = document.getElementById("dashboard-message");
    const statusFilter = document.getElementById("status-filter");

    const editDialog = document.getElementById("edit-book-dialog");
    const editForm = document.getElementById("edit-book-form");
    const cancelEdit = document.getElementById("cancel-edit");
    const saveEdit = document.getElementById("save-edit");

    let books = [];
    let saving = false;

    // Default book cover

    const placeholder = "data:image/svg+xml," +
        encodeURIComponent(
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400">' +
            '<rect width="300" height="400" fill="#e8eef7"/>' +
            '<rect x="75" y="90" width="150" height="190" rx="8" fill="#2563eb"/>' +
            '<path d="M100 125h100M100 150h100" stroke="white" stroke-width="5"/>' +
            '<text x="150" y="325" text-anchor="middle" font-size="18" fill="#334155">No book photo</text>' +
            '</svg>'
        );

    // Create HTML elements safely

    function element(tag, className, text) {

        const node = document.createElement(tag);

        if (className) {
            node.className = className;
        }

        if (text !== undefined) {
            node.textContent = text;
        }

        return node;
    }

    // Fetch backend data

    async function fetchData(url) {

        const response = await fetch(url, {
            credentials: "same-origin",
            cache: "no-store"
        });

        if (response.redirected || response.status === 401) {

            window.location.href = "login.html";

            throw new Error("Please log in.");
        }

        if (!response.ok) {

            throw new Error("HTTP " + response.status);
        }

        return await response.json();
    }

    // Secure requests with CSRF protection

    async function secureRequest(url, method, data) {

        const csrf = await fetchData("/api/auth/csrf");

        const headers = {
            [csrf.headerName]: csrf.token
        };

        const options = {
            method: method,
            credentials: "same-origin",
            headers: headers
        };

        if (data !== undefined) {

            headers["Content-Type"] = "application/json";

            options.body = JSON.stringify(data);
        }

        const response = await fetch(url, options);

        if (response.redirected || response.status === 401) {

            window.location.href = "login.html";

            throw new Error("Session expired.");
        }

        if (response.status === 403) {

            throw new Error(
                "Access denied. Please refresh and try again."
            );
        }

        if (response.status === 404) {

            throw new Error(
                "Book not found or access denied."
            );
        }

        if (response.status === 400) {

            throw new Error(
                "Please check your book details."
            );
        }

        if (!response.ok) {

            throw new Error(
                "Request failed: " + response.status
            );
        }

        return response;
    }

    // Load seller profile

    async function loadProfile() {

        const user = await fetchData("/api/user/me");

        document.getElementById("seller-name")
            .textContent = user.name;
    }

    // Dashboard statistics

    function updateStats() {

        document.getElementById("total-books")
            .textContent = books.length;

        document.getElementById("available-books")
            .textContent = books.filter(
                book => book.status === "AVAILABLE"
            ).length;

        document.getElementById("sold-books")
            .textContent = books.filter(
                book => book.status === "SOLD"
            ).length;
    }

    // Set dropdown value

    function setSelectValue(id, value) {

        const select = document.getElementById(id);

        const exists = Array.from(select.options)
            .some(option => option.value === value);

        if (value && !exists) {

            select.add(new Option(value, value));
        }

        select.value = value || "";
    }

    // Open Edit Book popup

    function openEditDialog(book) {

        if (saving) {
            return;
        }

        document.getElementById("edit-book-id")
            .value = book.id;

        document.getElementById("edit-title")
            .value = book.title || "";

        document.getElementById("edit-author")
            .value = book.author || "";

        setSelectValue("edit-category", book.category);

        setSelectValue("edit-condition", book.bookCondition);

        document.getElementById("edit-price")
            .value = book.price;

        document.getElementById("edit-location")
            .value = book.location || "";

        document.getElementById("edit-description")
            .value = book.description || "";

        editDialog.showModal();
    }

    // Close Edit popup

    cancelEdit.addEventListener("click", () => {

        if (!saving) {
            editDialog.close();
        }
    });

    editDialog.addEventListener("cancel", event => {

        if (saving) {
            event.preventDefault();
        }
    });

    // UPDATE BOOK

    editForm.addEventListener("submit", async event => {

        event.preventDefault();

        if (saving || !editForm.reportValidity()) {
            return;
        }

        const id = document.getElementById("edit-book-id").value;

        const data = {

            title: document.getElementById("edit-title")
                .value.trim(),

            author: document.getElementById("edit-author")
                .value.trim(),

            category: document.getElementById("edit-category")
                .value,

            bookCondition: document.getElementById("edit-condition")
                .value,

            price: Number(
                document.getElementById("edit-price").value
            ),

            location: document.getElementById("edit-location")
                .value.trim(),

            description: document.getElementById("edit-description")
                .value.trim()
        };

        if (!data.title || !data.author ||
            !data.location || !data.description) {

            alert("Please complete all required fields.");

            return;
        }

        saving = true;

        saveEdit.disabled = true;
        cancelEdit.disabled = true;

        const closeButton = editDialog.querySelector(".dialog-close");

        if (closeButton) {
            closeButton.disabled = true;
        }

        const originalText = saveEdit.innerHTML;

        saveEdit.textContent = "Saving...";

        try {

            const response = await secureRequest(
                "/api/books/" + encodeURIComponent(id),
                "PUT",
                data
            );

            const updatedBook = await response.json();

            books = books.map(book =>
                String(book.id) === id ? updatedBook : book
            );

            editDialog.close();

            updateStats();

            renderBooks();

            alert("Book updated successfully!");

        } catch (error) {

            console.error("Update error:", error);

            alert(error.message);

        } finally {

            saving = false;

            saveEdit.disabled = false;
            cancelEdit.disabled = false;

            if (closeButton) {
                closeButton.disabled = false;
            }

            saveEdit.innerHTML = originalText;
        }

    });

    // DELETE BOOK

    async function deleteBook(book, button) {

        const confirmed = confirm(
            'Are you sure you want to permanently delete "' +
            book.title +
            '"?\n\nThis action cannot be undone.'
        );

        if (!confirmed) {
            return;
        }

        const card = button.closest(".book-card");

        const buttons = Array.from(
            card.querySelectorAll("button")
        );

        const previousStates = buttons.map(b => b.disabled);

        buttons.forEach(b => b.disabled = true);

        button.textContent = "Deleting...";

        try {

            await secureRequest(
                "/api/books/" + encodeURIComponent(book.id),
                "DELETE"
            );

            books = books.filter(
                item => item.id !== book.id
            );

            updateStats();

            renderBooks();

            alert("Book deleted successfully!");

        } catch (error) {

            console.error("Delete error:", error);

            alert(error.message);

            buttons.forEach((b, i) => {
                b.disabled = previousStates[i];
            });

            button.textContent = "Delete";
        }
    }

    // MARK BOOK AS SOLD

    async function markAsSold(book, button) {

        if (book.status === "SOLD") {
            return;
        }

        const confirmed = confirm(
            'Are you sure you want to mark "' +
            book.title +
            '" as sold?\n\nIt will be removed from the public marketplace.'
        );

        if (!confirmed) {
            return;
        }

        const card = button.closest(".book-card");

        const buttons = Array.from(
            card.querySelectorAll("button")
        );

        const previousStates = buttons.map(b => b.disabled);

        buttons.forEach(b => b.disabled = true);

        button.textContent = "Updating...";

        try {

            const response = await secureRequest(
                "/api/books/" +
                encodeURIComponent(book.id) +
                "/sold",
                "PATCH"
            );

            const updatedBook = await response.json();

            books = books.map(item =>
                item.id === book.id ? updatedBook : item
            );

            updateStats();

            renderBooks();

            alert("Book marked as sold successfully!");

        } catch (error) {

            console.error("Sold update error:", error);

            alert(error.message);

            buttons.forEach((b, i) => {
                b.disabled = previousStates[i];
            });

            button.textContent = "Mark as Sold";
        }
    }

    // Create individual book card

    function createBookCard(book) {

        const article = element("article", "book-card");

        const cover = element("div", "book-cover");

        const img = element("img");

        const imageUrl = String(book.imageUrl || "");

        const validImage =
            /^\/uploads\/books\/[a-f0-9-]{36}\.(jpg|png)$/i
                .test(imageUrl);

        img.src = validImage ? imageUrl : placeholder;

        img.alt = "Cover of " + book.title;

        img.loading = "lazy";

        img.addEventListener("error", () => {

            img.src = placeholder;

        }, { once: true });

        cover.appendChild(img);

        const body = element("div", "book-body");

        const title = element("h3", "", book.title);

        const meta = element("div", "book-meta");

        const category = element(
            "span",
            "pill",
            book.category
        );

        const condition = element(
            "span",
            "pill",
            book.bookCondition
        );

        const status = element(
            "span",
            book.status === "SOLD"
                ? "pill pill-yellow"
                : "pill pill-green",
            book.status
        );

        meta.append(category, condition, status);

        const price = element(
            "p",
            "price",
            "₹" + Number(book.price).toFixed(2)
        );

        const author = element(
            "p",
            "muted",
            "Author: " + book.author
        );

        const description = element(
            "p",
            "muted",
            book.description || "No description"
        );

        const location = element(
            "p",
            "muted",
            "Pickup: " + (book.location || "Not specified")
        );

        // Dashboard action buttons

        const actions = element(
            "div",
            "dashboard-actions"
        );

        // Edit button

        const editButton = element(
            "button",
            "btn btn-edit",
            "Edit"
        );

        editButton.type = "button";

        editButton.addEventListener("click", () => {

            openEditDialog(book);
        });

        // Mark as Sold button

        const soldButton = element(
            "button",
            "btn btn-sold",
            book.status === "SOLD"
                ? "Already Sold"
                : "Mark as Sold"
        );

        soldButton.type = "button";

        soldButton.disabled = book.status === "SOLD";

        soldButton.addEventListener("click", () => {

            markAsSold(book, soldButton);
        });

        // Delete button

        const deleteButton = element(
            "button",
            "btn btn-delete",
            "Delete"
        );

        deleteButton.type = "button";

        deleteButton.addEventListener("click", () => {

            deleteBook(book, deleteButton);
        });

        actions.append(
            editButton,
            soldButton,
            deleteButton
        );

        body.append(
            title,
            meta,
            price,
            author,
            description,
            location,
            actions
        );

        article.append(cover, body);

        return article;
    }

    // Render books according to status

    function renderBooks() {

        const selectedStatus = statusFilter.value;

        const filteredBooks = books.filter(book =>

            selectedStatus === "ALL" ||
            book.status === selectedStatus
        );

        grid.replaceChildren();

        if (filteredBooks.length === 0) {

            message.style.display = "block";

            message.textContent =
                "No books found for this status.";

            return;
        }

        message.style.display = "none";

        filteredBooks.forEach(book => {

            grid.appendChild(createBookCard(book));
        });
    }

    // Load seller's books

    async function loadMyBooks() {

        const data = await fetchData("/api/books/my");

        if (!Array.isArray(data)) {

            throw new Error("Unexpected book data.");
        }

        books = data;

        books.sort((a, b) => b.id - a.id);

        updateStats();

        renderBooks();
    }

    // Status filter

    statusFilter.addEventListener("change", renderBooks);

    // Initialize dashboard

    try {

        await loadProfile();

        await loadMyBooks();

    } catch (error) {

        console.error("Dashboard error:", error);

        message.style.display = "block";

        message.textContent =
            "Unable to load dashboard. Please refresh.";
    }

});
