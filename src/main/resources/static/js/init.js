// =======================================================================================
// INIT.JS
// Main purpose of this file:
// 1. Start the basic application setup
// 2. Prepare the UI
// 3. Load the current user's data
// 4. Do NOT switch pages automatically
//
// IMPORTANT:
// Navigation now works through separate HTML files:
// dashboard.html, transactions.html, wallets.html, etc.
// Therefore this file must NOT call openPage(savedPage).
// =======================================================================================

// =======================================================================================
// BLOCK 1 — SAFE HELPER FUNCTIONS
// Helper functions that prevent JavaScript errors
// when a specific page does not contain a specific block.
// =======================================================================================

// Safely checks whether a function exists.
function isFunctionExists(functionName) {
    return typeof window[functionName] === "function";
}

// Safely runs a function without await.
function runIfFunctionExists(functionName, ...args) {
    if (typeof window[functionName] === "function") {
        return window[functionName](...args);
    }
}

// Safely runs an async function.
async function runAsyncIfFunctionExists(functionName, ...args) {
    if (typeof window[functionName] === "function") {
        return await window[functionName](...args);
    }
}


// =======================================================================================
// BLOCK 2 — CLEAR USER DATA FROM SCREEN
// Clears user-related UI data when the user is not logged in.
// Examples: transaction lists, goals, wallets and charts.
// =======================================================================================

