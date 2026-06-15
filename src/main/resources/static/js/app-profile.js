// ==================================================
// APP-PROFILE.JS
// Entry point for profile.html.
//
// Responsibilities:
// 1. Protect profile.html from unauthenticated access
// 2. Render the Profile page structure
// 3. Wire Profile page buttons and modal actions
// 4. Update authentication UI
// 5. Apply the selected interface language
// 6. Finish the page loading state safely
// ==================================================


// ==================================================
// BLOCK 1 — PAGE STARTUP
// Runs the Profile page initialization flow.
// ==================================================

document.addEventListener("DOMContentLoaded", async function () {
    console.log("APP PROFILE START");

    if (!guardProfilePage()) {
        return;
    }

    try {
        renderProfileStructureIfAvailable();
        wireProfileButtonsIfAvailable();
        updateProfileAuthUi();
        applyProfileLanguageIfAvailable();

    } catch (error) {
        console.error("APP PROFILE ERROR:", error);

    } finally {
        finishProfilePageLoading();
    }
});


// ==================================================
// BLOCK 2 — AUTH GUARD
// Redirects unauthenticated users to auth.html.
// ==================================================

function guardProfilePage() {
    if (typeof requireAuthPage === "function") {
        return requireAuthPage();
    }

    return true;
}


// ==================================================
// BLOCK 3 — PAGE STRUCTURE
// Renders the Profile page layout through profile.js.
// ==================================================

function renderProfileStructureIfAvailable() {
    if (typeof renderProfilePageStructure === "function") {
        renderProfilePageStructure();
        return;
    }

    console.warn("APP PROFILE: renderProfilePageStructure is not found");
}


// ==================================================
// BLOCK 4 — PAGE EVENTS
// Connects Profile buttons and modal handlers.
// ==================================================

function wireProfileButtonsIfAvailable() {
    if (typeof wireProfileButtons === "function") {
        wireProfileButtons();
    }
}


// ==================================================
// BLOCK 5 — AUTH UI
// Updates the profile authentication state.
// ==================================================

function updateProfileAuthUi() {
    if (typeof updateAuthStatus === "function") {
        updateAuthStatus();
    }
}


// ==================================================
// BLOCK 6 — LANGUAGE
// Applies the selected UI language.
// ==================================================

function applyProfileLanguageIfAvailable() {
    if (typeof applyProfileLanguage === "function") {
        applyProfileLanguage();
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

function finishProfilePageLoading() {
    document.body.classList.remove("auth-loading");
    document.body.classList.add("auth-ready");

    console.log("APP PROFILE READY");
}
