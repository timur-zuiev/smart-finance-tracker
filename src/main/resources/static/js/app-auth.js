// ==================================================
// APP-AUTH.JS
// Entry point for the standalone authentication page: auth.html.
//
// Important:
// - UI text is passed through authT().
// - Translations are loaded from i18n.js.
// - The language list is loaded from SFT_LANGUAGES.
// - This page does not render the main application navbar.
// ==================================================

let currentAuthMode = "login";

document.addEventListener("DOMContentLoaded", function () {
    console.log("APP AUTH START");

    if (typeof redirectIfAlreadyLoggedIn === "function" && redirectIfAlreadyLoggedIn()) {
        return;
    }

    renderAuthPage("login");
});


// ==================================================
// BLOCK 1 — I18N HELPERS
// ==================================================

function authT(key) {
    if (typeof t === "function") {
        return t(key, getAuthCurrentLanguage());
    }

    return key;
}

function getAuthLanguages() {
    if (typeof SFT_LANGUAGES !== "undefined" && Array.isArray(SFT_LANGUAGES)) {
        return SFT_LANGUAGES;
    }

    return [
        { code: "en", label: "English (EN)" },
        { code: "ru", label: "Russian (RU)" },
        { code: "de", label: "Deutsch (DE)" },
        { code: "uk", label: "Ukrainian (UK)" }
    ];
}

function getAuthCurrentLanguage() {
    if (typeof getCurrentLanguage === "function") {
        return getCurrentLanguage();
    }

    return localStorage.getItem("sftLanguage") || "en";
}

function getAuthLanguageLabel() {
    const currentLanguage = getAuthCurrentLanguage();
    const language = getAuthLanguages().find(item => item.code === currentLanguage);

    if (language) {
        return language.label;
    }

    if (typeof getLanguageLabel === "function") {
        return getLanguageLabel(currentLanguage);
    }

    return "English (EN)";
}

function setAuthLanguage(languageCode) {
    const aliases = typeof SFT_LANGUAGE_ALIASES !== "undefined"
        ? SFT_LANGUAGE_ALIASES
        : {};

    const nextLanguage = aliases[languageCode] || languageCode || "en";

    localStorage.setItem("sftLanguage", nextLanguage);

    renderAuthPage(currentAuthMode);

    if (typeof applyLanguage === "function") {
        applyLanguage(nextLanguage);
    }
}


// ==================================================
// BLOCK 2 — PAGE RENDER
// ==================================================

function setAuthMode(mode) {
    currentAuthMode = mode;
    renderAuthPage(mode);
}

function getAuthPage() {
    return document.getElementById("authPage");
}

function renderAuthPage(mode = currentAuthMode) {
    const page = getAuthPage();

    if (!page) {
        console.error("auth.html: #authPage not found");
        return;
    }

    page.innerHTML = `
        <div class="auth-shell">

            <section class="auth-brand">
                <div class="auth-top-row">
                    <div class="auth-logo-row">
                        <div class="auth-logo">↗</div>
                        <strong>Smart Finance Tracker</strong>
                    </div>
                </div>

                <h1>${authT("Manage your finances more easily")}</h1>

                <p>
                    ${authT("Track wallets, expenses, budgets and goals in one convenient app.")}
                </p>

                <div class="auth-feature-grid">
                    <div class="auth-feature">
                        <span>💳</span>
                        <strong>${authT("Wallets and balance")}</strong>
                    </div>

                    <div class="auth-feature">
                        <span>📊</span>
                        <strong>${authT("Budgets and analytics")}</strong>
                    </div>

                    <div class="auth-feature">
                        <span>🎯</span>
                        <strong>${authT("Goals and planning")}</strong>
                    </div>
                </div>
            </section>

            <section class="auth-card">
                ${renderAuthCardContent(mode)}
            </section>

        </div>
    `;

    bindAuthEvents();
}

function renderAuthLanguageOptions() {
    const currentLanguage = getAuthCurrentLanguage();

    return getAuthLanguages().map(language => `
        <button
            type="button"
            class="${language.code === currentLanguage ? "active" : ""}"
            data-auth-language="${language.code}"
        >
            ${language.label}
        </button>
    `).join("");
}

function renderAuthCardContent(mode) {
    if (mode === "register") {
        return renderRegisterForm();
    }

    if (mode === "reset") {
        return renderResetForm();
    }

    return renderLoginForm();
}


// ==================================================
// BLOCK 3 — FORMS
// ==================================================