function clearUserDataFromScreen() {
    // ---------- Transactions / Planning lists ----------
    if (typeof transactionList !== "undefined" && transactionList) {
        transactionList.innerHTML = "";
    }

    if (typeof goalList !== "undefined" && goalList) {
        goalList.innerHTML = "";
    }

    if (typeof recurringPaymentList !== "undefined" && recurringPaymentList) {
        recurringPaymentList.innerHTML = "";
    }

    if (typeof budgetLimitList !== "undefined" && budgetLimitList) {
        budgetLimitList.innerHTML = "";
    }

    if (typeof transferList !== "undefined" && transferList) {
        transferList.innerHTML = "";
    }

    if (typeof summaryDiv !== "undefined" && summaryDiv) {
        summaryDiv.innerHTML = "";
    }

    // ---------- Dashboard wallet balances ----------
    if (typeof mainCardBalanceDashboard !== "undefined" && mainCardBalanceDashboard) {
        mainCardBalanceDashboard.textContent = "0 €";
    }

    if (typeof cashWalletBalanceDashboard !== "undefined" && cashWalletBalanceDashboard) {
        cashWalletBalanceDashboard.textContent = "0 €";
    }

    if (typeof savingsBalanceDashboard !== "undefined" && savingsBalanceDashboard) {
        savingsBalanceDashboard.textContent = "0 €";
    }

    if (typeof piggyBankBalanceDashboard !== "undefined" && piggyBankBalanceDashboard) {
        piggyBankBalanceDashboard.textContent = "0 €";
    }

    // ---------- Transactions wallet balances ----------
    if (typeof transactionsMainCardBalance !== "undefined" && transactionsMainCardBalance) {
        transactionsMainCardBalance.textContent = "0,00 €";
    }

    if (typeof transactionsCashWalletBalance !== "undefined" && transactionsCashWalletBalance) {
        transactionsCashWalletBalance.textContent = "0,00 €";
    }

    if (typeof transactionsSavingsBalance !== "undefined" && transactionsSavingsBalance) {
        transactionsSavingsBalance.textContent = "0,00 €";
    }

    if (typeof transactionsPiggyBankBalance !== "undefined" && transactionsPiggyBankBalance) {
        transactionsPiggyBankBalance.textContent = "0,00 €";
    }

    // ---------- Dashboard recent transactions ----------
    if (typeof dashboardRecentTransactions !== "undefined" && dashboardRecentTransactions) {
        if (typeof t === "function") {
            dashboardRecentTransactions.innerHTML = `<li>${t("No recent transactions yet")}</li>`;
        } else {
            dashboardRecentTransactions.innerHTML = `<li>No recent transactions yet</li>`;
        }
    }

    // ---------- Analytics blocks ----------
    if (typeof categoryAnalyticsList !== "undefined" && categoryAnalyticsList) {
        categoryAnalyticsList.innerHTML = `<p>No analytics yet</p>`;
    }

    if (typeof topExpensesList !== "undefined" && topExpensesList) {
        topExpensesList.innerHTML = `<p>No expenses yet</p>`;
    }

    if (typeof monthlySummaryBox !== "undefined" && monthlySummaryBox) {
        monthlySummaryBox.innerHTML = `<p>No monthly data yet</p>`;
    }

    if (typeof monthlyIncomeExpenseList !== "undefined" && monthlyIncomeExpenseList) {
        monthlyIncomeExpenseList.innerHTML = `<p>No income and expense data yet</p>`;
    }

    if (typeof moneyLeftBox !== "undefined" && moneyLeftBox) {
        moneyLeftBox.innerHTML = `<p>No data yet</p>`;
    }

    if (typeof dailyBalanceList !== "undefined" && dailyBalanceList) {
        dailyBalanceList.innerHTML = `<p>No daily balance data yet</p>`;
    }

    if (typeof smartWarningsList !== "undefined" && smartWarningsList) {
        smartWarningsList.innerHTML = `<p>No warnings yet</p>`;
    }

    // ---------- Reset password blocks ----------
    if (typeof resetTokenResult !== "undefined" && resetTokenResult) {
        resetTokenResult.textContent = "";
    }

    if (typeof resetPasswordResult !== "undefined" && resetPasswordResult) {
        resetPasswordResult.textContent = "";
    }

    // ---------- Destroy charts ----------
    if (typeof destroyChartIfExists === "function") {
        if (typeof monthlyIncomeExpenseChart !== "undefined") {
            destroyChartIfExists(monthlyIncomeExpenseChart);
            monthlyIncomeExpenseChart = null;
        }

        if (typeof categoryChart !== "undefined") {
            destroyChartIfExists(categoryChart);
            categoryChart = null;
        }

        if (typeof dailyBalanceChart !== "undefined") {
            destroyChartIfExists(dailyBalanceChart);
            dailyBalanceChart = null;
        }

        if (typeof walletsDistributionChart !== "undefined") {
            destroyChartIfExists(walletsDistributionChart);
            walletsDistributionChart = null;
        }
    }

    // ---------- Family blocks ----------
    if (typeof myChildrenList !== "undefined" && myChildrenList) {
        myChildrenList.innerHTML = "<li>No connected children yet</li>";
    }

    if (typeof pendingInvitesList !== "undefined" && pendingInvitesList) {
        pendingInvitesList.innerHTML = "<li>No pending invitations yet</li>";
    }

    if (typeof childDashboardBox !== "undefined" && childDashboardBox) {
        childDashboardBox.innerHTML = "<p>Select a child to view financial data</p>";
    }

    // ---------- Reset cached variables ----------
    if (typeof staticWalletBalance !== "undefined") {
        staticWalletBalance = 0;
    }

    if (typeof currentAccountBalances !== "undefined") {
        currentAccountBalances = {};
    }

    if (typeof planningGoalsCache !== "undefined") {
        planningGoalsCache = [];
    }

    if (typeof planningBudgetsCache !== "undefined") {
        planningBudgetsCache = [];
    }

    if (typeof planningRecurringCache !== "undefined") {
        planningRecurringCache = [];
    }

    if (typeof customWalletsCache !== "undefined") {
        customWalletsCache = [];
    }

    // ---------- Remove wallet cards/options ----------
    if (typeof removeWalletCards === "function") {
        removeWalletCards();
    }

    if (typeof syncCustomWalletOptions === "function") {
        syncCustomWalletOptions([]);
    }

    // ---------- Wallets page summary ----------
    if (typeof walletsTotalBalance !== "undefined" && walletsTotalBalance) {
        walletsTotalBalance.textContent = "0,00 €";
    }

    if (typeof walletsAvailableBalance !== "undefined" && walletsAvailableBalance) {
        walletsAvailableBalance.textContent = "0,00 €";
    }

    if (typeof walletsDonutTotal !== "undefined" && walletsDonutTotal) {
        walletsDonutTotal.textContent = "0 €";
    }

    if (typeof walletsDonutLegend !== "undefined" && walletsDonutLegend) {
        walletsDonutLegend.innerHTML = `
            <div>
                <i style="background:#e7eef8"></i>
                <span>No data</span>
                <strong>0%</strong>
            </div>
        `;
    }

    if (typeof walletsRecentOperations !== "undefined" && walletsRecentOperations) {
        walletsRecentOperations.innerHTML = "<li>No operations yet</li>";
    }

    if (typeof renderWalletsPageVisualData === "function") {
        renderWalletsPageVisualData();
    }
}


// =======================================================================================
// BLOCK 3 — PREPARE TRANSACTIONS WALLETS SCROLL
// Prepares the wallet list on the transactions page.
// Runs only when #transactionsPage exists.
// =======================================================================================

function prepareTransactionsWalletsScroll() {
    const card = document.querySelector("#transactionsPage .transactions-wallets-card");

    if (!card) return;
    if (card.querySelector(".transactions-wallets-scroll-list")) return;

    const title = card.querySelector("h2");
    const walletRows = Array.from(card.querySelectorAll(".transactions-wallet-row"));

    if (!title || walletRows.length === 0) return;

    const list = document.createElement("div");
    list.className = "transactions-wallets-scroll-list";

    walletRows.forEach(row => {
        list.appendChild(row);
    });

    title.insertAdjacentElement("afterend", list);
}


// =======================================================================================
// BLOCK 4 — LOAD DATA FOR CURRENT PAGE
// Loads only the data required by the current page.
// This is important: wallets.html should not load everything from dashboard/family/planning.
// =======================================================================================

