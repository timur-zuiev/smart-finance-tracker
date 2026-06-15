// ==================================================
// TRANSACTIONS.JS
// Transactions page module for Smart Finance Tracker.
//
// transactions.html contains only:
// <section id="transactionsPage"></section>
//
// Responsibilities:
// 1. Render the transactions page layout
// 2. Load wallets, transactions and transfers
// 3. Render KPI cards and wallet balance cards
// 4. Render the operations table
// 5. Handle filters, sorting and pagination
// 6. Handle create, edit, view, delete and export actions
//
// Important:
// This file owns only the transactions page.
// Shared helpers live in helpers.js, state.js and shared/wallet-helpers.js.
// ==================================================


// ==================================================
// BLOCK 1 — LOCAL STATE
// Runtime state used only by the transactions page.
// ==================================================

let transactionsCache = [];
let filteredTransactionsCache = [];

// currentTransactionsPage, transactionsPerPage and editingTransactionId
// are already declared in state.js
// so they are not declared again here

if (typeof currentTransactionsPage !== "number") {
    currentTransactionsPage = 1;
}

if (typeof transactionsPerPage !== "number" || Number.isNaN(transactionsPerPage)) {
    transactionsPerPage = 10;
}

if (typeof editingTransactionId === "undefined") {
    editingTransactionId = null;
}


// ==================================================
// BLOCK 2 — DOM GETTERS
// Small DOM getters used by the transactions module.
// ==================================================

function getTransactionsPage() {
    return document.getElementById("transactionsPage");
}

function getTransactionList() {
    return document.getElementById("transactionList");
}

function getTransactionForm() {
    return document.getElementById("transactionForm");
}

function getAmountInput() {
    return document.getElementById("amount");
}

function getTypeInput() {
    return document.getElementById("type");
}

function getCategoryInput() {
    return document.getElementById("category");
}

function getAccountTypeInput() {
    return document.getElementById("accountType");
}

function getDateInput() {
    return document.getElementById("date");
}

function getDescriptionInput() {
    return document.getElementById("description");
}

function getTransactionFormPanel() {
    return document.getElementById("transactionFormPanel");
}

function finishTransactionsPageLoading() {
    document.body.classList.remove("auth-loading");
    document.body.classList.add("auth-ready");
}

function transactionsT(key) {
    if (typeof t === "function") {
        return t(key);
    }

    return key;
}

function formatTransactionsCountText(start, end, total) {
    if (Number(total || 0) === 0) {
        return transactionsT("Showing 0 operations");
    }

    return transactionsT("Showing operations range")
        .replace("{start}", String(start))
        .replace("{end}", String(end))
        .replace("{total}", String(total));
}

function refreshTransactionsI18n() {
    const page = getTransactionsPage();

    if (!page) return;

    if (typeof collectTranslatableContent === "function") {
        collectTranslatableContent(page);
    }

    if (typeof applyLanguage === "function") {
        applyLanguage(
            typeof getCurrentLanguage === "function"
                ? getCurrentLanguage()
                : "en"
        );
    }

    if (typeof refreshTransactionsFilterLabels === "function") {
        refreshTransactionsFilterLabels();
    }

    if (typeof refreshTransactionsFormSelectLabels === "function") {
        refreshTransactionsFormSelectLabels();
    }
}

// ==================================================
// BLOCK 3 — PAGE STRUCTURE
// Builds the transactions page layout dynamically.
// ==================================================

