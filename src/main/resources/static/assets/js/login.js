const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const button = loginForm.querySelector(
        'button[type="submit"]'
    );

    if (button) button.disabled = true;

    try {

        const response = await fetch("/api/auth/csrf", {
            credentials: "same-origin",
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error("Security token unavailable");
        }

        const csrf = await response.json();

        let token = loginForm.querySelector(
            'input[name="_csrf"]'
        );

        if (!token) {
            token = document.createElement("input");
            token.type = "hidden";
            token.name = csrf.parameterName;
            loginForm.appendChild(token);
        }

        token.value = csrf.token;

        HTMLFormElement.prototype.submit.call(loginForm);

    } catch (error) {

        alert("Unable to log in. Please try again.");

        if (button) button.disabled = false;
    }
});

const params = new URLSearchParams(window.location.search);

if (params.get("error") === "true") {
    alert("Invalid email or password.");
}

if (params.get("logout") === "true") {
    alert("You have been logged out successfully.");
}