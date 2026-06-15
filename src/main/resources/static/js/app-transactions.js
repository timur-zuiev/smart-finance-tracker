// ==================================================
// APP-TRANSACTIONS.JS
// Entry point for transactions.html.
//
// Responsibilities:
// 1. Start the transactions page after the DOM is ready
// 2. Load and render transactions page data
// 3. Update authentication UI after page rendering
// 4. Collect dynamic translatable content
// 5. Apply the selected interface language
// 6. Finish the page loading state safely
// ==================================================


// ==================================================
// BLOCK 1 — PAGE STARTUP
// Runs the transactions initialization flow.
// ==================================================

document.addEventListener("DOMContentLoaded", async function () {
    console.log("APP TRANSACTIONS START");

    try {
        await loadAndRenderTransactionsPage();
        updateTransactionsAuthUi();
        collectTransactionsDynamicTranslations();
        applyTransactionsLanguage();

    } catch (error) {
        console.error("APP TRANSACTIONS START ERROR:", error);

        renderEmptyTransactionsFallback();
        updateTransactionsAuthUi();
        applyTransactionsLanguage();

    } finally {
        finishTransactionsStartup();
    }
});


// ==================================================
// BLOCK 2 — DATA LOADING
// Loads transactions data through transactions.js.
// If the main loader is missing, renders an empty fallback state.
// ==================================================

async function loadAndRenderTransactionsPage() {
    if (typeof loadTransactionsPageData === "function") {
        await loadTransactionsPageData();
        return;
    }

    console.error("APP TRANSACTIONS ERROR: loadTransactionsPageData is not defined");

    renderEmptyTransactionsFallback();
}


// ==================================================
// BLOCK 3 — EMPTY FALLBACK
// Renders an empty transactions state if data loading fails.
// ==================================================

function renderEmptyTransactionsFallback() {
    if (typeof renderTransactionsPage !== "function") {
        return;
    }

    renderTransactionsPage({
        wallets: [],
        transactions: []
    });
}


// ==================================================
// BLOCK 4 — AUTH UI
// Updates navbar/profile authentication state after the page is rendered.
// This avoids a short language flicker in the navbar.
// ==================================================

function updateTransactionsAuthUi() {
    if (typeof updateAuthStatus === "function") {
        updateAuthStatus();
    }
}


// ==================================================
// BLOCK 5 — DYNAMIC I18N COLLECTION
// Re-collects text from dynamically rendered areas before applying language.
// ==================================================

function collectTransactionsDynamicTranslations() {
    if (typeof collectTranslatableContent !== "function") {
        return;
    }

    const navbar = document.getElementById("appNavbar");
    const page = document.getElementById("transactionsPage");

    if (navbar) {
        collectTranslatableContent(navbar);
    }

    if (page) {
        collectTranslatableContent(page);
    }
}


// ==================================================
// BLOCK 6 — LANGUAGE
// Applies the selected UI language.
// ==================================================

function applyTransactionsLanguage() {
    if (typeof applyLanguage !== "function") {
        return;
    }

    const language = typeof getCurrentLanguage === "function"
        ? getCurrentLanguage()
        : "en";

    applyLanguage(language);
}


// ==================================================
// BLOCK 7 — FINISH LOADING
// Removes loading state and shows the page.
// ==================================================

function finishTransactionsStartup() {
    document.body.classList.remove("auth-loading");
    document.body.classList.add("auth-ready");

    console.log("APP TRANSACTIONS READY");
}