function renderLoginForm() {
    return `
        <div class="auth-card-header auth-card-header-with-language">
            <div>
                <h2>${authT("Log in")}</h2>
                <p>${authT("Enter your email and password to continue.")}</p>
            </div>

            <div class="auth-language-selector">
                <button type="button" class="auth-language-button" id="authLanguageButton">
                    <span>🌐</span>
                    <strong>${getAuthLanguageLabel()}</strong>
                    <em>⌄</em>
                </button>

                <div class="auth-language-menu" id="authLanguageMenu">
                    ${renderAuthLanguageOptions()}
                </div>
            </div>
        </div>

        <form class="auth-form" id="authLoginForm">
            <div class="auth-error" id="authError"></div>

            <label class="auth-field">
                <span>Email</span>
                <input type="email" id="authLoginEmail" placeholder="Email" autocomplete="email" required>
            </label>

            <label class="auth-field">
                <span>${authT("Password")}</span>
                <input type="password" id="authLoginPassword" placeholder="${authT("Password")}" autocomplete="current-password" required>
            </label>

            <button type="submit" class="auth-main-btn">
                ${authT("Log in")}
            </button>
        </form>

        <div class="auth-links">
            <button type="button" class="auth-link-btn" data-auth-mode="reset">
                ${authT("Forgot password?")}
            </button>

            <div class="auth-divider">${authT("or")}</div>

            <button type="button" class="auth-link-btn" data-auth-mode="register">
                ${authT("Create a new account")}
            </button>
        </div>
    `;
}

function renderRegisterForm() {
    return `
        <div class="auth-card-header auth-card-header-with-language">
            <div>
                <h2>${authT("Registration")}</h2>
                <p>${authT("Create an account to start managing your finances.")}</p>
            </div>

            <div class="auth-language-selector">
                <button type="button" class="auth-language-button" id="authLanguageButton">
                    <span>🌐</span>
                    <strong>${getAuthLanguageLabel()}</strong>
                    <em>⌄</em>
                </button>

                <div class="auth-language-menu" id="authLanguageMenu">
                    ${renderAuthLanguageOptions()}
                </div>
            </div>
        </div>

        <form class="auth-form" id="authRegisterForm">
            <div class="auth-error" id="authError"></div>

            <label class="auth-field">
                <span>${authT("Name")}</span>
                <input type="text" id="authRegisterName" placeholder="${authT("Your name")}" autocomplete="name" required>
            </label>

            <label class="auth-field">
                <span>Email</span>
                <input type="email" id="authRegisterEmail" placeholder="Email" autocomplete="email" required>
            </label>

            <label class="auth-field">
                <span>${authT("Password")}</span>
                <input type="password" id="authRegisterPassword" placeholder="${authT("Password")}" autocomplete="new-password" required>
            </label>

            <button type="submit" class="auth-main-btn">
                ${authT("Register")}
            </button>
        </form>

        <div class="auth-links">
            <button type="button" class="auth-link-btn" data-auth-mode="login">
                ${authT("Already have an account? Log in")}
            </button>
        </div>
    `;
}

function renderResetForm() {
    return `
        <div class="auth-card-header auth-card-header-with-language">
            <div>
                <h2>${authT("Forgot password")}</h2>
                <p>${authT("Request a reset token, then enter a new password.")}</p>
            </div>

            <div class="auth-language-selector">
                <button type="button" class="auth-language-button" id="authLanguageButton">
                    <span>🌐</span>
                    <strong>${getAuthLanguageLabel()}</strong>
                    <em>⌄</em>
                </button>

                <div class="auth-language-menu" id="authLanguageMenu">
                    ${renderAuthLanguageOptions()}
                </div>
            </div>
        </div>

        <form class="auth-form" id="authResetTokenForm">
            <div class="auth-error" id="authError"></div>

            <label class="auth-field">
                <span>Email</span>
                <input type="email" id="authResetEmail" placeholder="Email" autocomplete="email" required>
            </label>

            <button type="submit" class="auth-main-btn">
                ${authT("Request reset token")}
            </button>
        </form>

        <form class="auth-form" id="authResetPasswordForm" style="margin-top: 18px;">
            <label class="auth-field">
                <span>${authT("Reset token")}</span>
                <input type="text" id="authResetToken" placeholder="${authT("Reset token")}" autocomplete="off" required>
            </label>

            <label class="auth-field">
                <span>${authT("New password")}</span>
                <input type="password" id="authNewPassword" placeholder="${authT("New password")}" autocomplete="new-password" required>
            </label>

            <button type="submit" class="auth-main-btn">
                ${authT("Reset password")}
            </button>
        </form>

        <div class="auth-links">
            <button type="button" class="auth-link-btn" data-auth-mode="login">
                ${authT("Back to login")}
            </button>
        </div>
    `;
}


// ==================================================
// BLOCK 4 — EVENTS
// ==================================================

