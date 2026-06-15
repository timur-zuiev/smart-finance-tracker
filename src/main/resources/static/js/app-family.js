// ==================================================
// APP-FAMILY.JS
// Entry point for family.html.
//
// Responsibilities:
// 1. Start the Family / Control page after the DOM is ready
// 2. Render the base Family page structure
// 3. Load children, invites and dashboard data
// 4. Apply the selected interface language
// 5. Finish the page loading state safely
// ==================================================


// ==================================================
// BLOCK 1 — PAGE STARTUP
// Runs the Family page initialization flow.
// ==================================================

document.addEventListener("DOMContentLoaded", async function () {
    console.log("APP FAMILY START");

    try {
        renderFamilyStructureIfAvailable();

        logFamilyUser();

        await loadFamilyPageData();

        applyFamilyLanguageIfAvailable();

    } catch (error) {
        console.error("APP FAMILY ERROR:", error);

    } finally {
        finishFamilyPageLoading();
    }
});


// ==================================================
// BLOCK 2 — PAGE STRUCTURE
// Renders the base page layout through family.js.
// ==================================================

function renderFamilyStructureIfAvailable() {
    if (typeof renderFamilyPageStructure === "function") {
        renderFamilyPageStructure();
        return;
    }

    console.warn("APP FAMILY: renderFamilyPageStructure is not found");
}


// ==================================================
// BLOCK 3 — AUTH DEBUG INFO
// Logs the current user email for development/debugging.
// ==================================================

function logFamilyUser() {
    const email = typeof getLoggedInUser === "function"
        ? getLoggedInUser()
        : null;

    console.log("APP FAMILY EMAIL:", email);
}


// ==================================================
// BLOCK 4 — DATA LOADING
// Loads all data required by the Family page.
// ==================================================

async function loadFamilyPageData() {
    await runFamilyLoader("loadMyChildren");
    await runFamilyLoader("loadPendingInvites");
    await runFamilyLoader("loadFamilyDashboardData");
}


// ==================================================
// BLOCK 5 — LOADER HELPER
// Runs an async Family loader if it exists.
// ==================================================

async function runFamilyLoader(functionName) {
    const loader = window[functionName];

    if (typeof loader !== "function") {
        console.warn(`APP FAMILY: ${functionName} is not found`);
        return;
    }

    await loader();
}


// ==================================================
// BLOCK 6 — LANGUAGE
// Applies the selected UI language.
// ==================================================

function applyFamilyLanguageIfAvailable() {
    if (typeof applyFamilyLanguage === "function") {
        applyFamilyLanguage();
        return;
    }

    if (typeof applyLanguage === "function") {
        applyLanguage(
            typeof getCurrentLanguage === "function"
                ? getCurrentLanguage()
                : "en"
        );
    }
}


// ==================================================
// BLOCK 7 — FINISH LOADING
// Removes loading state and shows the page.
// ==================================================

function finishFamilyPageLoading() {
    document.body.classList.remove("auth-loading");
    document.body.classList.add("auth-ready");

    console.log("APP FAMILY READY");
}
