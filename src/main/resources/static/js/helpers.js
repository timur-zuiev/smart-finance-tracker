// ==================================================
// HELPERS.JS
// Shared utility functions for Smart Finance Tracker.
//
// Responsibilities:
// 1. Provide date, money and text formatting helpers
// 2. Normalize transaction, category and wallet values
// 3. Provide shared labels and icons for UI rendering
// 4. Provide small UI helpers used across multiple pages
// 5. Provide safe Chart.js helper functions
//
// Important:
// - This file should not contain page-specific business logic.
// - Page modules should keep their own render and event logic.
// - English is the main UI language; translations are handled by i18n.js.
// ==================================================


// ==================================================
// BLOCK 1 — TRANSLATION SAFETY
// ==================================================

function translateText(key) {
    if (typeof t === "function") {
        return t(key);
    }

    return key;
}

function getSafeCurrentLanguage() {
    if (typeof getCurrentLanguage === "function") {
        return getCurrentLanguage();
    }

    return "en";
}

function getLocaleByLanguage(language = getSafeCurrentLanguage()) {
    switch (language) {
        case "ru": return "ru-RU";
        case "uk": return "uk-UA";
        case "de": return "de-DE";
        case "en":
        default:
            return "en-US";
    }
}


// ==================================================
// BLOCK 2 — DATE HELPERS
// ==================================================

function formatDateInputValue(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function getTodayDate() {
    return formatDateInputValue(new Date());
}

function getDateMinusDays(dateValue, days) {
    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
        return getTodayDate();
    }

    date.setDate(date.getDate() - Number(days || 0));

    return formatDateInputValue(date);
}

function buildDateRange(startDate, endDate) {
    const dates = [];
    const currentDate = new Date(startDate);
    const finalDate = new Date(endDate);

    if (Number.isNaN(currentDate.getTime()) || Number.isNaN(finalDate.getTime())) {
        return dates;
    }

    while (currentDate <= finalDate) {
        dates.push(formatDateInputValue(currentDate));
        currentDate.setDate(currentDate.getDate() + 1);
    }

    return dates;
}

function isDateBefore(dateValue, compareDate) {
    return String(dateValue || "") < String(compareDate || "");
}

function isDateInRange(dateValue, startDate, endDate) {
    const value = String(dateValue || "");

    return value >= String(startDate || "") && value <= String(endDate || "");
}

function setTransactionDateToToday() {
    const dateInput = document.getElementById("date");

    if (dateInput) {
        dateInput.value = getTodayDate();
    }
}

function setTransferDateToToday() {
    const transferDateInput = document.getElementById("transferDate");

    if (transferDateInput) {
        transferDateInput.value = getTodayDate();
    }
}


// ==================================================
// BLOCK 3 — FORMAT HELPERS
// ==================================================

function formatMoney(value) {
    const number = Number(value);

    if (Number.isNaN(number)) {
        return "0,00 €";
    }

    return `${number.toLocaleString("de-DE", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })} €`;
}

function getSummaryMoneySizeClass(value) {
    const text = formatMoney(value);

    if (text.length >= 20) return "summary-money-xs";
    if (text.length >= 17) return "summary-money-sm";
    if (text.length >= 14) return "summary-money-md";

    return "";
}

function formatCompactMoney(value) {
    const number = Number(value);

    if (Number.isNaN(number)) {
        return "0 €";
    }

    const absoluteValue = Math.abs(number);

    if (absoluteValue >= 1000000000) {
        return `${(number / 1000000000).toLocaleString("de-DE", {
            maximumFractionDigits: 1
        })}B €`;
    }

    if (absoluteValue >= 1000000) {
        return `${(number / 1000000).toLocaleString("de-DE", {
            maximumFractionDigits: 1
        })}M €`;
    }

    if (absoluteValue >= 1000) {
        return `${(number / 1000).toLocaleString("de-DE", {
            maximumFractionDigits: 0
        })}k €`;
    }

    return `${number.toLocaleString("de-DE", {
        maximumFractionDigits: 0
    })} €`;
}

