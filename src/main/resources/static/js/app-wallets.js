// ==================================================
// APP-WALLETS.JS
// Entry point for wallets.html.
//
// Responsibilities:
// 1. Start the wallets page after the DOM is ready
// 2. Update authentication UI
// 3. Load and render wallet data
// 4. Render an empty fallback state if loading fails
// 5. Finish the page loading state safely
// ==================================================


// ==================================================
// BLOCK 1 — PAGE STARTUP
// Runs the wallets initialization flow.
// ==================================================

document.addEventListener("DOMContentLoaded", async function () {
    console.log("APP WALLETS START");

    try {
        updateWalletsAuthUi();
        await loadAndRenderWalletsPage();

    } catch (error) {
        console.error("APP WALLETS START ERROR:", error);
        renderEmptyWalletsFallback();

    } finally {
        finishWalletsStartup();
    }
});


// ==================================================
// BLOCK 2 — AUTH UI
// Updates navbar/profile authentication state if the helper exists.
// ==================================================

function updateWalletsAuthUi() {
    if (typeof updateAuthStatus === "function") {
        updateAuthStatus();
    }
}


// ==================================================
// BLOCK 3 — DATA LOADING
// Loads wallet data through wallets.js.
// If the main loader is missing, renders an empty fallback state.
// ==================================================

async function loadAndRenderWalletsPage() {
    if (typeof loadCustomWallets === "function") {
        await loadCustomWallets();
        return;
    }

    console.error("APP WALLETS ERROR: loadCustomWallets is not defined");

    renderEmptyWalletsFallback();
}


// ==================================================
// BLOCK 4 — EMPTY FALLBACK
// Renders an empty wallets state if data loading fails.
// ==================================================

function renderEmptyWalletsFallback() {
    if (typeof renderWalletsPage !== "function") {
        return;
    }

    renderWalletsPage({
        wallets: [],
        recentOperations: []
    });
}


// ==================================================
// BLOCK 5 — FINISH LOADING
// Removes loading state and shows the page.
// ==================================================

function finishWalletsStartup() {
    document.body.classList.remove("auth-loading");
    document.body.classList.add("auth-ready");

    console.log("APP WALLETS READY");
}
