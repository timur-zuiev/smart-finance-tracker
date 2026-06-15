// ==================================================
// WALLET-HELPERS.JS
// Shared wallet helpers for Smart Finance Tracker.
//
// Used by:
// - dashboard.html
// - transactions.html
// - wallets.html
// - planning.html
//
// Responsibilities:
// 1. Build stable wallet keys
// 2. Check whether operations belong to existing wallets
// 3. Filter transactions by existing wallets
// 4. Load the shared custom wallet cache from the backend
//
// Important:
// This file must not render any page.
// It should contain only small shared wallet utilities.
// ==================================================


// ==================================================
// BLOCK 1 — WALLET KEY HELPERS
// Creates and reads the technical wallet key used across the frontend.
// Example: wallet id 5 becomes CUSTOM_WALLET_5.
// ==================================================

function getWalletValue(walletId) {
    return `CUSTOM_WALLET_${walletId}`;
}

function getWalletIdFromValue(walletValue) {
    const rawValue = String(walletValue || "");

    if (!rawValue.startsWith("CUSTOM_WALLET_")) {
        return null;
    }

    const walletId = Number(rawValue.replace("CUSTOM_WALLET_", ""));

    return Number.isNaN(walletId) ? null : walletId;
}


// ==================================================
// BLOCK 2 — EXISTING WALLET HELPERS
// Returns existing wallet keys based on the global customWalletsCache.
// ==================================================

function getExistingWalletKeys() {
    if (
        typeof customWalletsCache === "undefined" ||
        !Array.isArray(customWalletsCache)
    ) {
        return new Set();
    }

    return new Set(
        customWalletsCache
            .filter(wallet => wallet && wallet.id !== undefined && wallet.id !== null)
            .map(wallet => getWalletValue(wallet.id))
    );
}

function hasExistingWallets() {
    return getExistingWalletKeys().size > 0;
}


// ==================================================
// BLOCK 3 — TRANSACTION WALLET CHECK
// Checks whether a transaction belongs to an existing custom wallet.
// ==================================================

function isTransactionLinkedToExistingWallet(transaction) {
    if (!transaction) {
        return false;
    }

    const walletKeys = getExistingWalletKeys();

    if (walletKeys.size === 0) {
        return false;
    }

    const accountType = typeof normalizeAccountType === "function"
        ? normalizeAccountType(transaction.accountType)
        : transaction.accountType;

    if (!accountType) {
        return false;
    }

    return walletKeys.has(String(accountType));
}


// ==================================================
// BLOCK 4 — TRANSACTION FILTER
// Keeps only transactions linked to existing wallets.
// This prevents deleted or outdated wallet operations from appearing in UI lists.
// ==================================================

function filterTransactionsByExistingWallets(transactions = []) {
    if (!Array.isArray(transactions)) {
        return [];
    }

    return transactions.filter(isTransactionLinkedToExistingWallet);
}


// ==================================================
// BLOCK 5 — WALLET CACHE LOADING
// Loads custom wallets from the backend and stores them in customWalletsCache.
// This function does not render any page.
// ==================================================

async function loadCustomWalletsCache() {
    const email = typeof getLoggedInUser === "function"
        ? getLoggedInUser()
        : null;

    if (!email) {
        resetCustomWalletsCache();
        return [];
    }

    try {
        const response = await fetch(`/wallets?email=${encodeURIComponent(email)}`);

        if (!response.ok) {
            console.error("Failed to load custom wallets cache:", response.status);
            resetCustomWalletsCache();
            return [];
        }

        const wallets = await response.json();

        customWalletsCache = Array.isArray(wallets) ? wallets : [];

        syncCustomWalletsIfAvailable(customWalletsCache);

        console.log("Custom wallets cache loaded:", customWalletsCache);

        return customWalletsCache;

    } catch (error) {
        console.error("Failed to load custom wallets cache:", error);

        resetCustomWalletsCache();

        return [];
    }
}


// ==================================================
// BLOCK 6 — WALLET CACHE STATE HELPERS
// Small helpers used by the cache loader.
// ==================================================

function resetCustomWalletsCache() {
    customWalletsCache = [];
    syncCustomWalletsIfAvailable([]);
}

function syncCustomWalletsIfAvailable(wallets) {
    if (typeof syncCustomWalletOptions === "function") {
        syncCustomWalletOptions(wallets);
    }
}