function renderTransactionsPageStructure() {
    const page = getTransactionsPage();

    if (!page) {
        console.error("transactions.js: #transactionsPage not found");
        return;
    }

    page.innerHTML = `
        <div class="transactions-top-row">

            <div class="transactions-page-header">
                <div class="transactions-title-box">
                    <h1>${transactionsT("Transactions")}</h1>
                    <p>${transactionsT("Control income and expenses, filter operations and export history.")}</p>
                </div>
            </div>

            <div class="transactions-kpi-grid">

                <article class="transactions-kpi-card transactions-kpi-income">
                    <span class="transactions-kpi-icon">↗</span>

                    <div class="transactions-kpi-content">
                        <p>${transactionsT("Income for period")}</p>
                        <strong id="transactionsPeriodIncome" class="transactions-kpi-value">0,00 €</strong>
                    </div>
                </article>

                <article class="transactions-kpi-card transactions-kpi-expense">
                    <span class="transactions-kpi-icon">↓</span>

                    <div class="transactions-kpi-content">
                        <p>${transactionsT("Expense for period")}</p>
                        <strong id="transactionsPeriodExpense" class="transactions-kpi-value">0,00 €</strong>
                    </div>
                </article>

                <article class="transactions-kpi-card transactions-kpi-result">
                    <span class="transactions-kpi-icon">◔</span>

                    <div class="transactions-kpi-content">
                        <p>${transactionsT("Available to spend")}</p>
                        <strong id="transactionsPeriodResult" class="transactions-kpi-value">0,00 €</strong>
                    </div>
                </article>

            </div>
        </div>

        <div class="transactions-reference-layout">

            <section class="card transactions-history-card">

                <div class="transactions-history-header">
                    <h2>${transactionsT("Operation history")}</h2>

                    <button type="button" id="openTransactionFormBtn" class="transactions-add-btn">
                        ${transactionsT("+ Add transaction")}
                    </button>
                </div>

                <div id="transactionFormPanel" class="transactions-form-panel is-hidden">

                    <div class="transactions-form-panel-header">
                        <h3>${transactionsT("New transaction")}</h3>
                        <button type="button" id="closeTransactionFormBtn">×</button>
                    </div>

                    <form id="transactionForm" class="transaction-form compact-transaction-form">

                        <label class="transaction-field transaction-field-amount">
                            <span>${transactionsT("Amount")}</span>
                            <input type="number" id="amount" min="0.01" max="100000000" step="0.01" placeholder="€ 0,00" required>
                        </label>

                        <label class="transaction-field transaction-field-type">
                            <span>${transactionsT("Type")}</span>
                            <div class="transactions-form-select transactions-form-select-type" data-form-select-wrapper="type">
                                <input type="hidden" id="type" value="INCOME" required>

                                <button type="button" class="transactions-form-select-button is-income" data-form-select-button="type">
                                    <span data-form-select-label="type">${transactionsT("Income")}</span>
                                </button>

                                <div class="transactions-form-select-menu" data-form-select-menu="type">
                                    <button type="button" class="transactions-form-select-option is-active is-income" data-value="INCOME">
                                        ${transactionsT("Income")}
                                    </button>

                                    <button type="button" class="transactions-form-select-option is-expense" data-value="EXPENSE">
                                        ${transactionsT("Expense")}
                                    </button>
                                </div>
                            </div>
                        </label>

                        <label class="transaction-field transaction-field-category">
                            <span>${transactionsT("Category")}</span>
                            <div class="transactions-form-select" data-form-select-wrapper="category">
                                <input type="hidden" id="category" value="FOOD" required>

                                <button type="button" class="transactions-form-select-button" data-form-select-button="category">
                                    <span data-form-select-label="category">${transactionsT("Groceries")}</span>
                                </button>

                                <div class="transactions-form-select-menu" data-form-select-menu="category">
                                    <button type="button" class="transactions-form-select-option is-active" data-value="FOOD">${transactionsT("Groceries")}</button>
                                    <button type="button" class="transactions-form-select-option" data-value="TRANSPORT">${transactionsT("Transport")}</button>
                                    <button type="button" class="transactions-form-select-option" data-value="RENT">${transactionsT("Housing")}</button>
                                    <button type="button" class="transactions-form-select-option" data-value="SHOPPING">${transactionsT("Shopping")}</button>
                                    <button type="button" class="transactions-form-select-option" data-value="HEALTH">${transactionsT("Health")}</button>
                                    <button type="button" class="transactions-form-select-option" data-value="ENTERTAINMENT">${transactionsT("Entertainment")}</button>
                                    <button type="button" class="transactions-form-select-option" data-value="EDUCATION">${transactionsT("Education")}</button>
                                    <button type="button" class="transactions-form-select-option" data-value="SUBSCRIPTION">${transactionsT("Subscriptions")}</button>
                                    <button type="button" class="transactions-form-select-option" data-value="SALARY">${transactionsT("Salary")}</button>
                                    <button type="button" class="transactions-form-select-option" data-value="GIFT">${transactionsT("Gifts")}</button>
                                    <button type="button" class="transactions-form-select-option" data-value="FREELANCE">${transactionsT("Freelance")}</button>
                                    <button type="button" class="transactions-form-select-option" data-value="OTHER">${transactionsT("Other")}</button>
                                </div>
                            </div>
                        </label>

                        <label class="transaction-field transaction-field-wallet">
                            <span>${transactionsT("Wallet")}</span>
                            <div class="transactions-form-select" data-form-select-wrapper="accountType">
                                <input type="hidden" id="accountType" value="" required>

                                <button type="button" class="transactions-form-select-button" data-form-select-button="accountType">
                                    <span data-form-select-label="accountType">${transactionsT("No wallets")}</span>
                                </button>

                                <div class="transactions-form-select-menu" data-form-select-menu="accountType">
                                    <button type="button" class="transactions-form-select-option is-active" data-value="">
                                        ${transactionsT("No wallets")}
                                    </button>
                                </div>
                            </div>
                        </label>

                        <label class="transaction-field transaction-field-date">
                            <span>${transactionsT("Date")}</span>
                        
                            <input type="hidden" id="date" required>
                        
                            <button
                                type="button"
                                class="transactions-date-picker-trigger"
                                data-date-target="date"
                            >
                                <span id="dateDisplay">--.--.----</span>
                                <span class="transactions-date-picker-icon" aria-hidden="true">
                                    <svg viewBox="0 0 24 24" fill="none">
                                        <rect x="3.5" y="5" width="17" height="15.5" rx="4"></rect>
                                        <path d="M7.5 3.5V7"></path>
                                        <path d="M16.5 3.5V7"></path>
                                        <path d="M3.5 9.5H20.5"></path>
                                        <path d="M7.5 13H8.5"></path>
                                        <path d="M11.5 13H12.5"></path>
                                        <path d="M15.5 13H16.5"></path>
                                        <path d="M7.5 16.5H8.5"></path>
                                        <path d="M11.5 16.5H12.5"></path>
                                        <path d="M15.5 16.5H16.5"></path>
                                    </svg>
                                </span>
                            </button>
                        </label>

                        <label class="transaction-field transaction-field-description">
                            <span>${transactionsT("Description")}</span>
                            <input type="text" id="description" placeholder="${transactionsT("Example: salary")}">
                        </label>

                        <button type="submit" id="transactionSubmitBtn">
                            ${transactionsT("Add transaction")}
                        </button>
                    </form>
                </div>

                <div class="transactions-toolbar">

                    <button type="button" id="toggleTransactionFiltersBtn" class="transactions-filter-btn">
                        ${transactionsT("Show filters")}
                    </button>

                    <div class="transactions-date-range">
                        <input type="hidden" id="dateFromFilter">
                    
                        <button
                            type="button"
                            class="transactions-date-picker-trigger transactions-date-range-trigger"
                            data-date-target="dateFromFilter"
                        >
                            <span id="dateFromFilterDisplay">--.--.----</span>
                            <span class="transactions-date-picker-icon" aria-hidden="true">
                                <svg viewBox="0 0 24 24" fill="none">
                                    <rect x="3.5" y="5" width="17" height="15.5" rx="4"></rect>
                                    <path d="M7.5 3.5V7"></path>
                                    <path d="M16.5 3.5V7"></path>
                                    <path d="M3.5 9.5H20.5"></path>
                                    <path d="M7.5 13H8.5"></path>
                                    <path d="M11.5 13H12.5"></path>
                                    <path d="M15.5 13H16.5"></path>
                                    <path d="M7.5 16.5H8.5"></path>
                                    <path d="M11.5 16.5H12.5"></path>
                                    <path d="M15.5 16.5H16.5"></path>
                                </svg>
                            </span>
                        </button>
                    
                        <span>–</span>
                    
                        <input type="hidden" id="dateToFilter">
                    
                        <button
                            type="button"
                            class="transactions-date-picker-trigger transactions-date-range-trigger"
                            data-date-target="dateToFilter"
                        >
                            <span id="dateToFilterDisplay">--.--.----</span>
                            <span class="transactions-date-picker-icon" aria-hidden="true">
                                <svg viewBox="0 0 24 24" fill="none">
                                    <rect x="3.5" y="5" width="17" height="15.5" rx="4"></rect>
                                    <path d="M7.5 3.5V7"></path>
                                    <path d="M16.5 3.5V7"></path>
                                    <path d="M3.5 9.5H20.5"></path>
                                    <path d="M7.5 13H8.5"></path>
                                    <path d="M11.5 13H12.5"></path>
                                    <path d="M15.5 13H16.5"></path>
                                    <path d="M7.5 16.5H8.5"></path>
                                    <path d="M11.5 16.5H12.5"></path>
                                    <path d="M15.5 16.5H16.5"></path>
                                </svg>
                            </span>
                        </button>
                    </div>

                    <div class="transactions-search-box">
                        <span>⌕</span>
                        <input type="text" id="searchDescription" placeholder="${transactionsT("Search operations...")}">
                    </div>

                    <div class="transactions-custom-sort" id="transactionsCustomSort">
                        <input type="hidden" id="transactionSort" value="NEWEST">

                        <button
                            type="button"
                            class="transactions-custom-sort-button"
                            id="transactionsCustomSortButton"
                            aria-haspopup="listbox"
                            aria-expanded="false"
                        >
                            <span id="transactionsCustomSortLabel">${transactionsT("Newest first")}</span>
                            <span class="transactions-custom-sort-arrow">⌄</span>
                        </button>

                        <div
                            class="transactions-custom-sort-menu"
                            id="transactionsCustomSortMenu"
                            role="listbox"
                        >
                            <button type="button" class="transactions-custom-sort-option is-active" data-value="NEWEST" role="option" aria-selected="true">
                                <span>✓</span>
                                <strong>${transactionsT("Newest first")}</strong>
                            </button>

                            <button type="button" class="transactions-custom-sort-option" data-value="OLDEST" role="option" aria-selected="false">
                                <span>✓</span>
                                <strong>${transactionsT("Oldest first")}</strong>
                            </button>

                            <button type="button" class="transactions-custom-sort-option" data-value="AMOUNT_DESC" role="option" aria-selected="false">
                                <span>✓</span>
                                <strong>${transactionsT("Highest amount first")}</strong>
                            </button>

                            <button type="button" class="transactions-custom-sort-option" data-value="AMOUNT_ASC" role="option" aria-selected="false">
                                <span>✓</span>
                                <strong>${transactionsT("Lowest amount first")}</strong>
                            </button>
                        </div>
                    </div>
                </div>

                <div class="transactions-filters-card is-collapsed">
                    <div class="transactions-advanced-filters">

                        <div class="transactions-custom-filter" data-filter-wrapper="transactionFilter">
                            <input type="hidden" id="transactionFilter" value="ALL">

                            <button type="button" class="transactions-custom-filter-button" data-filter-button="transactionFilter">
                                <span data-filter-label="transactionFilter">${transactionsT("All types")}</span>
                            </button>

                            <div class="transactions-custom-filter-menu" data-filter-menu="transactionFilter">
                                <button type="button" class="transactions-custom-filter-option is-active" data-value="ALL">
                                    ${transactionsT("All types")}
                                </button>

                                <button type="button" class="transactions-custom-filter-option" data-value="INCOME">
                                    ${transactionsT("Income")}
                                </button>

                                <button type="button" class="transactions-custom-filter-option" data-value="EXPENSE">
                                    ${transactionsT("Expenses")}
                                </button>

                                <button type="button" class="transactions-custom-filter-option" data-value="TRANSFER">
                                    ${transactionsT("Transfers")}
                                </button>
                            </div>
                        </div>

                        <div class="transactions-custom-filter" data-filter-wrapper="categoryFilter">
                            <input type="hidden" id="categoryFilter" value="ALL">

                            <button type="button" class="transactions-custom-filter-button" data-filter-button="categoryFilter">
                                <span data-filter-label="categoryFilter">${transactionsT("All categories")}</span>
                            </button>

                            <div class="transactions-custom-filter-menu" data-filter-menu="categoryFilter">
                                <button type="button" class="transactions-custom-filter-option is-active" data-value="ALL">
                                    ${transactionsT("All categories")}
                                </button>

                                <button type="button" class="transactions-custom-filter-option" data-value="FOOD">
                                    ${transactionsT("Food")}
                                </button>

                                <button type="button" class="transactions-custom-filter-option" data-value="TRANSPORT">
                                    ${transactionsT("Transport")}
                                </button>

                                <button type="button" class="transactions-custom-filter-option" data-value="RENT">
                                    ${transactionsT("Rent")}
                                </button>

                                <button type="button" class="transactions-custom-filter-option" data-value="SHOPPING">
                                    ${transactionsT("Shopping")}
                                </button>

                                <button type="button" class="transactions-custom-filter-option" data-value="HEALTH">
                                    ${transactionsT("Health")}
                                </button>

                                <button type="button" class="transactions-custom-filter-option" data-value="ENTERTAINMENT">
                                    ${transactionsT("Entertainment")}
                                </button>

                                <button type="button" class="transactions-custom-filter-option" data-value="EDUCATION">
                                    ${transactionsT("Education")}
                                </button>

                                <button type="button" class="transactions-custom-filter-option" data-value="SUBSCRIPTION">
                                    ${transactionsT("Subscriptions")}
                                </button>

                                <button type="button" class="transactions-custom-filter-option" data-value="SALARY">
                                    ${transactionsT("Salary")}
                                </button>

                                <button type="button" class="transactions-custom-filter-option" data-value="GIFT">
                                    ${transactionsT("Gift")}
                                </button>

                                <button type="button" class="transactions-custom-filter-option" data-value="FREELANCE">
                                    ${transactionsT("Freelance")}
                                </button>

                                <button type="button" class="transactions-custom-filter-option" data-value="OTHER">
                                    ${transactionsT("Other")}
                                </button>
                            </div>
                        </div>

                        <div class="transactions-custom-filter" data-filter-wrapper="accountFilter">
                            <input type="hidden" id="accountFilter" value="ALL">

                            <button type="button" class="transactions-custom-filter-button" data-filter-button="accountFilter">
                                <span data-filter-label="accountFilter">${transactionsT("All wallets")}</span>
                            </button>

                            <div class="transactions-custom-filter-menu" data-filter-menu="accountFilter">
                                <button type="button" class="transactions-custom-filter-option is-active" data-value="ALL">
                                    ${transactionsT("All wallets")}
                                </button>
                            </div>
                        </div>

                        <input type="number" id="minAmountFilter" min="0" step="0.01" placeholder="${transactionsT("Min. amount")}">
                        <input type="number" id="maxAmountFilter" min="0" step="0.01" placeholder="${transactionsT("Max. amount")}">

                        <button type="button" id="clearTransactionFiltersBtn">
                            ${transactionsT("Clear filters")}
                        </button>
                    </div>
                </div>

                <div class="transaction-table-head">
                    <span>${transactionsT("Date")}</span>
                    <span>${transactionsT("Type")}</span>
                    <span>${transactionsT("Category")}</span>
                    <span>${transactionsT("Wallet")}</span>
                    <span>${transactionsT("Description")}</span>
                    <span>${transactionsT("Amount")}</span>
                    <span>${transactionsT("Actions")}</span>
                </div>

                <ul id="transactionList" class="transaction-list transactions-table-list">
                    <li class="transactions-empty-row">${transactionsT("No operations yet")}</li>
                </ul>

                <div class="transactions-table-footer">

                    <span id="transactionsCountText">${transactionsT("Showing 0 operations")}</span>

                    <div id="transactionsPagination" class="transactions-pagination"></div>

                    <div class="transactions-per-page">
                        <span>${transactionsT("Show:")}</span>

                        <div class="transactions-custom-per-page" id="transactionsCustomPerPage">
                            <input type="hidden" id="transactionsPerPageSelect" value="10">

                            <button
                                type="button"
                                class="transactions-custom-per-page-button"
                                id="transactionsCustomPerPageButton"
                            >
                                <span id="transactionsCustomPerPageLabel">10</span>
                            </button>

                            <div class="transactions-custom-per-page-menu" id="transactionsCustomPerPageMenu">
                                <button type="button" class="transactions-custom-per-page-option" data-value="5">5</button>
                                <button type="button" class="transactions-custom-per-page-option is-active" data-value="10">10</button>
                                <button type="button" class="transactions-custom-per-page-option" data-value="25">25</button>
                                <button type="button" class="transactions-custom-per-page-option" data-value="50">50</button>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <aside class="transactions-sidebar">

                <section class="card transactions-wallets-card">
                    <h2>${transactionsT("Wallet balances")}</h2>

                    <div id="transactionsWalletsList" class="transactions-wallets-scroll-list">
                        <div class="transactions-wallet-row transactions-wallet-loading">
                            <span class="transactions-wallet-icon wallet-blue">💼</span>

                            <div>
                                <strong>${transactionsT("No wallets")}</strong>
                                <small>${transactionsT("Create a wallet on the “Wallets” page")}</small>
                            </div>

                            <b>0,00 €</b>
                        </div>
                    </div>
                </section>

                <section class="card transactions-export-card">
                    <h2>${transactionsT("Export")}</h2>
                    <p>${transactionsT("Download your operation history in a convenient format.")}</p>

                    <div class="transactions-export-actions">
                        <button type="button" id="exportCsvBtn" class="export-csv-btn">
                            📗 ${transactionsT("Export to CSV")}
                        </button>

                        <button type="button" id="exportPdfBtn" class="export-pdf-btn">
                            📄 ${transactionsT("Export to PDF")}
                        </button>
                    </div>

                    <div class="transactions-export-note">
                        <span>ⓘ</span>
                        <p>${transactionsT("The file will contain all filtered operations for the selected period.")}</p>
                    </div>
                </section>
            </aside>
        </div>
    `;

    bindTransactionsPageEvents();
    refreshTransactionsI18n();
}


