// ==================================================
// APP-DASHBOARD.JS
// Entry point for dashboard.html.
//
// Responsibilities:
// 1. Start the dashboard page after the DOM is ready
// 2. Update authentication UI
// 3. Load and render dashboard data
// 4. Apply the selected interface language
// 5. Finish the page loading state safely
// ==================================================


// ==================================================
// BLOCK 1 — PAGE STARTUP
// Runs the dashboard initialization flow.
// ==================================================

document.addEventListener("DOMContentLoaded", async function () {
    console.log("APP DASHBOARD START");

    try {
        updateDashboardAuthUi();
        await loadAndRenderDashboardPage();
        applyDashboardLanguage();

    } catch (error) {
        console.error("APP DASHBOARD START ERROR:", error);
        renderEmptyDashboardFallback();

    } finally {
        finishDashboardStartup();
    }
});


// ==================================================
// BLOCK 2 — AUTH UI
// Updates navbar/profile authentication state if the helper exists.
// ==================================================

function updateDashboardAuthUi() {
    if (typeof updateAuthStatus === "function") {
        updateAuthStatus();
    }
}


// ==================================================
// BLOCK 3 — DATA LOADING
// Loads dashboard data through dashboard.js.
// If the main loader is missing, renders an empty fallback state.
// ==================================================

async function loadAndRenderDashboardPage() {
    if (typeof loadDashboardPageData === "function") {
        await loadDashboardPageData();
        return;
    }

    console.error("APP DASHBOARD ERROR: loadDashboardPageData is not defined");

    renderEmptyDashboardFallback();
}


// ==================================================
// BLOCK 4 — EMPTY FALLBACK
// Renders an empty dashboard state if data loading fails.
// ==================================================

function renderEmptyDashboardFallback() {
    if (typeof renderDashboardPage !== "function") {
        return;
    }

    renderDashboardPage({
        wallets: [],
        transactions: [],
        transfers: [],
        recurringPayments: []
    });
}


// ==================================================
// BLOCK 5 — LANGUAGE
// Applies the selected UI language after the dashboard is rendered.
// ==================================================

function applyDashboardLanguage() {
    if (typeof applyLanguage !== "function") {
        return;
    }

    const language = typeof getCurrentLanguage === "function"
        ? getCurrentLanguage()
        : "en";

    applyLanguage(language);
}


// ==================================================
// BLOCK 6 — FINISH LOADING
// Removes loading state and shows the page.
// ==================================================

function finishDashboardStartup() {
    document.body.classList.remove("auth-loading");
    document.body.classList.add("auth-ready");

    console.log("APP DASHBOARD READY");
}