function safeText(value, fallback = "-") {
    if (value === null || value === undefined || value === "") {
        return fallback;
    }

    return value;
}

function escapeHTML(value) {
    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

function formatDisplayDate(dateValue) {
    if (!dateValue) return "-";

    const [year, month, day] = String(dateValue).split("-").map(Number);

    if (!year || !month || !day) return dateValue;

    return new Date(year, month - 1, day)
        .toLocaleDateString(getLocaleByLanguage(), {
            day: "numeric",
            month: "short",
            year: "numeric"
        })
        .replace(" г.", "");
}

function formatDashboardShortDate(dateValue) {
    if (!dateValue) return "-";

    const [year, month, day] = String(dateValue).split("-").map(Number);

    if (!year || !month || !day) return dateValue;

    return new Date(year, month - 1, day)
        .toLocaleDateString(getLocaleByLanguage(), {
            day: "numeric",
            month: "short"
        })
        .replace(".", "")
        .replace(" г.", "");
}


// ==================================================
// BLOCK 4 — VALIDATION HELPERS
// ==================================================

function isValidMoneyAmount(value) {
    const number = Number(String(value).replace(",", "."));

    if (Number.isNaN(number)) return false;
    if (number <= 0) return false;
    if (number > 100000000) return false;

    return true;
}


// ==================================================
// BLOCK 5 — NORMALIZATION HELPERS
// ==================================================

function normalizeCategory(category) {
    return String(category || "OTHER").trim().toUpperCase();
}

function normalizeAccountType(accountType) {
    return String(accountType || "OTHER").trim();
}

function getCustomWalletValue(walletId) {
    return `CUSTOM_WALLET_${walletId}`;
}

function getSafeCustomWalletsCache() {
    if (typeof customWalletsCache !== "undefined" && Array.isArray(customWalletsCache)) {
        return customWalletsCache;
    }

    return [];
}


// ==================================================
// BLOCK 6 — CATEGORY HELPERS
// ==================================================

function getCategoryIcon(category) {
    switch (normalizeCategory(category)) {
        case "FOOD": return "🍔";
        case "TRANSPORT": return "🚗";
        case "RENT": return "🏠";
        case "SHOPPING": return "🛍️";
        case "HEALTH": return "💊";
        case "ENTERTAINMENT": return "🎮";
        case "EDUCATION": return "📚";
        case "SUBSCRIPTION": return "📺";
        case "SALARY": return "💼";
        case "GIFT": return "🎁";
        case "FREELANCE": return "💻";
        case "OTHER":
        default:
            return "📌";
    }
}

function getDashboardOperationIcon(type, category) {
    const normalizedType = String(type || "").toUpperCase();
    const normalizedCategory = normalizeCategory(category);

    if (normalizedType === "INCOME") {
        if (normalizedCategory === "SALARY") return "↓";
        if (normalizedCategory === "FREELANCE") return "↓";
        if (normalizedCategory === "GIFT") return "🎁";
    }

    switch (normalizedCategory) {
        case "FOOD": return "🛒";
        case "TRANSPORT": return "🚗";
        case "RENT": return "🏠";
        case "SHOPPING": return "🛍️";
        case "HEALTH": return "💊";
        case "ENTERTAINMENT": return "🎮";
        case "EDUCATION": return "📚";
        case "SUBSCRIPTION": return "📺";
        case "SALARY": return "↓";
        case "GIFT": return "🎁";
        case "FREELANCE": return "💻";
        case "OTHER":
        default:
            return "⭐";
    }
}

function getCategoryLabel(category) {
    switch (normalizeCategory(category)) {
        case "FOOD": return translateText("Groceries");
        case "TRANSPORT": return translateText("Transport");
        case "RENT": return translateText("Housing");
        case "SHOPPING": return translateText("Shopping");
        case "HEALTH": return translateText("Health");
        case "ENTERTAINMENT": return translateText("Entertainment");
        case "EDUCATION": return translateText("Education");
        case "SUBSCRIPTION": return translateText("Subscriptions");
        case "SALARY": return translateText("Salary");
        case "GIFT": return translateText("Gifts");
        case "FREELANCE": return translateText("Freelance");
        case "OTHER":
        default:
            return translateText("Other");
    }
}


// ==================================================
// BLOCK 7 — ACCOUNT / WALLET HELPERS
// ==================================================

function getAccountIcon(accountType) {
    const normalizedAccountType = normalizeAccountType(accountType);

    if (normalizedAccountType.startsWith("CUSTOM_WALLET_")) {
        const walletId = Number(normalizedAccountType.replace("CUSTOM_WALLET_", ""));
        const wallet = getSafeCustomWalletsCache().find(item => Number(item.id) === walletId);

        return wallet?.icon || "💼";
    }

    switch (normalizedAccountType) {
        case "MAIN_CARD": return "💳";
        case "CASH_WALLET": return "👛";
        case "SAVINGS": return "🏦";
        case "PIGGY_BANK": return "🐷";
        case "BANK_ACCOUNT": return "🏛️";
        case "OTHER":
        default:
            return "📦";
    }
}

function getAccountLabel(accountType) {
    const normalizedAccountType = normalizeAccountType(accountType);

    if (normalizedAccountType.startsWith("CUSTOM_WALLET_")) {
        const walletId = Number(normalizedAccountType.replace("CUSTOM_WALLET_", ""));
        const wallet = getSafeCustomWalletsCache().find(item => Number(item.id) === walletId);

        return wallet?.name || translateText("Custom wallet");
    }

    switch (normalizedAccountType) {
        case "MAIN_CARD": return translateText("Main card");
        case "CASH_WALLET": return translateText("Cash");
        case "SAVINGS": return translateText("Savings");
        case "PIGGY_BANK": return translateText("Piggy bank");
        case "BANK_ACCOUNT": return translateText("Bank account");
        case "OTHER":
        default:
            return translateText("Other");
    }
}

function getTransactionTypeLabel(type) {
    const normalizedType = String(type || "").toUpperCase();

    if (normalizedType === "INCOME") return translateText("Income");
    if (normalizedType === "EXPENSE") return translateText("Expense");
    if (normalizedType === "TRANSFER") return translateText("Transfer");

    return translateText("Operation");
}


// ==================================================
// BLOCK 8 — ACCOUNT PAGE HELPERS
// ==================================================

function clearAccountMessage() {
    const accountMessageCard = document.getElementById("accountMessageCard");
    const accountMessageText = document.getElementById("accountMessageText");

    if (!accountMessageCard || !accountMessageText) return;

    accountMessageCard.classList.remove(
        "account-message-success",
        "account-message-error",
        "account-message-info"
    );

    accountMessageText.textContent = translateText("No messages yet.");
}

function showAccountMessage(type, message) {
    const accountMessageCard = document.getElementById("accountMessageCard");
    const accountMessageText = document.getElementById("accountMessageText");

    if (!accountMessageCard || !accountMessageText) return;

    accountMessageCard.classList.remove(
        "account-message-success",
        "account-message-error",
        "account-message-info"
    );

    if (type === "success") {
        accountMessageCard.classList.add("account-message-success");
    } else if (type === "error") {
        accountMessageCard.classList.add("account-message-error");
    } else {
        accountMessageCard.classList.add("account-message-info");
    }

    accountMessageText.textContent = message;
}

function updateAccountPageVisibility() {
    const loggedInUser = typeof getLoggedInUser === "function"
        ? getLoggedInUser()
        : null;

    const registerCard = document.getElementById("registerCard");
    const loginCard = document.getElementById("loginCard");
    const profileAuthPanel = document.querySelector(".profile-auth-panel");

    if (registerCard) {
        registerCard.style.display = loggedInUser ? "none" : "";
    }

    if (loginCard) {
        loginCard.style.display = loggedInUser ? "none" : "";
    }

    if (profileAuthPanel) {
        profileAuthPanel.classList.toggle("is-hidden", Boolean(loggedInUser));
    }
}


// ==================================================
// BLOCK 9 — NAVBAR / AUTH UI HELPERS
// ==================================================

function openNavbarNewOperation() {
    const email = typeof getLoggedInUser === "function"
        ? getLoggedInUser()
        : null;

    if (!email) {
        if (typeof openPage === "function") {
            openPage("profilePage");
        } else {
            window.location.href = "profile.html";
        }

        const loginForm = document.getElementById("loginForm");
        const loginEmailInput = document.getElementById("loginEmail");

        loginForm?.scrollIntoView({ behavior: "smooth", block: "center" });
        loginEmailInput?.focus();

        return;
    }

    const isTransactionsPage = document.body?.dataset?.page === "transactionsPage"
        || document.body?.dataset?.page === "transactions";

    if (!isTransactionsPage) {
        localStorage.setItem("sftOpenNewTransactionForm", "true");
        window.location.href = "transactions.html";
        return;
    }

    if (typeof resetTransactionFormState === "function") {
        resetTransactionFormState();
    }

    if (typeof showTransactionFormPanel === "function") {
        showTransactionFormPanel();
    }

    const transactionForm = document.getElementById("transactionForm");
    const amountInput = document.getElementById("amount");

    transactionForm?.scrollIntoView({ behavior: "smooth", block: "center" });
    amountInput?.focus();
}

function updateAuthStatus() {
    const loggedInUser = typeof getLoggedInUser === "function"
        ? getLoggedInUser()
        : null;

    const storedName = localStorage.getItem("sftProfileName");
    const storedRole = localStorage.getItem("sftProfileRole");
    const storedLanguage = typeof getLanguageLabel === "function"
        ? getLanguageLabel()
        : "English (EN)";

    const profileEmail = loggedInUser || translateText("Not signed in");
    const profileName = loggedInUser
        ? (storedName || loggedInUser.split("@")[0])
        : translateText("Guest");

    const authStatus = document.getElementById("authStatus");
    const navbarUserText = document.getElementById("navbarUserText");
    const navbarAvatar = document.getElementById("navbarAvatar");
    const navbarAuthBtn = document.getElementById("navbarAuthBtn");
    const processRecurringBtn = document.getElementById("processRecurringBtn");
    const logoutBtn = document.getElementById("logoutBtn");
    const profileAccountEmail = document.getElementById("profileAccountEmail");
    const profileUserEmail = document.getElementById("profileUserEmail");
    const profileUserName = document.getElementById("profileUserName");
    const profileUserRole = document.getElementById("profileUserRole");

    if (authStatus) {
        authStatus.textContent = loggedInUser
            ? `${translateText("Signed in as:")} ${loggedInUser}`
            : translateText("You are not signed in");
    }

    if (navbarUserText) {
        navbarUserText.textContent = loggedInUser ? profileName : translateText("Guest");
    }

    if (navbarAvatar) {
        navbarAvatar.textContent = loggedInUser
            ? profileName.trim().charAt(0).toUpperCase()
            : "?";
    }

    if (navbarAuthBtn) {
        navbarAuthBtn.innerHTML = `
            <span class="navbar-main-action-icon">+</span>
            <span>${translateText("New operation")}</span>
        `;
    }

    if (processRecurringBtn) {
        processRecurringBtn.disabled = !loggedInUser;
    }

    if (logoutBtn) {
        logoutBtn.textContent = loggedInUser
            ? translateText("↪ Log out")
            : translateText("↪ Log in");
    }

    const profileStatusLabel = document.querySelector(".profile-status-main p");

    if (profileStatusLabel) {
        profileStatusLabel.textContent = loggedInUser
            ? translateText("Signed in as:")
            : translateText("Status:");
    }

    const profileActiveBadge = document.querySelector(".profile-active-badge");

    if (profileActiveBadge) {
        profileActiveBadge.textContent = loggedInUser
            ? translateText("✓ Account active")
            : translateText("Not signed in");

        profileActiveBadge.classList.toggle("is-inactive", !loggedInUser);
    }

    const profileAvatar = document.querySelector(".profile-avatar-large");

    if (profileAvatar) {
        profileAvatar.textContent = loggedInUser
            ? profileName.trim().charAt(0).toUpperCase()
            : "?";
    }

    if (profileAccountEmail) profileAccountEmail.textContent = profileEmail;
    if (profileUserEmail) profileUserEmail.textContent = profileEmail;
    if (profileUserName) profileUserName.textContent = profileName;

    if (profileUserRole) {
        profileUserRole.textContent = storedRole || (loggedInUser
            ? translateText("User")
            : translateText("Guest"));
    }

    document.querySelectorAll(".profile-info-row small").forEach(label => {
        const i18nKey = typeof getI18nKeyFromElement === "function"
            ? getI18nKeyFromElement(label)
            : label.textContent;

        if (i18nKey === "Language" || i18nKey === "Язык") {
            const value = label.parentElement?.querySelector("strong");

            if (value) {
                value.textContent = storedLanguage;
            }
        }
    });

    const languageButton = document.querySelector(".profile-language-button");

    if (languageButton) {
        languageButton.textContent = `${storedLanguage}⌄`;
    }

    updateAccountPageVisibility();
}


// ==================================================
// BLOCK 10 — FORM STATE HELPERS
// ==================================================

function resetTransactionFormState() {
    if (typeof editingTransactionId !== "undefined") {
        editingTransactionId = null;
    }

    const form = document.getElementById("transactionForm");

    if (!form) return;

    form.reset();
    setTransactionDateToToday();

    const submitButton = form.querySelector("button[type='submit']");

    if (submitButton) {
        submitButton.textContent = translateText("Add transaction");
    }
}

function showTransactionFormPanel() {
    document.getElementById("transactionFormPanel")?.classList.remove("is-hidden");
}

function hideTransactionFormPanel() {
    document.getElementById("transactionFormPanel")?.classList.add("is-hidden");
}

function resetGoalFormState() {
    if (typeof editingGoalId !== "undefined") {
        editingGoalId = null;
    }

    const goalForm = document.getElementById("goalForm");

    if (!goalForm) return;

    goalForm.reset();

    const submitButton = goalForm.querySelector("button[type='submit']");

    if (submitButton) {
        submitButton.textContent = translateText("Add goal");
    }
}

function resetRecurringFormState() {
    if (typeof editingRecurringPaymentId !== "undefined") {
        editingRecurringPaymentId = null;
    }

    const recurringPaymentForm = document.getElementById("recurringPaymentForm");

    if (!recurringPaymentForm) return;

    recurringPaymentForm.reset();

    const submitButton = recurringPaymentForm.querySelector("button[type='submit']");

    if (submitButton) {
        submitButton.textContent = translateText("Add recurring payment");
    }
}

function resetBudgetFormState() {
    if (typeof editingBudgetLimitId !== "undefined") {
        editingBudgetLimitId = null;
    }

    const budgetLimitForm = document.getElementById("budgetLimitForm");

    if (!budgetLimitForm) return;

    budgetLimitForm.reset();

    const submitButton = budgetLimitForm.querySelector("button[type='submit']");

    if (submitButton) {
        submitButton.textContent = translateText("Add budget limit");
    }
}

function setTransactionFiltersOpen(isOpen) {
    const filtersCard = document.querySelector(".transactions-filters-card");
    const toggleTransactionFiltersBtn = document.getElementById("toggleTransactionFiltersBtn");

    if (!filtersCard || !toggleTransactionFiltersBtn) return;

    filtersCard.classList.toggle("is-collapsed", !isOpen);

    toggleTransactionFiltersBtn.textContent = isOpen
        ? translateText("Hide filters")
        : translateText("Show filters");

    toggleTransactionFiltersBtn.setAttribute("aria-expanded", String(isOpen));
}


// ==================================================
// BLOCK 11 — GOAL UI HELPERS
// ==================================================

function requestGoalContribution(goalName) {
    return new Promise(resolve => {
        const modal = document.createElement("div");

        modal.className = "goal-contribution-modal";

        modal.innerHTML = `
            <div class="goal-contribution-dialog" role="dialog" aria-modal="true">
                <button type="button" class="goal-contribution-close" aria-label="${translateText("Close")}">×</button>

                <h3>${translateText("Add money to goal")}</h3>
                <p>${escapeHTML(goalName)}</p>

                <input type="number" min="0.01" max="100000000" step="0.01" placeholder="${translateText("Contribution amount")}">

                <div class="goal-contribution-actions">
                    <button type="button" class="goal-contribution-cancel">${translateText("Cancel")}</button>
                    <button type="button" class="goal-contribution-submit">${translateText("Add")}</button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        const input = modal.querySelector("input");
        const closeButtons = modal.querySelectorAll(".goal-contribution-close, .goal-contribution-cancel");
        const submitButton = modal.querySelector(".goal-contribution-submit");

        function close(value = null) {
            modal.remove();
            resolve(value);
        }

        function submit() {
            const normalizedAmount = input.value.replace(",", ".").trim();

            if (!isValidMoneyAmount(normalizedAmount)) {
                input.classList.add("is-invalid");
                input.focus();
                return;
            }

            close(Number(normalizedAmount));
        }

        closeButtons.forEach(button => {
            button.addEventListener("click", () => close());
        });

        submitButton.addEventListener("click", submit);

        input.addEventListener("keydown", event => {
            if (event.key === "Enter") {
                event.preventDefault();
                submit();
            }

            if (event.key === "Escape") {
                close();
            }
        });

        input.addEventListener("input", () => {
            input.classList.remove("is-invalid");
        });

        modal.addEventListener("click", event => {
            if (event.target === modal) {
                close();
            }
        });

        requestAnimationFrame(() => input.focus());
    });
}

function calculateGoalForecast(targetAmount, currentAmount, monthlySaving) {
    const target = Number(targetAmount);
    const current = Number(currentAmount);
    const saving = Number(monthlySaving);

    if (target <= current) {
        return translateText("Goal already reached");
    }

    if (saving <= 0 || Number.isNaN(saving)) {
        return "";
    }

    const remaining = target - current;
    const months = Math.ceil(remaining / saving);

    if (months === 1) {
        return translateText("You will reach this goal in 1 month");
    }

    return `${translateText("You will reach this goal in")} ${months} ${translateText("months")}`;
}


// ==================================================
// BLOCK 12 — CHART HELPERS
// ==================================================

function destroyChartIfExists(chartInstance) {
    if (chartInstance) {
        chartInstance.destroy();
    }
}

function isChartJsReady() {
    return typeof Chart !== "undefined";
}

function getChartTheme() {
    return {
        blue: "#2f6df6",
        blueSoft: "rgba(47, 109, 246, .16)",
        green: "#16b981",
        greenSoft: "rgba(22, 185, 129, .18)",
        red: "#f45b72",
        redSoft: "rgba(244, 91, 114, .18)",
        purple: "#7c5cff",
        orange: "#f5ad3d",
        slate: "#64748b",
        grid: "rgba(115, 135, 166, .14)",
        text: "#62708d",
        ink: "#061439",
        tooltip: "#071632"
    };
}

function setChartEmptyState(canvas, message) {
    const card = canvas?.closest(".chart-card");

    if (!card) return;

    card.classList.toggle("is-empty-chart", Boolean(message));
    card.dataset.emptyMessage = message || "";
}

function makeVerticalGradient(canvas, topColor, bottomColor) {
    const area = canvas?.chartArea;
    const context = canvas?.ctx;

    if (!area || !context) {
        return topColor;
    }

    const gradient = context.createLinearGradient(0, area.top, 0, area.bottom);

    gradient.addColorStop(0, topColor);
    gradient.addColorStop(1, bottomColor);

    return gradient;
}

function formatChartDateLabel(value) {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return value;
    }

    return date.toLocaleDateString(getLocaleByLanguage(), {
        day: "2-digit",
        month: "short"
    });
}

function getChartTooltipOptions(callbacks = {}) {
    const theme = getChartTheme();

    return {
        enabled: true,
        intersect: false,
        backgroundColor: theme.tooltip,
        titleColor: "#ffffff",
        bodyColor: "#dbeafe",
        borderColor: "rgba(255, 255, 255, .08)",
        borderWidth: 1,
        displayColors: true,
        boxWidth: 8,
        boxHeight: 8,
        boxPadding: 5,
        padding: 12,
        cornerRadius: 10,
        titleFont: {
            size: 12,
            weight: "800"
        },
        bodyFont: {
            size: 12,
            weight: "700"
        },
        callbacks
    };
}

function getChartLegendOptions(position = "top") {
    const theme = getChartTheme();

    return {
        position,
        align: position === "top" ? "start" : "center",
        labels: {
            usePointStyle: true,
            pointStyle: "circle",
            boxWidth: 8,
            boxHeight: 8,
            color: theme.text,
            font: {
                size: 12,
                weight: "800"
            },
            padding: position === "top" ? 18 : 14
        }
    };
}

function getMoneyChartScales() {
    const theme = getChartTheme();

    return {
        x: {
            grid: {
                display: false
            },
            border: {
                display: false
            },
            ticks: {
                autoSkip: true,
                color: theme.text,
                font: {
                    size: 10,
                    weight: "700"
                },
                maxRotation: 0,
                padding: 8
            }
        },

        y: {
            beginAtZero: true,
            grid: {
                color: theme.grid,
                drawBorder: false,
                drawTicks: false
            },
            border: {
                display: false
            },
            ticks: {
                color: theme.text,
                font: {
                    size: 10,
                    weight: "700"
                },
                maxTicksLimit: 5,
                padding: 8,
                callback(value) {
                    return formatCompactMoney(value);
                }
            }
        }
    };
}


// ==================================================
// BLOCK 13 — SAFE DATA REFRESH HELPERS
// ==================================================

async function callIfFunction(functionName) {
    if (typeof window[functionName] === "function") {
        await window[functionName]();
    }
}

async function refreshDashboardData() {
    await callIfFunction("loadCustomWallets");
    await callIfFunction("loadAccountBalances");
    await callIfFunction("loadSummary");
    await callIfFunction("loadDashboardRecentTransactions");
    await callIfFunction("loadCategoryAnalytics");
    await callIfFunction("loadCategoryChart");
    await callIfFunction("loadTopExpenses");
    await callIfFunction("loadMonthlySummary");
    await callIfFunction("loadMonthlyIncomeExpense");
    await callIfFunction("loadMonthlyIncomeExpenseChart");
    await callIfFunction("loadDailyBalance");
    await callIfFunction("loadDailyBalanceChart");
    await callIfFunction("loadSmartWarnings");
}

async function refreshTransactionRelatedData() {
    await callIfFunction("loadCustomWallets");
    await callIfFunction("loadAccountBalances");
    await callIfFunction("loadTransactions");
    await callIfFunction("loadBudgetLimits");
    await callIfFunction("loadTransfers");
    await callIfFunction("loadWalletsRecentOperations");
    await refreshDashboardData();

    if (typeof renderWalletsPageVisualData === "function") {
        renderWalletsPageVisualData();
    }
}

async function refreshAllUserData() {
    await refreshTransactionRelatedData();
    await callIfFunction("loadGoals");
    await callIfFunction("loadRecurringPayments");
}