// ==================================================
// BLOCK 4 — PAGE EVENTS
// Registers all page-level event listeners.
// ==================================================

function bindTransactionsPageEvents() {
    document.getElementById("openTransactionFormBtn")?.addEventListener("click", function () {
        resetTransactionFormState();
        showTransactionFormPanel();
        setTimeout(() => getAmountInput()?.focus(), 50);
    });

    document.getElementById("closeTransactionFormBtn")?.addEventListener("click", function () {
        hideTransactionFormPanel();
        resetTransactionFormState();
    });

    document.getElementById("toggleTransactionFiltersBtn")?.addEventListener("click", function () {
        const filtersCard = document.querySelector(".transactions-filters-card");
        const shouldOpen = !filtersCard || filtersCard.classList.contains("is-collapsed");

        setTransactionFiltersOpen(shouldOpen);
    });

    getTransactionForm()?.addEventListener("submit", handleTransactionSubmit);

    [
        "dateFromFilter",
        "dateToFilter",
        "minAmountFilter",
        "maxAmountFilter"
    ].forEach(id => {
        document.getElementById(id)?.addEventListener("change", resetTransactionsPageAndLoad);
        document.getElementById(id)?.addEventListener("input", resetTransactionsPageAndLoad);
    });

    document.getElementById("searchDescription")?.addEventListener("input", resetTransactionsPageAndLoad);

    document.getElementById("clearTransactionFiltersBtn")?.addEventListener("click", clearTransactionFilters);

    document.getElementById("exportCsvBtn")?.addEventListener("click", exportTransactionsCsv);
    document.getElementById("exportPdfBtn")?.addEventListener("click", exportTransactionsPdf);

    bindTransactionsCustomDatePickers();
    bindTransactionsSortDropdown();
    bindTransactionsFilterDropdowns();
    bindTransactionsPerPageDropdown();
    bindTransactionsFormDropdowns();
    updateTransactionsDateDisplays();
}


// ==================================================
// BLOCK 5 — MAIN RENDER FLOW
// ==================================================

function renderTransactionsPage(data = {}) {
    const transactions = Array.isArray(data.transactions) ? data.transactions : [];
    const wallets = Array.isArray(data.wallets) ? data.wallets : [];

    renderTransactionsPageStructure();

    customWalletsCache = wallets;

    currentAccountBalances = {};

    customWalletsCache.forEach(wallet => {
        const walletKey = getWalletValue(wallet.id);
        currentAccountBalances[walletKey] = Number(wallet.balance || 0);
    });

    staticWalletBalance = Object.values(currentAccountBalances).reduce((sum, value) => {
        return sum + Number(value || 0);
    }, 0);

    transactionsCache = transactions;

    syncTransactionWalletOptions(customWalletsCache);
    renderTransactionsWalletBalances();

    setDefaultTransactionsMonthPeriod();

    renderTransactions();

    handleDashboardQuickTransactionRequest();

    refreshTransactionsI18n();
}

// ==================================================
// BLOCK 5.1 — DEFAULT MONTH PERIOD
// Shows only current-month operations by default.
// force = true resets the period to the current month.
// ==================================================

