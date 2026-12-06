"use strict";

document.addEventListener("DOMContentLoaded", async function () {

    const authButtons = document.querySelector(".auth-buttons");

    if (!authButtons) return;

    try {

        const response = await fetch("/api/user/me", {
            credentials: "same-origin",
            cache: "no-store"
        });

        if (!response.ok || response.redirected) return;

        const user = await response.json();

        authButtons.replaceChildren();
		
		const dashboardLink = document.createElement("a");

		dashboardLink.href = "dashboard.html";

		dashboardLink.className = "login-btn";

		dashboardLink.innerHTML =
		    '<i class="fa-solid fa-gauge-high"></i> My Books';

		authButtons.appendChild(dashboardLink);

        // Display logged-in username
        const profile = document.createElement("span");

        profile.className = "login-btn";

        const icon = document.createElement("i");
        icon.className = "fa-solid fa-circle-user";

        profile.appendChild(icon);

        profile.appendChild(
            document.createTextNode(" " + user.name)
        );

        // Create logout button
        const logoutButton = document.createElement("button");

        logoutButton.type = "button";
        logoutButton.className = "signup-btn";
        logoutButton.textContent = "Logout";

        logoutButton.addEventListener("click", logout);

        authButtons.appendChild(profile);
        authButtons.appendChild(logoutButton);

    } catch (error) {

        console.error("Session check failed:", error);

    }
});

async function logout() {

    try {

        const csrfResponse = await fetch("/api/auth/csrf", {
            credentials: "same-origin",
            cache: "no-store"
        });

        if (!csrfResponse.ok) {
            throw new Error("Security token unavailable");
        }

        const csrf = await csrfResponse.json();

        const form = document.createElement("form");

        form.method = "POST";
        form.action = "/api/auth/logout";

        const token = document.createElement("input");

        token.type = "hidden";
        token.name = csrf.parameterName;
        token.value = csrf.token;

        form.appendChild(token);

        document.body.appendChild(form);

        HTMLFormElement.prototype.submit.call(form);

    } catch (error) {

        console.error(error);

        alert("Logout failed. Please try again.");

    }
}