function bindAuthEvents() {
    document.getElementById("authLanguageButton")?.addEventListener("click", function (event) {
        event.preventDefault();
        event.stopPropagation();

        document.getElementById("authLanguageMenu")?.classList.toggle("is-open");
    });

    document.querySelectorAll("[data-auth-language]").forEach(button => {
        button.addEventListener("click", function (event) {
            event.preventDefault();
            event.stopPropagation();

            setAuthLanguage(button.dataset.authLanguage || "en");
        });
    });

    document.addEventListener("click", function () {
        document.getElementById("authLanguageMenu")?.classList.remove("is-open");
    }, { once: true });

    document.querySelectorAll("[data-auth-mode]").forEach(button => {
        button.addEventListener("click", function () {
            setAuthMode(button.dataset.authMode || "login");
        });
    });

    document.getElementById("authLoginForm")?.addEventListener("submit", handleAuthLogin);
    document.getElementById("authRegisterForm")?.addEventListener("submit", handleAuthRegister);
    document.getElementById("authResetTokenForm")?.addEventListener("submit", handleAuthResetToken);
    document.getElementById("authResetPasswordForm")?.addEventListener("submit", handleAuthResetPassword);
}

function showAuthError(message) {
    const errorBox = document.getElementById("authError");

    if (!errorBox) return;

    errorBox.textContent = authT(message);
    errorBox.classList.add("is-visible");
}

function clearAuthError() {
    const errorBox = document.getElementById("authError");

    if (!errorBox) return;

    errorBox.textContent = "";
    errorBox.classList.remove("is-visible");
}


// ==================================================
// BLOCK 5 — API HANDLERS
// ==================================================

async function handleAuthLogin(event) {
    event.preventDefault();
    clearAuthError();

    const email = document.getElementById("authLoginEmail")?.value.trim();
    const password = document.getElementById("authLoginPassword")?.value;

    if (!email || !password) {
        showAuthError("Enter your email and password");
        return;
    }

    try {
        const response = await fetch("/users/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, password })
        });

        const message = await response.text();

        if (!response.ok || message !== "Login successful") {
            showAuthError(message || "Invalid email or password");
            return;
        }

        if (typeof loginUser === "function") {
            loginUser(email);
        } else {
            localStorage.setItem("loggedInUser", email);
        }

        localStorage.setItem("sftLastLogin", new Date().toLocaleString("en-GB"));

        window.location.href = "dashboard.html";

    } catch (error) {
        console.error("Login failed:", error);
        showAuthError("Login failed");
    }
}

async function handleAuthRegister(event) {
    event.preventDefault();
    clearAuthError();

    const name = document.getElementById("authRegisterName")?.value.trim();
    const email = document.getElementById("authRegisterEmail")?.value.trim();
    const password = document.getElementById("authRegisterPassword")?.value;

    if (!name || !email || !password) {
        showAuthError("Please fill in all fields");
        return;
    }

    try {
        const response = await fetch("/users", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name,
                email,
                password,
                enabled: false
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            showAuthError(errorText || "Registration failed");
            return;
        }

        if (typeof loginUser === "function") {
            loginUser(email);
        } else {
            localStorage.setItem("loggedInUser", email);
        }

        localStorage.setItem("sftLastLogin", new Date().toLocaleString("en-GB"));

        window.location.href = "dashboard.html";

    } catch (error) {
        console.error("Registration failed:", error);
        showAuthError("Registration failed");
    }
}

async function handleAuthResetToken(event) {
    event.preventDefault();
    clearAuthError();

    const email = document.getElementById("authResetEmail")?.value.trim();

    if (!email) {
        showAuthError("Enter your email");
        return;
    }

    try {
        const response = await fetch("/users/request-password-reset", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email })
        });

        const token = await response.text();

        if (!response.ok) {
            showAuthError(token || "Could not request the reset token");
            return;
        }

        const tokenInput = document.getElementById("authResetToken");

        if (tokenInput) {
            tokenInput.value = token;
        }

    } catch (error) {
        console.error("Reset token failed:", error);
        showAuthError("Could not request the reset token");
    }
}

async function handleAuthResetPassword(event) {
    event.preventDefault();
    clearAuthError();

    const token = document.getElementById("authResetToken")?.value.trim();
    const newPassword = document.getElementById("authNewPassword")?.value;

    if (!token || !newPassword) {
        showAuthError("Enter the reset token and the new password");
        return;
    }

    try {
        const response = await fetch("/users/reset-password", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ token, newPassword })
        });

        const resultText = await response.text();

        if (!response.ok) {
            showAuthError(resultText || "Could not reset the password");
            return;
        }

        setAuthMode("login");

    } catch (error) {
        console.error("Password reset failed:", error);
        showAuthError("Could not reset the password");
    }
}