async function loadDataForCurrentPage(currentPage) {
    const isLoggedIn = typeof getLoggedInUser === "function" && getLoggedInUser();

    if (!isLoggedIn) {
        clearUserDataFromScreen();
        return;
    }

    // ---------- Common user data ----------
    // Если у тебя есть общая функция загрузки всего пользователя,
    // можно оставить её. Но лучше потом разделить по страницам.
    if (typeof refreshAllUserData === "function") {
        await refreshAllUserData();
    }

    // ---------- Dashboard page ----------
    if (currentPage === "dashboardPage") {
        if (typeof refreshDashboardData === "function") {
            await refreshDashboardData();
        }
    }

    // ---------- Transactions page ----------
    if (currentPage === "transactionsPage") {
        if (typeof loadCustomWallets === "function") {
            await loadCustomWallets();
        }

        if (typeof loadTransactions === "function") {
            await loadTransactions();
        }

        if (typeof loadAccountBalances === "function") {
            await loadAccountBalances();
        }
    }

    // ---------- Wallets page ----------
    if (currentPage === "walletsPage") {
        if (typeof loadCustomWallets === "function") {
            await loadCustomWallets();
        }

        if (typeof loadAccountBalances === "function") {
            await loadAccountBalances();
        }

        if (typeof loadTransfers === "function") {
            await loadTransfers();
        }

        if (typeof loadWalletsRecentOperations === "function") {
            await loadWalletsRecentOperations();
        }

        if (typeof renderWalletsPageVisualData === "function") {
            renderWalletsPageVisualData();
        }
    }

    // ---------- Planning page ----------
    if (currentPage === "planningPage") {
        if (typeof loadBudgetLimits === "function") {
            await loadBudgetLimits();
        }

        if (typeof loadGoals === "function") {
            await loadGoals();
        }

        if (typeof loadRecurringPayments === "function") {
            await loadRecurringPayments();
        }
    }

    // ---------- Family page ----------
    if (currentPage === "familyPage") {
        if (typeof loadMyChildren === "function") {
            await loadMyChildren();
        }

        if (typeof loadPendingInvites === "function") {
            await loadPendingInvites();
        }

        if (typeof loadFamilyDashboardData === "function") {
            await loadFamilyDashboardData();
        }
    }

    // ---------- Profile page ----------
    if (currentPage === "profilePage") {
        // Здесь пока ничего обязательного нет.
        // Если потом будет loadProfileData(), добавишь сюда.
        if (typeof loadProfileData === "function") {
            await loadProfileData();
        }
    }
}


// =======================================================================================
// BLOCK 5 — INIT APP
// Main application startup.
// IMPORTANT:
// This file no longer uses:
// localStorage.getItem("sftActivePage")
// openPage(savedPage, false)
//
// Therefore the page should no longer open twice.
// =======================================================================================

async function initApp() {
    // Read the current page from the body element:
    // <body data-page="walletsPage">
    const currentPage = document.body.dataset.page || "dashboardPage";

    // ---------- Basic initialization ----------
    // Initialize translations.
    if (typeof initializeI18n === "function") {
        initializeI18n();
    }

    // Update the authentication status in the UI.
    if (typeof updateAuthStatus === "function") {
        updateAuthStatus();
    }

    // Set today's date in the transaction form.
    if (typeof setTransactionDateToToday === "function") {
        setTransactionDateToToday();
    }

    // Set today's date in the transfer form.
    if (typeof setTransferDateToToday === "function") {
        setTransferDateToToday();
    }

    // Prepare the wallet list on the transactions page.
    prepareTransactionsWalletsScroll();

    // Prepare transaction KPI cards.
    if (typeof prepareTransactionKpiCards === "function") {
        prepareTransactionKpiCards();
    }

    // Wire informational buttons.
    if (typeof wireInformationalButtons === "function") {
        wireInformationalButtons();
    }

    // Month menu for top expenses.
    if (typeof initTopExpensesMonthMenu === "function") {
        initTopExpensesMonthMenu();
    }

    // Date picker for daily balance.
    if (typeof initDailyBalanceDatePicker === "function") {
        initDailyBalanceDatePicker();
    }

    // Close transaction filters by default.
    if (typeof setTransactionFiltersOpen === "function") {
        setTransactionFiltersOpen(false);
    }

    // ---------- Profile preferences ----------
    // Theme: light/dark.
    if (typeof setProfileTheme === "function") {
        setProfileTheme(localStorage.getItem("sftTheme") || "light");
    }

    // Show or hide balances.
    if (typeof setBalancesVisibility === "function") {
        setBalancesVisibility(localStorage.getItem("sftShowBalances") !== "false");
    }

    // Apply profile preferences.
    if (typeof applyProfilePreferences === "function") {
        applyProfilePreferences();
    }

    // ---------- Load page data ----------
    // Load data only for the current page.
    await loadDataForCurrentPage(currentPage);

    console.log("App initialized on page:", currentPage);
}


// =======================================================================================
// BLOCK 6 — START APP AFTER DOM IS READY
// Start the application only after the HTML is loaded.
// =======================================================================================

document.addEventListener("DOMContentLoaded", function () {
    initApp();
});