function setDefaultTransactionsMonthPeriod(force = false) {
    const dateFromInput = document.getElementById("dateFromFilter");
    const dateToInput = document.getElementById("dateToFilter");

    if (!dateFromInput || !dateToInput) return;

    const today = new Date();

    const year = today.getFullYear();
    const monthIndex = today.getMonth(); // 0 = January, 5 = June
    const month = String(monthIndex + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    const firstDayOfCurrentMonth = `${year}-${month}-01`;
    const todayDate = `${year}-${month}-${day}`;

    if (force || !dateFromInput.value) {
        dateFromInput.value = firstDayOfCurrentMonth;
    }

    if (force || !dateToInput.value) {
        dateToInput.value = todayDate;
    }

    updateTransactionsDateDisplays();
}

// ==================================================
// BLOCK 5.2 — QUICK TRANSACTION FROM DASHBOARD
// Opens the New transaction form when the user comes from Dashboard.
// ==================================================

function handleDashboardQuickTransactionRequest() {
    const shouldOpenForm = localStorage.getItem("sftOpenNewTransactionForm") === "true";

    if (!shouldOpenForm) return;

    const quickAccountType = localStorage.getItem("sftQuickAccountType") || "";
    const quickTransactionType = localStorage.getItem("sftQuickTransactionType") || "EXPENSE";

    resetTransactionFormState();
    showTransactionFormPanel();

    const typeInput = getTypeInput();
    const accountTypeInput = getAccountTypeInput();

    if (typeInput) {
        setTransactionsFormSelectValue("type", quickTransactionType);
    }

    if (accountTypeInput && quickAccountType) {
        setTransactionsFormSelectValue("accountType", quickAccountType);
    }

    localStorage.removeItem("sftOpenNewTransactionForm");
    localStorage.removeItem("sftQuickAccountType");
    localStorage.removeItem("sftQuickTransactionType");

    setTimeout(() => {
        getAmountInput()?.focus();
    }, 50);
}

// ==================================================
// BLOCK 6 — DATA LOADING
// Loads wallets, transactions and transfers from the backend.
// ==================================================

async function loadTransactionsPageData() {
    const email = typeof getLoggedInUser === "function"
        ? getLoggedInUser()
        : null;

    if (!email) {
        renderTransactionsPage({
            wallets: [],
            transactions: []
        });

        return;
    }

    try {
        const walletsResponse = await fetch(`/wallets?email=${encodeURIComponent(email)}`);
        const transactionsResponse = await fetch(`/transactions?email=${encodeURIComponent(email)}`);
        const transfersResponse = await fetch(`/transfers?email=${encodeURIComponent(email)}`);

        const wallets = walletsResponse.ok ? await walletsResponse.json() : [];
        const allTransactions = transactionsResponse.ok ? await transactionsResponse.json() : [];
        const allTransfers = transfersResponse.ok ? await transfersResponse.json() : [];

        customWalletsCache = Array.isArray(wallets) ? wallets : [];

        const transactions = typeof filterTransactionsByExistingWallets === "function"
            ? filterTransactionsByExistingWallets(Array.isArray(allTransactions) ? allTransactions : [])
            : (Array.isArray(allTransactions) ? allTransactions : []);

        const transfersAsTransactions = normalizeTransfersForTransactions(allTransfers);

        const allOperations = [
            ...transactions,
            ...transfersAsTransactions
        ];

        renderTransactionsPage({
            wallets: customWalletsCache,
            transactions: allOperations
        });

    } catch (error) {
        console.error("Failed to load transactions page data:", error);

        renderTransactionsPage({
            wallets: [],
            transactions: []
        });
    }
}


// ==================================================
// BLOCK 7 — WALLET OPTIONS / BALANCES
// Synchronizes wallet selects and renders wallet balances in the sidebar.
// ==================================================
function getStableSortedWallets(wallets = []) {
    return [...wallets].sort((a, b) => {
        const aDate = a.createdAt || a.created_at || "";
        const bDate = b.createdAt || b.created_at || "";

        if (aDate && bDate && aDate !== bDate) {
            return new Date(aDate).getTime() - new Date(bDate).getTime();
        }

        return Number(a.id || 0) - Number(b.id || 0);
    });
}

function syncTransactionWalletOptions(wallets = customWalletsCache) {
    const stableWallets = getStableSortedWallets(wallets);

    const accountTypeSelect = document.getElementById("accountType");
    const accountFilterSelect = document.getElementById("accountFilter");

    if (accountTypeSelect) {
        accountTypeSelect.value = accountTypeSelect.value || "";
    }

    renderAccountTypeFormOptions(stableWallets);

    if (accountFilterSelect) {
        accountFilterSelect.value = accountFilterSelect.value || "ALL";
    }

    renderAccountFilterCustomOptions(stableWallets);
}

function renderTransactionsWalletBalances() {
    const list = document.getElementById("transactionsWalletsList");

    if (!list) return;

    list.innerHTML = "";

    if (!Array.isArray(customWalletsCache) || customWalletsCache.length === 0) {
        list.innerHTML = `
            <div class="transactions-wallet-row transactions-wallet-loading">
                <span class="transactions-wallet-icon wallet-blue">💼</span>

                <div>
                    <strong>${transactionsT("No wallets")}</strong>
                    <small>${transactionsT("Create a wallet on the “Wallets” page")}</small>
                </div>

                <b>0,00 €</b>
            </div>
        `;

        return;
    }

    const stableWallets = getStableSortedWallets(customWalletsCache);

    stableWallets.forEach(wallet => {
        const walletKey = getWalletValue(wallet.id);
        const balance = Number(currentAccountBalances[walletKey] ?? wallet.balance ?? 0);

        const row = document.createElement("div");
        row.className = "transactions-wallet-row transactions-wallet-colored-row";

        const color = safeText(wallet.color, "#1f6bff");
        const icon = safeText(wallet.icon, "💼");
        const name = safeText(wallet.name, transactionsT("Wallet"));
        row.style.setProperty("--wallet-row-color", color);

        row.innerHTML = `
            <div class="transactions-wallet-icon">
                ${escapeHTML(icon)}
            </div>
    
            <div>
                <strong>${escapeHTML(name)}</strong>
            </div>
    
            <b>${formatMoney(balance)}</b>
        `;

        list.appendChild(row);
    });
}


// ==================================================
// BLOCK 8 — TRANSACTION RENDERING
// Filters, sorts and renders income, expense and transfer operations.
// ==================================================
function isTransferOperation(operation) {
    return operation?.type === "TRANSFER" || operation?.sourceType === "TRANSFER";
}

function getWalletLabelByAccountKey(accountKey) {
    const wallet = Array.isArray(customWalletsCache)
        ? customWalletsCache.find(item => {
            return String(getWalletValue(item.id)) === String(accountKey);
        })
        : null;

    if (wallet) {
        return safeText(wallet.name, transactionsT("Wallet"));
    }

    if (typeof getAccountLabel === "function") {
        return getAccountLabel(accountKey);
    }

    return accountKey || transactionsT("Wallet");
}

function getWalletIconByAccountKey(accountKey) {
    const wallet = Array.isArray(customWalletsCache)
        ? customWalletsCache.find(item => {
            return String(getWalletValue(item.id)) === String(accountKey);
        })
        : null;

    if (wallet) {
        return safeText(wallet.icon, "💼");
    }

    if (typeof getAccountIcon === "function") {
        return getAccountIcon(accountKey);
    }

    return "💼";
}

function getTransferRouteText(operation) {
    const fromLabel = getWalletLabelByAccountKey(operation.fromAccount);
    const toLabel = getWalletLabelByAccountKey(operation.toAccount);

    return `${fromLabel} → ${toLabel}`;
}

function normalizeTransfersForTransactions(transfers = []) {
    if (!Array.isArray(transfers)) {
        return [];
    }

    return transfers.map(transfer => {
        return {
            id: transfer.id,
            sourceType: "TRANSFER",
            type: "TRANSFER",
            category: "TRANSFER",
            accountType: transfer.fromAccount,
            fromAccount: transfer.fromAccount,
            toAccount: transfer.toAccount,
            amount: Number(transfer.amount || 0),
            date: transfer.date,
            createdAt: transfer.createdAt,
            description: transfer.description || ""
        };
    });
}


function getFilteredTransactions() {
    const selectedTypeFilter = document.getElementById("transactionFilter")?.value || "ALL";
    const selectedCategoryFilter = document.getElementById("categoryFilter")?.value || "ALL";
    const selectedAccountFilter = document.getElementById("accountFilter")?.value || "ALL";

    const searchDescription = document.getElementById("searchDescription")?.value.trim().toLowerCase() || "";
    const dateFrom = document.getElementById("dateFromFilter")?.value || "";
    const dateTo = document.getElementById("dateToFilter")?.value || "";

    const minAmountValue = document.getElementById("minAmountFilter")?.value || "";
    const maxAmountValue = document.getElementById("maxAmountFilter")?.value || "";

    const minAmount = minAmountValue === "" ? null : Number(minAmountValue);
    const maxAmount = maxAmountValue === "" ? null : Number(maxAmountValue);

    return transactionsCache.filter(transaction => {
        const isTransfer = isTransferOperation(transaction);

        const transactionCategory = isTransfer
            ? "TRANSFER"
            : normalizeCategory(transaction.category);

        const transactionAccountType = normalizeAccountType(transaction.accountType);
        const transactionDescription = safeText(transaction.description, "").toLowerCase();
        const transactionAmount = Number(transaction.amount);
        const transactionDate = transaction.date;

        const transferRouteText = isTransfer
            ? getTransferRouteText(transaction).toLowerCase()
            : "";

        const typeMatches =
            selectedTypeFilter === "ALL" ||
            transaction.type === selectedTypeFilter ||
            (selectedTypeFilter === "TRANSFER" && isTransfer);

        const categoryMatches =
            selectedCategoryFilter === "ALL" ||
            (!isTransfer && transactionCategory === selectedCategoryFilter) ||
            (isTransfer && selectedTypeFilter === "TRANSFER");

        const accountMatches =
            selectedAccountFilter === "ALL" ||
            transactionAccountType === selectedAccountFilter ||
            String(transaction.fromAccount || "") === String(selectedAccountFilter) ||
            String(transaction.toAccount || "") === String(selectedAccountFilter);

        const descriptionMatches =
            searchDescription === "" ||
            transactionDescription.includes(searchDescription) ||
            transferRouteText.includes(searchDescription);

        const dateFromMatches =
            dateFrom === "" || transactionDate >= dateFrom;

        const dateToMatches =
            dateTo === "" || transactionDate <= dateTo;

        const minAmountMatches =
            minAmount === null || transactionAmount >= minAmount;

        const maxAmountMatches =
            maxAmount === null || transactionAmount <= maxAmount;

        return typeMatches
            && categoryMatches
            && accountMatches
            && descriptionMatches
            && dateFromMatches
            && dateToMatches
            && minAmountMatches
            && maxAmountMatches;
    });
}

function getOperationSortTime(operation) {
    const createdAt = operation.createdAt || operation.created_at;

    if (createdAt) {
        return new Date(createdAt).getTime();
    }

    if (operation.date) {
        return new Date(operation.date).getTime();
    }

    return 0;
}

function sortTransactions(transactions) {
    const sortValue = document.getElementById("transactionSort")?.value || "NEWEST";

    return [...transactions].sort((a, b) => {
        if (sortValue === "OLDEST") {
            return getOperationSortTime(a) - getOperationSortTime(b);
        }

        if (sortValue === "AMOUNT_DESC") {
            return Number(b.amount || 0) - Number(a.amount || 0);
        }

        if (sortValue === "AMOUNT_ASC") {
            return Number(a.amount || 0) - Number(b.amount || 0);
        }

        return getOperationSortTime(b) - getOperationSortTime(a);
    });
}

function renderTransactions() {
    const transactionList = getTransactionList();

    if (!transactionList) return;

    const filteredTransactions = getFilteredTransactions();
    filteredTransactionsCache = filteredTransactions;

    updateTransactionsPageStats(filteredTransactions);

    const sortedTransactions = sortTransactions(filteredTransactions);

    const totalTransactions = sortedTransactions.length;
    const totalPages = Math.max(Math.ceil(totalTransactions / transactionsPerPage), 1);

    if (currentTransactionsPage > totalPages) {
        currentTransactionsPage = totalPages;
    }

    const startIndex = (currentTransactionsPage - 1) * transactionsPerPage;
    const endIndex = startIndex + transactionsPerPage;

    const visibleTransactions = sortedTransactions.slice(startIndex, endIndex);

    transactionList.innerHTML = "";

    renderTransactionsPagination(totalTransactions);

    const countText = document.getElementById("transactionsCountText");

    if (countText) {
        countText.textContent = formatTransactionsCountText(
            startIndex + 1,
            Math.min(endIndex, totalTransactions),
            totalTransactions
        );
    }

    if (totalTransactions === 0) {
        transactionList.innerHTML = `
            <li class="transactions-empty-row">
                ${transactionsT("No operations yet")}
            </li>
        `;
        return;
    }

    visibleTransactions.forEach(transaction => {
        const li = document.createElement("li");

        const isTransfer = isTransferOperation(transaction);

        li.className = isTransfer
            ? "transfer-transaction"
            : transaction.type === "INCOME"
                ? "income-transaction"
                : "expense-transaction";

        const accountType = normalizeAccountType(transaction.accountType);

        const category = isTransfer
            ? "TRANSFER"
            : normalizeCategory(transaction.category);

        const description = safeText(transaction.description, "-");
        const date = formatTransactionsDateForDisplay(transaction.date);

        const amount = transaction.type === "EXPENSE"
            ? `-${formatMoney(transaction.amount)}`
            : formatMoney(transaction.amount);

        const typeLabel = isTransfer
            ? transactionsT("Transfer")
            : getTransactionTypeLabel(transaction.type);

        const categoryLabel = isTransfer
            ? ""
            : getCategoryLabel(category);

        const categoryContent = isTransfer
            ? ""
            : `${getCategoryIcon(category)} ${escapeHTML(categoryLabel)}`;

        const accountLabel = isTransfer
            ? getTransferRouteText(transaction)
            : getAccountLabel(accountType);

        const accountContent = isTransfer
            ? `${getWalletIconByAccountKey(transaction.fromAccount)} ${escapeHTML(getWalletLabelByAccountKey(transaction.fromAccount))} → ${getWalletIconByAccountKey(transaction.toAccount)} ${escapeHTML(getWalletLabelByAccountKey(transaction.toAccount))}`
            : `${getAccountIcon(accountType)} ${escapeHTML(accountLabel)}`;

        li.innerHTML = `
        <div class="transaction-main-info">
            <div class="transaction-top-line">
                <span class="transaction-date">${date}</span>
    
                <span class="transaction-type">
                    ${typeLabel}
                </span>
                
                ${
            isTransfer
                ? ""
                : `<span class="transaction-category">
                        ${categoryContent}
                   </span>`
        }
        
                <span class="transaction-account">
                    ${accountContent}
                </span>
            </div>
    
            <span class="transaction-description">
                ${escapeHTML(description)}
            </span>
        </div>
    
        <div class="transaction-amount-box">
            <div class="transaction-amount">
                ${amount}
            </div>
    
            <div class="transaction-actions">
                <button type="button" class="view-btn" title="${transactionsT("View")}">👁</button>
    
                ${
            isTransfer
                ? ""
                : `<button type="button" class="edit-btn" title="${transactionsT("Edit")}">✎ ${transactionsT("Edit")}</button>`
        }
    
                <button type="button" class="delete-btn" title="${transactionsT("Delete")}">🗑</button>
            </div>
        </div>
    `;

        li.querySelector(".view-btn")?.addEventListener("click", function () {
            viewTransactionDetails(transaction);
        });

        li.querySelector(".edit-btn")?.addEventListener("click", function () {
            startEditTransaction(transaction);
        });

        li.querySelector(".delete-btn")?.addEventListener("click", function () {
            confirmDeleteTransaction(transaction);
        });

        transactionList.appendChild(li);
    });
}


// ==================================================
// BLOCK 9 — KPI STATS
// ==================================================

function updateTransactionsPageStats(transactions) {
    const income = transactions
        .filter(transaction => transaction.type === "INCOME")
        .reduce((sum, transaction) => sum + Number(transaction.amount || 0), 0);

    const expense = transactions
        .filter(transaction => transaction.type === "EXPENSE")
        .reduce((sum, transaction) => sum + Number(transaction.amount || 0), 0);

    const availableToSpend = Number(staticWalletBalance || 0);

    const incomeElement = document.getElementById("transactionsPeriodIncome");
    const expenseElement = document.getElementById("transactionsPeriodExpense");
    const resultElement = document.getElementById("transactionsPeriodResult");

    if (incomeElement) {
        incomeElement.textContent = formatMoney(income);
    }

    if (expenseElement) {
        expenseElement.textContent = formatMoney(expense);
    }

    if (resultElement) {
        resultElement.textContent = formatMoney(availableToSpend);
        resultElement.classList.toggle("expense-amount", availableToSpend < 0);
        resultElement.classList.toggle("income-amount", availableToSpend >= 0);
    }

}


// ==================================================
// BLOCK 10 — PAGINATION
// ==================================================

function renderTransactionsPagination(totalItems) {
    const pagination = document.getElementById("transactionsPagination");

    if (!pagination) return;

    const totalPages = Math.max(Math.ceil(totalItems / transactionsPerPage), 1);

    pagination.innerHTML = "";

    function createPageButton(label, page, isActive = false, isDisabled = false) {
        const button = document.createElement("button");

        button.type = "button";
        button.textContent = label;

        if (isActive) {
            button.classList.add("active");
        }

        if (isDisabled) {
            button.disabled = true;
        }

        if (!isDisabled && page !== null) {
            button.addEventListener("click", function () {
                currentTransactionsPage = page;
                renderTransactions();
            });
        }

        pagination.appendChild(button);
    }

    createPageButton("‹", currentTransactionsPage - 1, false, currentTransactionsPage === 1);

    if (totalPages <= 5) {
        for (let page = 1; page <= totalPages; page++) {
            createPageButton(String(page), page, page === currentTransactionsPage);
        }
    } else {
        createPageButton("1", 1, currentTransactionsPage === 1);

        if (currentTransactionsPage > 3) {
            createPageButton("…", null, false, true);
        }

        const startPage = Math.max(2, currentTransactionsPage - 1);
        const endPage = Math.min(totalPages - 1, currentTransactionsPage + 1);

        for (let page = startPage; page <= endPage; page++) {
            createPageButton(String(page), page, page === currentTransactionsPage);
        }

        if (currentTransactionsPage < totalPages - 2) {
            createPageButton("…", null, false, true);
        }

        createPageButton(String(totalPages), totalPages, currentTransactionsPage === totalPages);
    }

    createPageButton("›", currentTransactionsPage + 1, false, currentTransactionsPage === totalPages);
}


// ==================================================
// BLOCK 11 — FORM AND FILTER HELPERS
// ==================================================

function resetTransactionFormState() {
    editingTransactionId = null;

    const form = getTransactionForm();

    if (!form) return;

    form.reset();

    const dateInput = getDateInput();

    if (dateInput) {
        dateInput.value = getTodayDate();
    }

    updateTransactionsDateDisplays();

    const submitButton = document.getElementById("transactionSubmitBtn");

    if (submitButton) {
        submitButton.textContent = transactionsT("Add transaction");
    }

    setTransactionsFormSelectValue("type", "INCOME");
    setTransactionsFormSelectValue("category", "FOOD");

    if (!getAccountTypeInput()?.value && Array.isArray(customWalletsCache) && customWalletsCache.length > 0) {
        setTransactionsFormSelectValue("accountType", getWalletValue(getStableSortedWallets(customWalletsCache)[0].id));
    }

    applyQuickTransactionFromStorage();
}

function showTransactionFormPanel() {
    getTransactionFormPanel()?.classList.remove("is-hidden");
}

function hideTransactionFormPanel() {
    getTransactionFormPanel()?.classList.add("is-hidden");
}

function setTransactionFiltersOpen(isOpen) {
    const filtersCard = document.querySelector(".transactions-filters-card");
    const toggleButton = document.getElementById("toggleTransactionFiltersBtn");

    if (!filtersCard || !toggleButton) return;

    filtersCard.classList.toggle("is-collapsed", !isOpen);

    toggleButton.textContent = isOpen
        ? transactionsT("Hide filters")
        : transactionsT("Show filters");

    toggleButton.setAttribute("aria-expanded", String(isOpen));
}

function clearTransactionFilters() {
    const selectFilterIds = [
        "transactionFilter",
        "categoryFilter",
        "accountFilter"
    ];

    selectFilterIds.forEach(id => {
        const element = document.getElementById(id);

        if (element) {
            element.value = "ALL";
        }
    });

    const inputFilterIds = [
        "searchDescription",
        "minAmountFilter",
        "maxAmountFilter"
    ];

    inputFilterIds.forEach(id => {
        const element = document.getElementById(id);

        if (element) {
            element.value = "";
        }
    });

    // Important:
    // Dates are not cleared to empty values.
    // The period is forcibly reset to the current month.
    setDefaultTransactionsMonthPeriod(true);

    refreshTransactionsFilterLabels();

    currentTransactionsPage = 1;
    renderTransactions();
}

// ==================================================
// BLOCK 11.1 — CUSTOM DATE PICKER
// Custom calendar for transaction date and date filters.
// Uses i18n.js through transactionsT(...) for all text.
// ==================================================

let activeTransactionsDateTarget = null;
let transactionsDatePickerMonth = new Date();

function getTransactionsDatePickerLabels() {
    return {
        months: [
            transactionsT("January"),
            transactionsT("February"),
            transactionsT("March"),
            transactionsT("April"),
            transactionsT("May"),
            transactionsT("June"),
            transactionsT("July"),
            transactionsT("August"),
            transactionsT("September"),
            transactionsT("October"),
            transactionsT("November"),
            transactionsT("December")
        ],
        weekdays: [
            transactionsT("Mon"),
            transactionsT("Tue"),
            transactionsT("Wed"),
            transactionsT("Thu"),
            transactionsT("Fri"),
            transactionsT("Sat"),
            transactionsT("Sun")
        ],
        today: transactionsT("Today"),
        reset: transactionsT("Reset")
    };
}

function formatTransactionsDateForInput(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function formatTransactionsDateForDisplay(dateValue) {
    if (!dateValue) {
        return "--.--.--";
    }

    const [year, month, day] = String(dateValue).split("-");

    if (!year || !month || !day) {
        return "--.--.--";
    }

    const shortYear = year.slice(-2);

    return `${day}.${month}.${shortYear}`;
}

function updateTransactionsDateDisplays() {
    const pairs = [
        ["date", "dateDisplay"],
        ["dateFromFilter", "dateFromFilterDisplay"],
        ["dateToFilter", "dateToFilterDisplay"]
    ];

    pairs.forEach(([inputId, displayId]) => {
        const input = document.getElementById(inputId);
        const display = document.getElementById(displayId);

        if (!input || !display) return;

        display.textContent = formatTransactionsDateForDisplay(input.value);
    });
}

function bindTransactionsCustomDatePickers() {
    document.querySelectorAll(".transactions-date-picker-trigger").forEach(button => {
        button.addEventListener("click", function (event) {
            event.preventDefault();
            event.stopPropagation();

            const targetId = button.dataset.dateTarget;
            const input = document.getElementById(targetId);

            if (!input) return;

            activeTransactionsDateTarget = targetId;

            const selectedDate = input.value
                ? new Date(`${input.value}T00:00:00`)
                : new Date();

            transactionsDatePickerMonth = new Date(
                selectedDate.getFullYear(),
                selectedDate.getMonth(),
                1
            );

            openTransactionsDatePicker(button);
        });
    });

    document.removeEventListener("click", closeTransactionsDatePickerOnOutsideClick);
    document.addEventListener("click", closeTransactionsDatePickerOnOutsideClick);
}

function closeTransactionsDatePickerOnOutsideClick(event) {
    const picker = document.querySelector(".transactions-custom-date-picker");

    if (!picker) return;

    const clickedInsidePicker = picker.contains(event.target);
    const clickedTrigger = event.target.closest(".transactions-date-picker-trigger");

    if (!clickedInsidePicker && !clickedTrigger) {
        picker.remove();
    }
}

function openTransactionsDatePicker(anchorButton) {
    document.querySelector(".transactions-custom-date-picker")?.remove();

    const picker = document.createElement("div");
    picker.className = "transactions-custom-date-picker";

    document.body.appendChild(picker);

    renderTransactionsDatePicker(picker);

    const rect = anchorButton.getBoundingClientRect();

    picker.style.left = `${rect.left + window.scrollX}px`;
    picker.style.top = `${rect.bottom + window.scrollY + 10}px`;

    const pickerRect = picker.getBoundingClientRect();
    const overflowRight = pickerRect.right - window.innerWidth + 16;

    if (overflowRight > 0) {
        picker.style.left = `${rect.left + window.scrollX - overflowRight}px`;
    }
}

function renderTransactionsDatePicker(picker) {
    const labels = getTransactionsDatePickerLabels();

    const year = transactionsDatePickerMonth.getFullYear();
    const month = transactionsDatePickerMonth.getMonth();

    const selectedInput = document.getElementById(activeTransactionsDateTarget);
    const selectedValue = selectedInput?.value || "";

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const startOffset = (firstDay.getDay() + 6) % 7;
    const daysInMonth = lastDay.getDate();

    const previousMonthLastDay = new Date(year, month, 0).getDate();

    const cells = [];

    for (let i = startOffset - 1; i >= 0; i--) {
        const day = previousMonthLastDay - i;
        const date = new Date(year, month - 1, day);

        cells.push({
            day,
            date,
            muted: true
        });
    }

    for (let day = 1; day <= daysInMonth; day++) {
        cells.push({
            day,
            date: new Date(year, month, day),
            muted: false
        });
    }

    while (cells.length % 7 !== 0 || cells.length < 42) {
        const nextDay = cells.length - startOffset - daysInMonth + 1;
        const date = new Date(year, month + 1, nextDay);

        cells.push({
            day: nextDay,
            date,
            muted: true
        });
    }

    picker.innerHTML = `
        <div class="transactions-custom-date-picker-header">
            <button type="button" class="transactions-date-nav-btn" data-action="prev">‹</button>

            <strong>${labels.months[month]} ${year}</strong>

            <button type="button" class="transactions-date-nav-btn" data-action="next">›</button>
        </div>

        <div class="transactions-custom-date-weekdays">
            ${labels.weekdays.map(day => `<span>${day}</span>`).join("")}
        </div>

        <div class="transactions-custom-date-days">
            ${cells.map(cell => {
        const value = formatTransactionsDateForInput(cell.date);
        const isSelected = value === selectedValue;

        return `
                    <button
                        type="button"
                        class="${cell.muted ? "is-muted" : ""} ${isSelected ? "is-selected" : ""}"
                        data-date="${value}"
                    >
                        ${cell.day}
                    </button>
                `;
    }).join("")}
        </div>

        <div class="transactions-custom-date-picker-footer">
            <button type="button" data-action="today">${labels.today}</button>
            <button type="button" data-action="reset">${labels.reset}</button>
        </div>
    `;

    picker.querySelector('[data-action="prev"]')?.addEventListener("click", function (event) {
        event.stopPropagation();
        transactionsDatePickerMonth = new Date(year, month - 1, 1);
        renderTransactionsDatePicker(picker);
    });

    picker.querySelector('[data-action="next"]')?.addEventListener("click", function (event) {
        event.stopPropagation();
        transactionsDatePickerMonth = new Date(year, month + 1, 1);
        renderTransactionsDatePicker(picker);
    });

    picker.querySelector('[data-action="today"]')?.addEventListener("click", function (event) {
        event.stopPropagation();
        setTransactionsCustomDate(activeTransactionsDateTarget, formatTransactionsDateForInput(new Date()));
        picker.remove();
    });

    picker.querySelector('[data-action="reset"]')?.addEventListener("click", function (event) {
        event.stopPropagation();
        setTransactionsCustomDate(activeTransactionsDateTarget, "");
        picker.remove();
    });

    picker.querySelectorAll("[data-date]").forEach(button => {
        button.addEventListener("click", function (event) {
            event.stopPropagation();
            setTransactionsCustomDate(activeTransactionsDateTarget, button.dataset.date);
            picker.remove();
        });
    });
}

function setTransactionsCustomDate(inputId, value) {
    const input = document.getElementById(inputId);

    if (!input) return;

    input.value = value;

    updateTransactionsDateDisplays();

    input.dispatchEvent(new Event("change", {
        bubbles: true
    }));
}


function getTransactionsFilterOptionLabel(filterId, value) {
    const menu = document.querySelector(`[data-filter-menu="${filterId}"]`);
    const option = menu?.querySelector(`[data-value="${CSS.escape(String(value))}"]`);

    return option?.textContent.trim() || "";
}

function setTransactionsCustomFilterValue(filterId, value, shouldRender = true) {
    const input = document.getElementById(filterId);
    const wrapper = document.querySelector(`[data-filter-wrapper="${filterId}"]`);
    const label = document.querySelector(`[data-filter-label="${filterId}"]`);
    const menu = document.querySelector(`[data-filter-menu="${filterId}"]`);

    if (!input || !wrapper || !label || !menu) {
        return;
    }

    input.value = value;

    const optionLabel = getTransactionsFilterOptionLabel(filterId, value);

    if (optionLabel) {
        label.textContent = optionLabel;
    }

    menu.querySelectorAll(".transactions-custom-filter-option").forEach(option => {
        option.classList.toggle("is-active", option.dataset.value === String(value));
    });

    wrapper.classList.remove("is-open");

    if (shouldRender) {
        currentTransactionsPage = 1;
        renderTransactions();
    }
}

function closeTransactionsFilterDropdowns(exceptWrapper = null) {
    document.querySelectorAll(".transactions-custom-filter.is-open").forEach(wrapper => {
        if (wrapper !== exceptWrapper) {
            wrapper.classList.remove("is-open");
        }
    });
}

function bindTransactionsFilterDropdowns() {
    document.querySelectorAll(".transactions-custom-filter").forEach(wrapper => {
        const filterId = wrapper.dataset.filterWrapper;
        const button = wrapper.querySelector("[data-filter-button]");
        const menu = wrapper.querySelector("[data-filter-menu]");

        if (!filterId || !button || !menu) {
            return;
        }

        button.addEventListener("click", function (event) {
            event.stopPropagation();

            const shouldOpen = !wrapper.classList.contains("is-open");

            closeTransactionsFilterDropdowns(wrapper);
            wrapper.classList.toggle("is-open", shouldOpen);
        });

        menu.querySelectorAll(".transactions-custom-filter-option").forEach(option => {
            option.addEventListener("click", function (event) {
                event.stopPropagation();

                setTransactionsCustomFilterValue(filterId, option.dataset.value || "ALL", true);
            });
        });
    });

    document.addEventListener("click", function closeCustomFiltersOnOutsideClick(event) {
        const page = getTransactionsPage();

        if (!page?.isConnected) {
            document.removeEventListener("click", closeCustomFiltersOnOutsideClick);
            return;
        }

        if (!event.target.closest(".transactions-custom-filter")) {
            closeTransactionsFilterDropdowns();
        }
    });

    document.addEventListener("keydown", function closeCustomFiltersOnEscape(event) {
        const page = getTransactionsPage();

        if (!page?.isConnected) {
            document.removeEventListener("keydown", closeCustomFiltersOnEscape);
            return;
        }

        if (event.key === "Escape") {
            closeTransactionsFilterDropdowns();
        }
    });
}

function renderAccountFilterCustomOptions(wallets = []) {
    const menu = document.querySelector('[data-filter-menu="accountFilter"]');
    const currentValue = document.getElementById("accountFilter")?.value || "ALL";

    if (!menu) {
        return;
    }

    menu.innerHTML = "";

    const allButton = document.createElement("button");
    allButton.type = "button";
    allButton.className = "transactions-custom-filter-option";
    allButton.dataset.value = "ALL";
    allButton.textContent = transactionsT("All wallets");
    menu.appendChild(allButton);

    wallets.forEach(wallet => {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "transactions-custom-filter-option";
        button.dataset.value = getWalletValue(wallet.id);
        button.textContent = safeText(wallet.name, transactionsT("Wallet"));

        menu.appendChild(button);
    });

    menu.querySelectorAll(".transactions-custom-filter-option").forEach(option => {
        option.addEventListener("click", function (event) {
            event.stopPropagation();

            setTransactionsCustomFilterValue("accountFilter", option.dataset.value || "ALL", true);
        });
    });

    const hasCurrentValue = [...menu.querySelectorAll(".transactions-custom-filter-option")].some(option => {
        return option.dataset.value === currentValue;
    });

    setTransactionsCustomFilterValue("accountFilter", hasCurrentValue ? currentValue : "ALL", false);
}

function refreshTransactionsFilterLabels() {
    ["transactionFilter", "categoryFilter", "accountFilter"].forEach(filterId => {
        const input = document.getElementById(filterId);

        if (input) {
            setTransactionsCustomFilterValue(filterId, input.value || "ALL", false);
        }
    });
}

function getTransactionsFormSelectOptionLabel(selectId, value) {
    const menu = document.querySelector(`[data-form-select-menu="${selectId}"]`);
    const option = menu?.querySelector(`[data-value="${CSS.escape(String(value))}"]`);

    return option?.textContent.trim() || "";
}

function closeTransactionsFormDropdowns(exceptWrapper = null) {
    document.querySelectorAll(".transactions-form-select.is-open").forEach(wrapper => {
        if (wrapper !== exceptWrapper) {
            wrapper.classList.remove("is-open");
        }
    });
}

function setTransactionsFormSelectValue(selectId, value) {
    const input = document.getElementById(selectId);
    const wrapper = document.querySelector(`[data-form-select-wrapper="${selectId}"]`);
    const button = document.querySelector(`[data-form-select-button="${selectId}"]`);
    const label = document.querySelector(`[data-form-select-label="${selectId}"]`);
    const menu = document.querySelector(`[data-form-select-menu="${selectId}"]`);

    if (!input || !wrapper || !button || !label || !menu) {
        return;
    }

    const normalizedValue = String(value ?? "");

    input.value = normalizedValue;

    const optionLabel = getTransactionsFormSelectOptionLabel(selectId, normalizedValue);

    if (optionLabel) {
        label.textContent = optionLabel;
    }

    menu.querySelectorAll(".transactions-form-select-option").forEach(option => {
        option.classList.toggle("is-active", option.dataset.value === normalizedValue);
    });

    if (selectId === "type") {
        const isIncome = normalizedValue === "INCOME";
        const isExpense = normalizedValue === "EXPENSE";

        button.classList.toggle("is-income", isIncome);
        button.classList.toggle("is-expense", isExpense);
        wrapper.classList.toggle("is-income", isIncome);
        wrapper.classList.toggle("is-expense", isExpense);
    }

    wrapper.classList.remove("is-open");
}

function bindTransactionsFormDropdowns() {
    document.querySelectorAll(".transactions-form-select").forEach(wrapper => {
        const selectId = wrapper.dataset.formSelectWrapper;
        const button = wrapper.querySelector("[data-form-select-button]");
        const menu = wrapper.querySelector("[data-form-select-menu]");

        if (!selectId || !button || !menu) {
            return;
        }

        button.addEventListener("click", function (event) {
            event.stopPropagation();

            const shouldOpen = !wrapper.classList.contains("is-open");

            closeTransactionsFormDropdowns(wrapper);
            wrapper.classList.toggle("is-open", shouldOpen);
        });

        menu.querySelectorAll(".transactions-form-select-option").forEach(option => {
            option.addEventListener("click", function (event) {
                event.stopPropagation();

                setTransactionsFormSelectValue(selectId, option.dataset.value ?? "");
            });
        });
    });

    document.addEventListener("click", function closeFormSelectsOnOutsideClick(event) {
        const page = getTransactionsPage();

        if (!page?.isConnected) {
            document.removeEventListener("click", closeFormSelectsOnOutsideClick);
            return;
        }

        if (!event.target.closest(".transactions-form-select")) {
            closeTransactionsFormDropdowns();
        }
    });

    document.addEventListener("keydown", function closeFormSelectsOnEscape(event) {
        const page = getTransactionsPage();

        if (!page?.isConnected) {
            document.removeEventListener("keydown", closeFormSelectsOnEscape);
            return;
        }

        if (event.key === "Escape") {
            closeTransactionsFormDropdowns();
        }
    });

    refreshTransactionsFormSelectLabels();
}

function renderAccountTypeFormOptions(wallets = []) {
    const menu = document.querySelector('[data-form-select-menu="accountType"]');
    const input = document.getElementById("accountType");

    if (!menu || !input) {
        return;
    }

    const currentValue = input.value || "";

    menu.innerHTML = "";

    if (!Array.isArray(wallets) || wallets.length === 0) {
        const emptyButton = document.createElement("button");

        emptyButton.type = "button";
        emptyButton.className = "transactions-form-select-option is-active";
        emptyButton.dataset.value = "";
        emptyButton.textContent = transactionsT("No wallets");

        menu.appendChild(emptyButton);

        setTransactionsFormSelectValue("accountType", "");
        return;
    }

    wallets.forEach(wallet => {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "transactions-form-select-option";
        button.dataset.value = getWalletValue(wallet.id);
        button.textContent = safeText(wallet.name, transactionsT("Wallet"));

        button.addEventListener("click", function (event) {
            event.stopPropagation();
            setTransactionsFormSelectValue("accountType", button.dataset.value || "");
        });

        menu.appendChild(button);
    });

    const availableValues = wallets.map(wallet => String(getWalletValue(wallet.id)));
    const nextValue = availableValues.includes(String(currentValue))
        ? currentValue
        : availableValues[0];

    setTransactionsFormSelectValue("accountType", nextValue);
}

function refreshTransactionsFormSelectLabels() {
    ["type", "category", "accountType"].forEach(selectId => {
        const input = document.getElementById(selectId);

        if (!input) {
            return;
        }

        setTransactionsFormSelectValue(selectId, input.value);
    });
}

function bindTransactionsPerPageDropdown() {
    const wrapper = document.getElementById("transactionsCustomPerPage");
    const hiddenInput = document.getElementById("transactionsPerPageSelect");
    const button = document.getElementById("transactionsCustomPerPageButton");
    const label = document.getElementById("transactionsCustomPerPageLabel");
    const menu = document.getElementById("transactionsCustomPerPageMenu");

    if (!wrapper || !hiddenInput || !button || !label || !menu) {
        return;
    }

    function closeMenu() {
        wrapper.classList.remove("is-open");
    }

    function updateSelectedOption(value) {
        const normalizedValue = String(value || "10");

        hiddenInput.value = normalizedValue;
        label.textContent = normalizedValue;

        menu.querySelectorAll(".transactions-custom-per-page-option").forEach(option => {
            option.classList.toggle("is-active", option.dataset.value === normalizedValue);
        });
    }

    updateSelectedOption(transactionsPerPage || hiddenInput.value || "10");

    button.addEventListener("click", function (event) {
        event.stopPropagation();
        wrapper.classList.toggle("is-open");
    });

    menu.querySelectorAll(".transactions-custom-per-page-option").forEach(option => {
        option.addEventListener("click", function (event) {
            event.stopPropagation();

            const value = Number(option.dataset.value || 10);

            transactionsPerPage = value;
            currentTransactionsPage = 1;

            updateSelectedOption(value);
            closeMenu();
            renderTransactions();
        });
    });

    document.addEventListener("click", function closePerPageMenuOnOutsideClick(event) {
        if (!wrapper.isConnected) {
            document.removeEventListener("click", closePerPageMenuOnOutsideClick);
            return;
        }

        if (!wrapper.contains(event.target)) {
            closeMenu();
        }
    });

    document.addEventListener("keydown", function closePerPageMenuOnEscape(event) {
        if (!wrapper.isConnected) {
            document.removeEventListener("keydown", closePerPageMenuOnEscape);
            return;
        }

        if (event.key === "Escape") {
            closeMenu();
        }
    });
}

function getTransactionsSortLabel(sortValue) {
    const labels = {
        NEWEST: "Newest first",
        OLDEST: "Oldest first",
        AMOUNT_DESC: "Highest amount first",
        AMOUNT_ASC: "Lowest amount first"
    };

    return transactionsT(labels[sortValue] || labels.NEWEST);
}

function bindTransactionsSortDropdown() {
    const wrapper = document.getElementById("transactionsCustomSort");
    const hiddenInput = document.getElementById("transactionSort");
    const button = document.getElementById("transactionsCustomSortButton");
    const label = document.getElementById("transactionsCustomSortLabel");
    const menu = document.getElementById("transactionsCustomSortMenu");

    if (!wrapper || !hiddenInput || !button || !label || !menu) {
        return;
    }

    function closeMenu() {
        wrapper.classList.remove("is-open");
        button.setAttribute("aria-expanded", "false");
    }

    function openMenu() {
        wrapper.classList.add("is-open");
        button.setAttribute("aria-expanded", "true");
    }

    function updateSelectedOption(sortValue) {
        hiddenInput.value = sortValue;
        label.textContent = getTransactionsSortLabel(sortValue);

        menu.querySelectorAll(".transactions-custom-sort-option").forEach(option => {
            const isActive = option.dataset.value === sortValue;

            option.classList.toggle("is-active", isActive);
            option.setAttribute("aria-selected", String(isActive));
        });
    }

    updateSelectedOption(hiddenInput.value || "NEWEST");

    button.addEventListener("click", function (event) {
        event.stopPropagation();

        if (wrapper.classList.contains("is-open")) {
            closeMenu();
            return;
        }

        openMenu();
    });

    menu.querySelectorAll(".transactions-custom-sort-option").forEach(option => {
        option.addEventListener("click", function (event) {
            event.stopPropagation();

            const sortValue = option.dataset.value || "NEWEST";

            updateSelectedOption(sortValue);
            closeMenu();

            currentTransactionsPage = 1;
            renderTransactions();
        });
    });

    document.addEventListener("click", function closeSortMenuOnOutsideClick(event) {
        if (!wrapper.isConnected) {
            document.removeEventListener("click", closeSortMenuOnOutsideClick);
            return;
        }

        if (!wrapper.contains(event.target)) {
            closeMenu();
        }
    });

    document.addEventListener("keydown", function closeSortMenuOnEscape(event) {
        if (!wrapper.isConnected) {
            document.removeEventListener("keydown", closeSortMenuOnEscape);
            return;
        }

        if (event.key === "Escape") {
            closeMenu();
        }
    });
}

function resetTransactionsPageAndLoad() {
    currentTransactionsPage = 1;
    renderTransactions();
}

function applyQuickTransactionFromStorage() {
    const quickAccount = localStorage.getItem("sftQuickAccountType");
    const quickType = localStorage.getItem("sftQuickTransactionType");

    if (quickAccount && getAccountTypeInput()) {
        setTransactionsFormSelectValue("accountType", quickAccount);
    }

    if (quickType && getTypeInput()) {
        setTransactionsFormSelectValue("type", quickType);
    }

    localStorage.removeItem("sftQuickAccountType");
    localStorage.removeItem("sftQuickTransactionType");
}


// ==================================================
// BLOCK 12 — FORM SUBMIT
// ==================================================

async function handleTransactionSubmit(event) {
    event.preventDefault();

    const email = requireLogin();

    if (!email) return;

    const amountInput = getAmountInput();
    const typeInput = getTypeInput();
    const categoryInput = getCategoryInput();
    const accountTypeInput = getAccountTypeInput();
    const dateInput = getDateInput();
    const descriptionInput = getDescriptionInput();

    if (!isValidMoneyAmount(amountInput.value)) {
        alert(transactionsT("The amount must be between 0 and 100,000,000 €"));
        return;
    }

    if (!accountTypeInput.value) {
        alert(transactionsT("Choose wallet"));
        return;
    }

    if (!dateInput.value) {
        alert(transactionsT("Choose date"));
        return;
    }

    const transaction = {
        amount: Math.abs(Number(String(amountInput.value).replace(",", "."))),
        type: typeInput.value,
        category: categoryInput.value,
        accountType: accountTypeInput.value,
        date: dateInput.value,
        description: descriptionInput.value.trim()
    };

    try {
        let response;

        if (editingTransactionId) {
            response = await fetch(`/transactions/${editingTransactionId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(transaction)
            });
        } else {
            response = await fetch(`/transactions?email=${encodeURIComponent(email)}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(transaction)
            });
        }

        if (!response.ok) {
            const errorText = await response.text();
            alert(errorText || transactionsT("Error while saving transaction"));
            return;
        }

        editingTransactionId = null;

        await loadTransactionsPageData();

    } catch (error) {
        console.error("Transaction request failed:", error);
        alert(transactionsT("Server connection error while saving transaction"));
    }
}


// ==================================================
// BLOCK 13 — VIEW / EDIT / DELETE
// ==================================================

function startEditTransaction(transaction) {
    editingTransactionId = transaction.id;

    showTransactionFormPanel();

    if (getAmountInput()) getAmountInput().value = transaction.amount;
    if (getTypeInput()) setTransactionsFormSelectValue("type", transaction.type);
    if (getCategoryInput()) setTransactionsFormSelectValue("category", normalizeCategory(transaction.category));
    if (getAccountTypeInput()) setTransactionsFormSelectValue("accountType", normalizeAccountType(transaction.accountType));
    if (getDateInput()) getDateInput().value = transaction.date;
    if (getDescriptionInput()) getDescriptionInput().value = safeText(transaction.description, "");

    const submitButton = document.getElementById("transactionSubmitBtn");

    if (submitButton) {
        submitButton.textContent = transactionsT("Update transaction");
    }

    getTransactionForm()?.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

    getAmountInput()?.focus();
}

function viewTransferDetails(transaction) {
    const date = formatDisplayDate(transaction.date);

    const fromName = getWalletLabelByAccountKey(transaction.fromAccount);
    const toName = getWalletLabelByAccountKey(transaction.toAccount);

    const fromIcon = getWalletIconByAccountKey(transaction.fromAccount);
    const toIcon = getWalletIconByAccountKey(transaction.toAccount);

    const amount = formatMoney(transaction.amount);
    const description = safeText(transaction.description, transactionsT("Transfer between wallets"));

    const oldModal = document.querySelector(".transaction-view-modal");

    if (oldModal) {
        oldModal.remove();
    }

    const modal = document.createElement("div");
    modal.className = "transaction-view-modal transaction-transfer-view-modal";

    modal.innerHTML = `
        <div class="transaction-view-dialog transaction-transfer-view-dialog">
            <button type="button" class="transaction-view-close">×</button>

            <div class="transaction-view-header">
                <span class="transaction-view-icon">↔</span>

                <div>
                    <h3>${transactionsT("Transfer details")}</h3>
                    <p>${date}</p>
                </div>
            </div>

            <div class="transaction-view-amount is-transfer">
                ${amount}
            </div>

            <div class="transfer-details-route">
                <div class="transfer-details-card">
                    <span>${transactionsT("From wallet")}</span>
                    <strong class="transfer-wallet-name">
                        <span class="transfer-wallet-icon">${fromIcon}</span>
                        <span class="transfer-wallet-text">${escapeHTML(fromName)}</span>
                    </strong>
                </div>

                <div class="transfer-details-arrow">→</div>

                <div class="transfer-details-card">
                    <span>${transactionsT("To wallet")}</span>
                    <strong class="transfer-wallet-name">
                        <span class="transfer-wallet-icon">${toIcon}</span>
                        <span class="transfer-wallet-text">${escapeHTML(toName)}</span>
                    </strong>
                </div>
            </div>

            <div class="transaction-view-grid">
                <div>
                    <span>${transactionsT("Type")}</span>
                    <strong>${transactionsT("Transfer")}</strong>
                </div>

                <div>
                    <span>${transactionsT("Date")}</span>
                    <strong>${date}</strong>
                </div>
            </div>

            <div class="transaction-view-description">
                <span>${transactionsT("Description")}</span>
                <strong>${escapeHTML(description)}</strong>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    const closeButton = modal.querySelector(".transaction-view-close");

    function closeModal() {
        modal.remove();
    }

    closeButton?.addEventListener("click", closeModal);

    modal.addEventListener("click", function (event) {
        if (event.target === modal) {
            closeModal();
        }
    });

    document.addEventListener("keydown", function closeOnEscape(event) {
        if (!modal.isConnected) {
            document.removeEventListener("keydown", closeOnEscape);
            return;
        }

        if (event.key === "Escape") {
            closeModal();
            document.removeEventListener("keydown", closeOnEscape);
        }
    });
}

function viewTransactionDetails(transaction) {
    if (isTransferOperation(transaction)) {
        viewTransferDetails(transaction);
        return;
    }
    const category = normalizeCategory(transaction.category);
    const accountType = normalizeAccountType(transaction.accountType);

    const typeLabel = getTransactionTypeLabel(transaction.type);
    const categoryLabel = getCategoryLabel(category);
    const accountLabel = getAccountLabel(accountType);
    const date = formatDisplayDate(transaction.date);

    const isExpense = transaction.type === "EXPENSE";

    const amount = isExpense
        ? `-${formatMoney(transaction.amount)}`
        : `+${formatMoney(transaction.amount)}`;

    const oldModal = document.querySelector(".transaction-view-modal");

    if (oldModal) {
        oldModal.remove();
    }

    const modal = document.createElement("div");

    modal.className = "transaction-view-modal";

    modal.innerHTML = `
        <div class="transaction-view-dialog">
            <button type="button" class="transaction-view-close">×</button>

            <div class="transaction-view-header">
                <span class="transaction-view-icon">${isExpense ? "↓" : "↑"}</span>

                <div>
                    <h3>${transactionsT("Operation details")}</h3>
                    <p>${date}</p>
                </div>
            </div>

            <div class="transaction-view-amount ${isExpense ? "is-expense" : "is-income"}">
                ${amount}
            </div>

            <div class="transaction-view-grid">
                <div>
                    <span>${transactionsT("Type")}</span>
                    <strong>${typeLabel}</strong>
                </div>

                <div>
                    <span>${transactionsT("Category")}</span>
                    <strong>${getCategoryIcon(category)} ${escapeHTML(categoryLabel)}</strong>
                </div>

                <div>
                    <span>${transactionsT("Wallet")}</span>
                    <strong>${getAccountIcon(accountType)} ${escapeHTML(accountLabel)}</strong>
                </div>

                <div>
                    <span>${transactionsT("Date")}</span>
                    <strong>${date}</strong>
                </div>
            </div>

            <div class="transaction-view-description">
                <span>${transactionsT("Description")}</span>
                <p>${escapeHTML(safeText(transaction.description, transactionsT("No description")))}</p>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    modal.querySelector(".transaction-view-close")?.addEventListener("click", function () {
        modal.remove();
    });

    modal.addEventListener("click", function (event) {
        if (event.target === modal) {
            modal.remove();
        }
    });
}

function confirmDeleteTransaction(transaction) {
    const isTransfer = isTransferOperation(transaction);

    const oldModal = document.querySelector(".transaction-confirm-modal");

    if (oldModal) {
        oldModal.remove();
    }

    const amount = formatMoney(transaction.amount);
    const date = formatDisplayDate(transaction.date);

    const title = isTransfer
        ? transactionsT("Delete transfer?")
        : transactionsT("Delete transaction?");

    const message = isTransfer
        ? transactionsT("Do you really want to delete this transfer?")
        : transactionsT("Do you really want to delete this transaction?");

    const typeLabel = isTransfer
        ? transactionsT("Transfer")
        : getTransactionTypeLabel(transaction.type);

    const modal = document.createElement("div");
    modal.className = "transaction-confirm-modal";

    modal.innerHTML = `
        <div class="transaction-confirm-dialog">
            <button type="button" class="transaction-confirm-close" aria-label="${transactionsT("Close")}">×</button>

            <div class="transaction-confirm-icon">🗑</div>

            <h3>${escapeHTML(title)}</h3>

            <p>${escapeHTML(message)}</p>

            <div class="transaction-confirm-summary">
                <span>${transactionsT("Operation")}</span>
                <small>${escapeHTML(typeLabel)} · ${escapeHTML(date)}</small>
                <strong class="${transaction.type === "EXPENSE" ? "is-expense" : ""}">
                    ${escapeHTML(amount)}
                </strong>
            </div>

            <p>${transactionsT("This action cannot be undone.")}</p>

            <div class="transaction-confirm-actions">
                <button type="button" class="transaction-confirm-cancel">
                    ${transactionsT("Cancel")}
                </button>

                <button type="button" class="transaction-confirm-delete">
                    ${isTransfer ? transactionsT("Delete transfer") : transactionsT("Delete transaction")}
                </button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    const closeModal = () => {
        modal.remove();
    };

    modal.querySelector(".transaction-confirm-close")?.addEventListener("click", closeModal);
    modal.querySelector(".transaction-confirm-cancel")?.addEventListener("click", closeModal);

    modal.addEventListener("click", function (event) {
        if (event.target === modal) {
            closeModal();
        }
    });

    modal.querySelector(".transaction-confirm-delete")?.addEventListener("click", async function () {
        const deleteButton = this;

        deleteButton.disabled = true;
        deleteButton.textContent = transactionsT("Deleting...");

        await deleteTransaction(transaction);

        closeModal();
    });
}

async function deleteTransaction(transaction) {
    const email = requireLogin();

    if (!email) return;

    const isTransfer = isTransferOperation(transaction);
    const url = isTransfer
        ? `/transfers/${transaction.id}`
        : `/transactions/${transaction.id}`;

    try {
        const response = await fetch(url, {
            method: "DELETE"
        });

        if (!response.ok) {
            alert(isTransfer ? transactionsT("Failed to delete transfer") : transactionsT("Failed to delete transaction"));
            return;
        }

        await loadTransactionsPageData();

    } catch (error) {
        console.error("Operation delete failed:", error);
        alert(transactionsT("Server connection error while deleting operation"));
    }
}


// ==================================================
// BLOCK 14 — EXPORT
// ==================================================

function exportTransactionsCsv() {
    const email = requireLogin();

    if (!email) return;

    window.location.href = `/transactions/export/csv?email=${encodeURIComponent(email)}`;
}

function getCurrentAppLanguage() {
    const rawLanguage = typeof getCurrentLanguage === "function"
        ? getCurrentLanguage()
        : (
            localStorage.getItem("sftLanguage")
            || localStorage.getItem("appLanguage")
            || localStorage.getItem("language")
            || localStorage.getItem("selectedLanguage")
            || "ru"
        );

    const normalizedLanguage = String(rawLanguage || "ru").trim();

    const languageAliases = {
        ru: "ru",
        en: "en",
        de: "de",
        uk: "uk",
        ua: "uk",

        "Russian (RU)": "ru",
        "English (EN)": "en",
        "Deutsch (DE)": "de",
        "Ukrainian (UK)": "uk"
    };

    return languageAliases[normalizedLanguage] || normalizedLanguage || "en";
}

function exportTransactionsPdf() {
    const email = requireLogin();

    if (!email) return;

    const language = getCurrentAppLanguage();

    const dateFrom = document.getElementById("dateFromFilter")?.value || "";
    const dateTo = document.getElementById("dateToFilter")?.value || "";

    const params = new URLSearchParams();

    params.set("email", email);
    params.set("lang", language);

    if (dateFrom) {
        params.set("dateFrom", dateFrom);
    }

    if (dateTo) {
        params.set("dateTo", dateTo);
    }

    window.location.href = `/transactions/export/pdf?${params.toString()}`;
}


// ==================================================
// BLOCK 15 — COMPATIBILITY FUNCTIONS
// Kept so older files do not break.
// ==================================================

async function loadTransactions() {
    await loadTransactionsPageData();
}

function quickTransaction(accountType, transactionType) {
    localStorage.setItem("sftQuickAccountType", accountType);
    localStorage.setItem("sftQuickTransactionType", transactionType);

    showTransactionFormPanel();
    resetTransactionFormState();
}

async function loadDashboardRecentTransactions() {
    return [];
}

async function loadWalletsRecentOperations() {
    return [];
}
