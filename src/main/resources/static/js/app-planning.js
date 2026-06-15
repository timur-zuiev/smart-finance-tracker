// ==================================================
// APP-PLANNING.JS
// Entry point for planning.html.
//
// Responsibilities:
// 1. Start the planning page after the DOM is ready
// 2. Render the base planning page structure
// 3. Load budgets, goals and recurring payments
// 4. Refresh the planning UI after data loading
// 5. Finish the page loading state safely
// ==================================================


// ==================================================
// BLOCK 1 — PAGE STARTUP
// Runs the planning initialization flow.
// ==================================================

document.addEventListener("DOMContentLoaded", async function () {
    console.log("APP PLANNING START");

    try {
        renderPlanningStructureIfAvailable();

        logPlanningUser();

        await loadPlanningPageData();

    } catch (error) {
        console.error("APP PLANNING ERROR:", error);

    } finally {
        finishPlanningPageLoading();
    }
});


// ==================================================
// BLOCK 2 — PAGE STRUCTURE
// Renders the base page layout through planning.js.
// ==================================================

function renderPlanningStructureIfAvailable() {
    if (typeof renderPlanningPageStructure === "function") {
        renderPlanningPageStructure();
        return;
    }

    console.warn("APP PLANNING: renderPlanningPageStructure is not found");
}


// ==================================================
// BLOCK 3 — AUTH DEBUG INFO
// Logs the current user email for development/debugging.
// ==================================================

function logPlanningUser() {
    const email = typeof getLoggedInUser === "function"
        ? getLoggedInUser()
        : null;

    console.log("APP PLANNING EMAIL:", email);
}


// ==================================================
// BLOCK 4 — DATA LOADING
// Loads all data required by the planning page.
// ==================================================

async function loadPlanningPageData() {
    await runPlanningLoader("refreshPlanningWallets");
    await runPlanningLoader("loadPlanningTransactions");
    await runPlanningLoader("loadBudgetLimits");
    await runPlanningLoader("loadGoals");
    await runPlanningLoader("loadRecurringPayments");

    if (typeof refreshPlanningPage === "function") {
        refreshPlanningPage();
    }

    if (typeof updatePlanningOverview === "function") {
        updatePlanningOverview();
    }

    if (typeof applyPlanningLanguage === "function") {
        applyPlanningLanguage();
    }
}


// ==================================================
// BLOCK 5 — LOADER HELPER
// Runs an async planning loader if it exists.
// ==================================================

async function runPlanningLoader(functionName) {
    const loader = window[functionName];

    if (typeof loader !== "function") {
        console.warn(`APP PLANNING: ${functionName} is not found`);
        return;
    }

    await loader();
}


// ==================================================
// BLOCK 6 — FINISH LOADING
// Removes loading state and shows the page.
// ==================================================

function finishPlanningPageLoading() {
    document.body.classList.remove("auth-loading");
    document.body.classList.add("auth-ready");

    console.log("APP PLANNING READY");
}
