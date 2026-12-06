document.getElementById("signupForm")
    .addEventListener("submit", async function (event) {

    event.preventDefault();

    const form = this;
    const button = form.querySelector(
        'button[type="submit"]'
    );

    if (button) button.disabled = true;

    const data = {
        name: document.getElementById("signup-name").value.trim(),
        email: document.getElementById("signup-email").value.trim(),
        password: document.getElementById("signup-password").value
    };

    try {

        const csrfResponse = await fetch("/api/auth/csrf");

        if (!csrfResponse.ok) {
            throw new Error("Security token unavailable.");
        }

        const csrf = await csrfResponse.json();

        const response = await fetch("/api/auth/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                [csrf.headerName]: csrf.token
            },
            body: JSON.stringify(data)
        });

        if (response.ok) {

            alert("Registration successful!");
            form.reset();

            window.location.href = "/login.html";

        } else {

            alert("Registration failed. Check your details.");
        }

    } catch (error) {

        alert("Unable to connect. Please try again.");

    } finally {

        if (button) button.disabled = false;
    }
});