// ==================================================
// NAVBAR.JS
// Shared navigation bar for all application pages.
//
// Responsibilities:
// 1. Render the same navbar on every page
// 2. Highlight the current page
// 3. Handle page navigation
// 4. Open the transaction form from the global action button
// 5. Show the current user avatar when a user is logged in
// ==================================================


// ==================================================
// BLOCK 1 — NAVBAR STARTUP
// Renders the navbar after the DOM is ready.
// ==================================================

document.addEventListener("DOMContentLoaded", function () {
    renderNavbar();
    setupNavbarEvents();
    updateNavbarUser();
    handlePendingNewTransactionBlock();
});


// ==================================================
// BLOCK 2 — NAVBAR CONFIG
// Main navigation items.
// Labels are written in English because English is the main project language.
// Other languages are handled through i18n.
// ==================================================

const NAVBAR_ITEMS = [
    {
        page: "dashboard",
        url: "dashboard.html",
        label: "Dashboard",
        icon: `
            <svg viewBox="0 0 24 24" fill="none">
                <path d="M4 11L12 4L20 11"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"/>
                <path d="M7 10.5V19H17V10.5"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"/>
            </svg>
        `
    },
    {
        page: "transactions",
        url: "transactions.html",
        label: "Transactions",
        icon: `
            <svg viewBox="0 0 24 24" fill="none">
                <path d="M8 6H20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                <path d="M8 12H20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                <path d="M8 18H20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                <path d="M4 6H4.01" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>
                <path d="M4 12H4.01" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>
                <path d="M4 18H4.01" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>
            </svg>
        `
    },
    {
        page: "wallets",
        url: "wallets.html",
        label: "Wallets",
        icon: `
            <svg viewBox="0 0 24 24" fill="none">
                <rect x="3.5" y="6" width="17" height="12" rx="2.5"
                      stroke="currentColor"
                      stroke-width="2"/>
                <path d="M16 12H20.5"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"/>
                <circle cx="16.5" cy="12" r="1.2" fill="currentColor"/>
            </svg>
        `
    },
    {
        page: "planning",
        url: "planning.html",
        label: "Planning",
        icon: `
            <svg viewBox="0 0 24 24" fill="none">
                <rect x="4" y="5" width="16" height="15" rx="2.5"
                      stroke="currentColor"
                      stroke-width="2"/>
                <path d="M8 3.8V7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                <path d="M16 3.8V7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                <path d="M4 9H20" stroke="currentColor" stroke-width="2"/>
                <path d="M8 13H8.01" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>
                <path d="M12 13H12.01" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>
                <path d="M16 13H16.01" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>
            </svg>
        `
    },
    {
        page: "family",
        url: "family.html",
        label: "Control",
        icon: `
            <svg viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="7.5" r="2.5" stroke="currentColor" stroke-width="2"/>
                <path d="M12 10V20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                <path d="M8.5 14H15.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                <path d="M9.5 20L12 16.5L14.5 20"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"/>
            </svg>
        `
    }
];


// ==================================================
// BLOCK 3 — TEXT / PAGE HELPERS
// ==================================================

function normalizeNavbarPageName(pageName) {
    return String(pageName || "")
        .trim()
        .replace("Page", "");
}

function navbarT(text) {
    if (typeof t === "function") {
        return t(text);
    }

    return text;
}

function getCurrentNavbarPage() {
    return normalizeNavbarPageName(document.body.dataset.page);
}


// ==================================================
// BLOCK 4 — RENDER NAVBAR
// Creates the full navbar HTML.
// ==================================================

function renderNavbar() {
    const navbar = document.getElementById("appNavbar");

    if (!navbar) {
        console.warn("NAVBAR: #appNavbar was not found");
        return;
    }

    const currentPage = getCurrentNavbarPage();

    navbar.innerHTML = `
        <div class="navbar-left">
            <div class="navbar-logo">
                <span class="logo-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none">
                        <path d="M6 15.5L10 11.5L13 14.5L18 8.5"
                              stroke="currentColor"
                              stroke-width="2.2"
                              stroke-linecap="round"
                              stroke-linejoin="round"/>
                        <path d="M15.5 8.5H18V11"
                              stroke="currentColor"
                              stroke-width="2.2"
                              stroke-linecap="round"
                              stroke-linejoin="round"/>
                    </svg>
                </span>

                <span class="logo-text">Smart Finance Tracker</span>
            </div>
        </div>

        <nav class="navbar-menu">
            ${NAVBAR_ITEMS.map(item => createNavButton({
        ...item,
        label: navbarT(item.label),
        active: currentPage === item.page
    })).join("")}

            ${createProfileNavButton(currentPage)}
        </nav>

        <div class="navbar-user">
            <button id="navbarAuthBtn" type="button" class="navbar-main-action">
                <span class="navbar-main-action-icon">+</span>
                <span>${navbarT("New operation")}</span>
            </button>
        </div>
    `;
}

