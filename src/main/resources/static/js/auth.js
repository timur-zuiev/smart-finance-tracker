// ==================================================
// AUTH.JS
// Shared authentication helpers for Smart Finance Tracker.
//
// Responsibilities:
// 1. Read the current authenticated user from localStorage
// 2. Guard protected pages
// 3. Redirect users based on authentication state
// 4. Store and clear local authentication data
//
// Important:
// This file does not send login requests to the backend.
// It only manages the local browser authentication state.
// ==================================================


// ==================================================
// BLOCK 1 — AUTH STORAGE KEYS
// Centralized localStorage keys used by the auth helpers.
// ==================================================

const AUTH_USER_KEY = "loggedInUser";
const LEGACY_USER_EMAIL_KEY = "userEmail";
const LEGACY_EMAIL_KEY = "email";
const ACTIVE_PAGE_KEY = "sftActivePage";


// ==================================================
// BLOCK 2 — AUTH TEXT HELPER
// Returns translated text if the i18n system is loaded.
// ==================================================

function authT(key) {
    if (typeof t === "function") {
        return t(key);
    }

    return key;
}


// ==================================================
// BLOCK 3 — CURRENT USER
// Reads the currently logged-in user email from localStorage.
// ==================================================

function getLoggedInUser() {
    return localStorage.getItem(AUTH_USER_KEY);
}


// ==================================================
// BLOCK 4 — REQUIRE LOGIN
// Returns the logged-in email or null.
// Used before actions that require authentication.
// ==================================================

function requireLogin() {
    const email = getLoggedInUser();

    if (!email) {
        alert(authT("Log in first"));
        return null;
    }

    return email;
}


// ==================================================
// BLOCK 5 — LOGIN STATUS
// Boolean helper for checking whether a user is logged in.
// ==================================================

function isLoggedIn() {
    return Boolean(getLoggedInUser());
}


// ==================================================
// BLOCK 6 — LOGIN USER
// Stores the authenticated user email in localStorage.
// ==================================================

function loginUser(email) {
    const normalizedEmail = String(email || "").trim();

    if (!normalizedEmail) return;

    localStorage.setItem(AUTH_USER_KEY, normalizedEmail);
}


// ==================================================
// BLOCK 7 — LOGOUT USER
// Clears local authentication data without forcing a redirect.
// ==================================================

function logoutUser() {
    localStorage.removeItem(AUTH_USER_KEY);

    // Legacy keys kept for compatibility with older versions of the app.
    localStorage.removeItem(LEGACY_USER_EMAIL_KEY);
    localStorage.removeItem(LEGACY_EMAIL_KEY);

    localStorage.setItem(ACTIVE_PAGE_KEY, "authPage");

    if (typeof clearUserDataFromScreen === "function") {
        clearUserDataFromScreen();
    }
}


// ==================================================
// BLOCK 8 — PROTECTED PAGE GUARD
// Redirects unauthenticated users away from internal app pages.
// ==================================================

function requireAuthPage() {
    if (!isLoggedIn()) {
        window.location.replace("auth.html");
        return false;
    }

    return true;
}


// ==================================================
// BLOCK 9 — AUTH PAGE GUARD
// Redirects already authenticated users away from auth.html.
// ==================================================

function redirectIfAlreadyLoggedIn() {
    if (isLoggedIn()) {
        window.location.replace("dashboard.html");
        return true;
    }

    return false;
}


// ==================================================
// BLOCK 10 — LOGOUT WITH REDIRECT
// Clears local auth data and redirects to auth.html.
// ==================================================

function logoutUserAndRedirect() {
    logoutUser();
    window.location.replace("auth.html");
}