function createNavButton({ page, url, label, icon, active }) {
    return `
        <button type="button"
                class="nav-link ${active ? "active" : ""}"
                data-page="${page}Page"
                data-url="${url}">
            <span class="nav-link-icon" aria-hidden="true">
                ${icon}
            </span>
            <span>${label}</span>
        </button>
    `;
}

function createProfileNavButton(currentPage) {
    return `
        <button type="button"
                class="nav-link ${currentPage === "profile" ? "active" : ""}"
                data-page="profilePage"
                data-url="profile.html">
            <span id="navbarProfileAvatar" class="nav-profile-avatar">
                <svg viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="8" r="3.5" stroke="currentColor" stroke-width="2"/>
                    <path d="M5.5 19C6.8 15.8 9 14.5 12 14.5C15 14.5 17.2 15.8 18.5 19"
                          stroke="currentColor"
                          stroke-width="2"
                          stroke-linecap="round"/>
                </svg>
            </span>

            <span>${navbarT("Profile")}</span>
        </button>
    `;
}


// ==================================================
// BLOCK 5 — NAVBAR EVENTS
// Handles navigation and the global new-operation action.
// ==================================================

function setupNavbarEvents() {
    document.addEventListener("click", function (event) {
        const navLink = event.target.closest(".nav-link");

        if (navLink) {
            const url = navLink.dataset.url;

            if (url) {
                window.location.href = url;
            }

            return;
        }

        const newOperationButton = event.target.closest("#navbarAuthBtn");

        if (newOperationButton) {
            openNewTransactionBlock();
        }
    });
}


// ==================================================
// BLOCK 6 — NEW TRANSACTION ACTION
// Opens transactions.html and expands the transaction form.
// ==================================================

function openNewTransactionBlock() {
    const currentPage = getCurrentNavbarPage();

    sessionStorage.setItem("openNewTransactionBlock", "true");

    if (currentPage !== "transactions") {
        window.location.href = "transactions.html";
        return;
    }

    handlePendingNewTransactionBlock();
}

function handlePendingNewTransactionBlock() {
    const shouldOpen = sessionStorage.getItem("openNewTransactionBlock");

    if (shouldOpen !== "true") return;

    const currentPage = getCurrentNavbarPage();

    if (currentPage !== "transactions") return;

    let attempts = 0;
    const maxAttempts = 30;

    const interval = setInterval(function () {
        attempts++;

        const opened = tryOpenNewTransactionBlock();

        if (opened || attempts >= maxAttempts) {
            clearInterval(interval);
            sessionStorage.removeItem("openNewTransactionBlock");
        }
    }, 150);
}

function tryOpenNewTransactionBlock() {
    const openButtonSelectors = [
        "#openTransactionFormBtn",
        "#showTransactionFormBtn",
        "#addTransactionBtn",
        "#newTransactionBtn",
        "[data-action='open-transaction-form']",
        "[data-action='add-transaction']",
        ".open-transaction-form-btn",
        ".show-transaction-form-btn",
        ".add-transaction-btn",
        ".new-transaction-btn"
    ];

    for (const selector of openButtonSelectors) {
        const button = document.querySelector(selector);

        if (button) {
            button.click();

            setTimeout(function () {
                scrollToTransactionBlock();
            }, 100);

            return true;
        }
    }

    return scrollToTransactionBlock();
}

function scrollToTransactionBlock() {
    const transactionBlock =
        document.querySelector("#newTransactionBlock") ||
        document.querySelector("#transactionFormBlock") ||
        document.querySelector("#transactionForm") ||
        document.querySelector("#quickTransactionForm") ||
        document.querySelector(".new-transaction-block") ||
        document.querySelector(".transaction-form-block") ||
        document.querySelector(".transaction-form") ||
        document.querySelector(".transactions-form") ||
        document.querySelector(".quick-add-form") ||
        document.querySelector(".quick-transaction-form") ||
        document.querySelector("form");

    if (!transactionBlock) return false;

    transactionBlock.classList.remove("hidden", "is-hidden", "collapsed", "d-none");
    transactionBlock.classList.add("active", "is-open");

    transactionBlock.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

    const firstField = transactionBlock.querySelector("input, select, textarea");

    if (firstField) {
        setTimeout(function () {
            firstField.focus();
        }, 400);
    }

    return true;
}


// ==================================================
// BLOCK 7 — NAVBAR USER AVATAR
// Shows the first letter of the logged-in user's email/name.
// ==================================================

function updateNavbarUser() {
    const avatar = document.getElementById("navbarProfileAvatar");

    if (!avatar) return;

    const email = getNavbarUserEmail();

    if (!email) return;

    const username = String(email).trim().includes("@")
        ? String(email).trim().split("@")[0]
        : String(email).trim();

    avatar.textContent = username.charAt(0).toUpperCase();
    avatar.classList.add("is-user-avatar");
}

function getNavbarUserEmail() {
    if (typeof getLoggedInUser === "function") {
        const email = getLoggedInUser();

        if (email) return email;
    }

    return localStorage.getItem("loggedInUser")
        || localStorage.getItem("userEmail")
        || localStorage.getItem("email");
}
