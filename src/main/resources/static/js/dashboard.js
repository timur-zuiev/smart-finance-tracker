// ==================================================
// DASHBOARD.JS
// Dashboard page module for Smart Finance Tracker.
//
// dashboard.html contains only:
// <section id="dashboardPage"></section>
//
// Responsibilities:
// 1. Render the dashboard layout
// 2. Load wallets, transactions, transfers and recurring payments
// 3. Render KPI summary cards
// 4. Render wallet preview cards
// 5. Render recent operations
// 6. Render dashboard analytics and charts
//
// Important:
// This file owns only the dashboard page.
// Shared helpers live in helpers.js, state.js and shared/wallet-helpers.js.
// ==================================================


// ==================================================
// BLOCK 1 — DASHBOARD DOM HELPERS
// Small DOM getters and dashboard-level utilities.
// ==================================================

let dashboardCurrentTransactionsCache = [];

function dashboardT(text) {
    if (typeof t !== "function") {
        return text;
    }

    const language = typeof getCurrentLanguage === "function"
        ? getCurrentLanguage()
        : localStorage.getItem("sftLanguage") || "en";

    return t(text, language);
}


function getDashboardPage() {
    return document.getElementById("dashboardPage");
}

function getDashboardSummary() {
    return document.getElementById("summary");
}

function getDashboardWalletsList() {
    return document.querySelector(".dashboard-wallets-dynamic-list");
}

function getDashboardRecentTransactionsList() {
    return document.getElementById("dashboardRecentTransactions");
}

function getMonthlyIncomeExpenseChartCanvas() {
    return document.getElementById("monthlyIncomeExpenseChart");
}

function getDailyBalanceChartCanvas() {
    return document.getElementById("dailyBalanceChartCanvas");
}

function getCategoryChartCanvas() {
    return document.getElementById("categoryChartCanvas");
}

function finishDashboardPageLoading() {
    document.body.classList.remove("auth-loading");
    document.body.classList.add("auth-ready");
}


// ==================================================
// BLOCK 2 — PAGE STRUCTURE
// ==================================================

function renderDashboardPageStructure() {
    const page = getDashboardPage();

    if (!page) {
        console.error("dashboard.js: #dashboardPage not found");
        return;
    }

    page.innerHTML = `
        <!-- KPI SUMMARY -->
        <div id="summary" class="dashboard-kpi-grid"></div>

        <!-- WALLETS -->
        <div class="card dashboard-wallets-card dashboard-main-wallets-card">
            <div class="card-header card-header-row">
                <h2>${dashboardT("My wallets")}</h2>

                <button type="button" class="dashboard-link-btn" id="dashboardAllWalletsBtn">
                    ${dashboardT("All wallets →")}
                </button>
            </div>

            <div class="dashboard-wallets-grid dashboard-wallets-dynamic-list"></div>
        </div>

        <!-- DASHBOARD GRID -->
        <div class="dashboard-reference-layout">

            <!-- INCOME / EXPENSE CHART -->
            <div class="card dashboard-chart-card dashboard-income-expense-card">
                <div class="card-header">
                    <h2>${dashboardT("Income and expenses")}</h2>
                </div>

                <div class="chart-card large-chart-card">
                    <canvas id="monthlyIncomeExpenseChart"></canvas>
                </div>
            </div>

            <!-- DAILY BALANCE CHART -->
            <div class="card dashboard-chart-card dashboard-balance-card">
                <div class="card-header card-header-row">
                    <h2>${dashboardT("Balance for 30 days")}</h2>

                    <button type="button" id="dailyBalancePeriodBtn" class="dashboard-link-btn">
                        ${dashboardT("30 days")}
                    </button>

                    <input
                        type="date"
                        id="dailyBalanceDateInput"
                        class="daily-balance-date-input"
                    >
                </div>

                <div class="chart-card medium-chart-card">
                    <canvas id="dailyBalanceChartCanvas"></canvas>
                </div>
            </div>

            <!-- RECENT TRANSACTIONS -->
            <div class="card dashboard-activity-card dashboard-recent-operations-card">
                <div class="dashboard-recent-operations-header">
                    <h2>${dashboardT("Recent operations")}</h2>

                    <button type="button" class="dashboard-recent-operations-link" id="dashboardAllTransactionsBtn">
                        ${dashboardT("All operations →")}
                    </button>
                </div>

                <ul id="dashboardRecentTransactions" class="dashboard-recent-operations-list"></ul>
            </div>

            <!-- CATEGORY CHART -->
            <div class="card dashboard-chart-card dashboard-category-card">
                <div class="card-header card-header-row">
                    <h2>${dashboardT("Expenses by category")}</h2>
                </div>

                <div class="dashboard-category-layout">
                    <div class="dashboard-category-chart-box">
                        <canvas id="categoryChartCanvas"></canvas>
                    </div>

                    <div id="categoryAnalyticsList" class="dashboard-category-list"></div>
                </div>

                <div id="categoryTotalBox" class="dashboard-category-total">
                    <span>${dashboardT("Total expenses")}</span>
                    <strong>0,00 €</strong>
                </div>
            </div>

            <!-- TOP EXPENSES -->
            <div class="card dashboard-side-card dashboard-top-expenses-card">
                <div class="card-header card-header-row">
                    <h2>${dashboardT("Top expenses")}</h2>

                    <div class="top-expenses-period-wrapper">
                        <button
                            type="button"
                            id="topExpensesPeriodBtn"
                            class="dashboard-link-btn top-expenses-period-btn"
                        >
                            ${dashboardT("Month⌄")}
                        </button>

                        <div id="topExpensesMonthMenu" class="top-expenses-month-menu is-hidden"></div>
                    </div>
                </div>

                <div id="topExpensesList" class="dashboard-top-expenses-list"></div>
            </div>

            <!-- MONTH SUMMARY -->
            <div class="card dashboard-side-card dashboard-month-summary-card">
                <div class="card-header">
                    <h2>${dashboardT("Monthly summary")}</h2>
                </div>

                <div id="monthlySummaryBox" class="monthly-summary-box"></div>

                <div id="moneyLeftBox" class="money-left-box"></div>
            </div>

            <!-- HIDDEN SMART WARNINGS DATA -->
            <div class="dashboard-hidden-data">
                <div id="smartWarningsList"></div>
            </div>
        </div>

        <!-- HIDDEN SUPPORT DATA -->
        <div id="monthlyIncomeExpenseList" class="analytics-list dashboard-support-list dashboard-hidden-data"></div>

        <div id="dailyBalanceList" class="analytics-list dashboard-support-list dashboard-hidden-data"></div>
    `;

    bindDashboardPageEvents();
}


// ==================================================
// BLOCK 3 — PAGE EVENTS
// ==================================================

function bindDashboardPageEvents() {
    document.getElementById("dashboardAllWalletsBtn")?.addEventListener("click", function () {
        window.location.href = "wallets.html";
    });

    document.getElementById("dashboardAllTransactionsBtn")?.addEventListener("click", function () {
        window.location.href = "transactions.html";
    });

    document.getElementById("dailyBalancePeriodBtn")?.addEventListener("click", function (event) {
        event.stopPropagation();
        openDashboardBalanceCalendar();
    });

    document.addEventListener("click", function (event) {
        const calendar = document.getElementById("dashboardBalanceCalendar");
        const button = document.getElementById("dailyBalancePeriodBtn");

        if (!calendar || !button) return;

        const clickedInsideCalendar = calendar.contains(event.target);
        const clickedButton = button.contains(event.target);

        if (!clickedInsideCalendar && !clickedButton) {
            calendar.remove();
        }
    });

    document.getElementById("topExpensesPeriodBtn")?.addEventListener("click", function (event) {
        event.stopPropagation();
        toggleTopExpensesMonthMenu();
    });

    document.addEventListener("click", function (event) {
        const menu = document.getElementById("topExpensesMonthMenu");
        const button = document.getElementById("topExpensesPeriodBtn");

        if (!menu || !button) return;

        const clickedInsideMenu = menu.contains(event.target);
        const clickedButton = button.contains(event.target);

        if (!clickedInsideMenu && !clickedButton) {
            menu.classList.add("is-hidden");
        }
    });
}


// ==================================================
// BLOCK 3.1 — TOP EXPENSES MONTH MENU
// Opens the month selector for the Top expenses block.
// ==================================================

function getDashboardMonthNameFull(monthNumber) {
    const monthNames = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ];

    const monthName = monthNames[Number(monthNumber) - 1] || "Month";

    return dashboardT(monthName);
}

function getDashboardMonthMenuItems(transactions = []) {
    const monthMap = new Map();

    transactions.forEach(transaction => {
        if (!transaction.date) return;

        const [year, month] = String(transaction.date).split("-").map(Number);

        if (!year || !month) return;

        const key = `${year}-${String(month).padStart(2, "0")}`;

        monthMap.set(key, {
            key,
            year,
            month,
            label: `${getDashboardMonthNameFull(month)} ${year}`
        });
    });

    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;
    const currentKey = `${currentYear}-${String(currentMonth).padStart(2, "0")}`;

    if (!monthMap.has(currentKey)) {
        monthMap.set(currentKey, {
            key: currentKey,
            year: currentYear,
            month: currentMonth,
            label: `${getDashboardMonthNameFull(currentMonth)} ${currentYear}`
        });
    }

    return Array.from(monthMap.values())
        .sort((a, b) => b.key.localeCompare(a.key))
        .slice(0, 12);
}

function updateTopExpensesPeriodButton() {
    const button = document.getElementById("topExpensesPeriodBtn");

    if (!button) return;

    const now = new Date();

    const month = selectedDashboardMonth || now.getMonth() + 1;
    const year = selectedDashboardYear || now.getFullYear();

    button.textContent = `${getDashboardMonthNameFull(month)} ${year}⌄`;
}

function renderTopExpensesMonthMenu() {
    const menu = document.getElementById("topExpensesMonthMenu");

    if (!menu) return;

    const monthItems = getDashboardMonthMenuItems(dashboardCurrentTransactionsCache);

    const now = new Date();
    const activeMonth = selectedDashboardMonth || now.getMonth() + 1;
    const activeYear = selectedDashboardYear || now.getFullYear();

    menu.innerHTML = "";

    monthItems.forEach(item => {
        const button = document.createElement("button");

        const isActive =
            Number(item.month) === Number(activeMonth) &&
            Number(item.year) === Number(activeYear);

        button.type = "button";
        button.className = isActive ? "active" : "";
        button.textContent = item.label;

        button.addEventListener("click", function (event) {
            event.stopPropagation();

            selectedDashboardMonth = item.month;
            selectedDashboardYear = item.year;

            updateTopExpensesPeriodButton();

            renderDashboardCategoryAnalytics(dashboardCurrentTransactionsCache);
            renderDashboardCategoryChart(dashboardCurrentTransactionsCache);
            renderDashboardTopExpenses(dashboardCurrentTransactionsCache);
            renderDashboardMonthlySummary(dashboardCurrentTransactionsCache);

            menu.classList.add("is-hidden");
        });

        menu.appendChild(button);
    });
}

function toggleTopExpensesMonthMenu() {
    const menu = document.getElementById("topExpensesMonthMenu");

    if (!menu) return;

    renderTopExpensesMonthMenu();
    menu.classList.toggle("is-hidden");
}

// ==================================================
// BLOCK 3.2 — CUSTOM DAILY BALANCE CALENDAR
// Custom calendar for selecting the end date of the 30-day balance chart.
// ==================================================

let dashboardCalendarVisibleMonth = null;

function getDashboardCalendarBaseDate() {
    const dateValue = selectedDailyBalanceEndDate || getTodayDate();

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
        return new Date();
    }

    return date;
}

function formatDashboardCalendarDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function getDashboardCalendarMonthName(date) {
    const monthNames = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ];

    return `${dashboardT(monthNames[date.getMonth()])} ${date.getFullYear()}`;
}

function openDashboardBalanceCalendar() {
    const oldCalendar = document.getElementById("dashboardBalanceCalendar");

    if (oldCalendar) {
        oldCalendar.remove();
        return;
    }

    dashboardCalendarVisibleMonth = getDashboardCalendarBaseDate();

    renderDashboardBalanceCalendar();
}

function renderDashboardBalanceCalendar() {
    const button = document.getElementById("dailyBalancePeriodBtn");

    if (!button) return;

    document.getElementById("dashboardBalanceCalendar")?.remove();

    const selectedDateValue = selectedDailyBalanceEndDate || getTodayDate();
    const todayValue = getTodayDate();

    const visibleDate = dashboardCalendarVisibleMonth || getDashboardCalendarBaseDate();

    const year = visibleDate.getFullYear();
    const month = visibleDate.getMonth();

    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);

    const startWeekDay = (firstDayOfMonth.getDay() + 6) % 7;
    const daysInMonth = lastDayOfMonth.getDate();

    const calendar = document.createElement("div");
    calendar.id = "dashboardBalanceCalendar";
    calendar.className = "dashboard-balance-calendar";

    const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(dashboardT);

    let daysHtml = "";

    for (let i = 0; i < startWeekDay; i++) {
        daysHtml += `<button type="button" class="dashboard-calendar-day is-empty" disabled></button>`;
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        const dateValue = formatDashboardCalendarDate(date);

        const isSelected = dateValue === selectedDateValue;
        const isToday = dateValue === todayValue;

        daysHtml += `
            <button 
                type="button" 
                class="dashboard-calendar-day ${isSelected ? "is-selected" : ""} ${isToday ? "is-today" : ""}"
                data-date="${dateValue}"
            >
                ${day}
            </button>
        `;
    }

    calendar.innerHTML = `
        <div class="dashboard-calendar-header">
            <button type="button" class="dashboard-calendar-nav" id="dashboardCalendarPrevMonth">‹</button>

            <strong>${getDashboardCalendarMonthName(visibleDate)}</strong>

            <button type="button" class="dashboard-calendar-nav" id="dashboardCalendarNextMonth">›</button>
        </div>

        <div class="dashboard-calendar-weekdays">
            ${weekDays.map(day => `<span>${day}</span>`).join("")}
        </div>

        <div class="dashboard-calendar-grid">
            ${daysHtml}
        </div>

        <div class="dashboard-calendar-footer">
            <button type="button" id="dashboardCalendarTodayBtn">${dashboardT("Today")}</button>
            <button type="button" id="dashboardCalendarClearBtn">${dashboardT("Reset")}</button>
        </div>
    `;

    document.body.appendChild(calendar);

    calendar.addEventListener("click", function (event) {
        event.stopPropagation();
    });

    const rect = button.getBoundingClientRect();

    calendar.style.top = `${rect.bottom + window.scrollY + 10}px`;
    calendar.style.left = `${rect.right + window.scrollX - calendar.offsetWidth}px`;

    document.getElementById("dashboardCalendarPrevMonth")?.addEventListener("click", function () {
        dashboardCalendarVisibleMonth = new Date(year, month - 1, 1);
        renderDashboardBalanceCalendar();
    });

    document.getElementById("dashboardCalendarNextMonth")?.addEventListener("click", function () {
        dashboardCalendarVisibleMonth = new Date(year, month + 1, 1);
        renderDashboardBalanceCalendar();
    });

    document.getElementById("dashboardCalendarTodayBtn")?.addEventListener("click", function () {
        selectedDailyBalanceEndDate = getTodayDate();
        document.getElementById("dashboardBalanceCalendar")?.remove();
        loadDashboardPageData();
    });

    document.getElementById("dashboardCalendarClearBtn")?.addEventListener("click", function () {
        selectedDailyBalanceEndDate = null;
        document.getElementById("dashboardBalanceCalendar")?.remove();
        loadDashboardPageData();
    });

    calendar.querySelectorAll(".dashboard-calendar-day[data-date]").forEach(dayButton => {
        dayButton.addEventListener("click", function () {
            selectedDailyBalanceEndDate = this.dataset.date;
            document.getElementById("dashboardBalanceCalendar")?.remove();
            loadDashboardPageData();
        });
    });
}

// ==================================================
// BLOCK 4 — DATA LOADING
// ==================================================

async function loadDashboardPageData() {
    const email = typeof getLoggedInUser === "function"
        ? getLoggedInUser()
        : null;

    if (!email) {
        renderDashboardPage({
            wallets: [],
            transactions: [],
            transfers: [],
            recurringPayments: []
        });

        return;
    }

    try {
        const [walletsResponse, transactionsResponse, transfersResponse, recurringPaymentsResponse] = await Promise.all([
            fetch(`/wallets?email=${encodeURIComponent(email)}`),
            fetch(`/transactions?email=${encodeURIComponent(email)}`),
            fetch(`/transfers?email=${encodeURIComponent(email)}`),
            fetch(`/recurring-payments?email=${encodeURIComponent(email)}`)
        ]);

        const wallets = walletsResponse.ok ? await walletsResponse.json() : [];
        const allTransactions = transactionsResponse.ok ? await transactionsResponse.json() : [];
        const transfers = transfersResponse.ok ? await transfersResponse.json() : [];
        const recurringPayments = recurringPaymentsResponse.ok ? await recurringPaymentsResponse.json() : [];

        customWalletsCache = Array.isArray(wallets) ? wallets : [];

        const transactions = typeof filterTransactionsByExistingWallets === "function"
            ? filterTransactionsByExistingWallets(Array.isArray(allTransactions) ? allTransactions : [])
            : (Array.isArray(allTransactions) ? allTransactions : []);

        renderDashboardPage({
            wallets: customWalletsCache,
            transactions,
            transfers: Array.isArray(transfers) ? transfers : [],
            recurringPayments: Array.isArray(recurringPayments) ? recurringPayments : []
        });

    } catch (error) {
        console.error("Failed to load dashboard data:", error);

        renderDashboardPage({
            wallets: [],
            transactions: [],
            transfers: [],
            recurringPayments: []
        });
    }
}


// ==================================================
// BLOCK 5 — MAIN RENDER FLOW
// ==================================================

function renderDashboardPage(data = {}) {
    const wallets = Array.isArray(data.wallets) ? data.wallets : [];
    const transactions = Array.isArray(data.transactions) ? data.transactions : [];
    const transfers = Array.isArray(data.transfers) ? data.transfers : [];
    const recurringPayments = Array.isArray(data.recurringPayments) ? data.recurringPayments : [];

    dashboardCurrentTransactionsCache = transactions;

    renderDashboardPageStructure();

    customWalletsCache = wallets;

    currentAccountBalances = {};

    customWalletsCache.forEach(wallet => {
        const walletKey = getWalletValue(wallet.id);
        currentAccountBalances[walletKey] = Number(wallet.balance || 0);
    });

    staticWalletBalance = Object.values(currentAccountBalances).reduce((sum, value) => {
        return sum + Number(value || 0);
    }, 0);

    renderDashboardSummary(transactions, recurringPayments);
    renderDashboardWalletCards();
    renderDashboardRecentTransactions(transactions, transfers);
    renderDashboardMonthlyIncomeExpenseChart(transactions);
    renderDashboardCategoryAnalytics(transactions);
    renderDashboardCategoryChart(transactions);
    renderDashboardTopExpenses(transactions);
    renderDashboardMonthlySummary(transactions);
    updateTopExpensesPeriodButton();
    renderDashboardDailyBalanceChart(transactions, transfers);

    if (typeof applyLanguage === "function") {
        const currentLanguage = typeof getCurrentLanguage === "function"
            ? getCurrentLanguage()
            : undefined;

        applyLanguage(currentLanguage, {
            rerenderDynamicPage: false
        });
    }

    finishDashboardPageLoading();
}


// ==================================================
// BLOCK 5.5 — DASHBOARD FORECAST HELPERS
// Calculates the remaining forecast using recurring payments for the current month.
// Формула:
// forecast = total wallet balance - recurring expenses of current month
// ==================================================

function getDashboardDateOnly(value) {
    if (!value) return "";

    return String(value).slice(0, 10);
}

function getDashboardCurrentMonthBounds() {
    const now = new Date();

    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);

    return { start, end };
}

function getDashboardRecurringAnchorDay(payment) {
    const rawDate = payment.startDate || payment.date || payment.nextPaymentDate || payment.nextDate;

    if (!rawDate) return 1;

    const date = new Date(rawDate);

    if (Number.isNaN(date.getTime())) return 1;

    return date.getDate();
}

function addDashboardMonths(date, months, preferredDay) {
    const result = new Date(date);

    result.setDate(1);
    result.setMonth(result.getMonth() + months);

    const lastDayOfTargetMonth = new Date(
        result.getFullYear(),
        result.getMonth() + 1,
        0
    ).getDate();

    result.setDate(Math.min(preferredDay, lastDayOfTargetMonth));

    return result;
}

function advanceDashboardRecurringDate(date, frequency, preferredDay) {
    const normalizedFrequency = String(frequency || "MONTHLY").toUpperCase();

    if (normalizedFrequency === "DAILY") {
        const result = new Date(date);
        result.setDate(result.getDate() + 1);
        return result;
    }

    if (normalizedFrequency === "WEEKLY") {
        const result = new Date(date);
        result.setDate(result.getDate() + 7);
        return result;
    }

    return addDashboardMonths(date, 1, preferredDay);
}

function isDashboardRecurringExpense(payment) {
    return String(payment?.type || "").toUpperCase() === "EXPENSE";
}

function getDashboardRecurringStartDate(payment) {
    return getDashboardDateOnly(
        payment.startDate ||
        payment.date ||
        payment.nextPaymentDate ||
        payment.nextDate
    );
}

function countDashboardRecurringOccurrencesInCurrentMonth(payment) {
    if (!payment || !isDashboardRecurringExpense(payment)) return 0;

    const startDateValue = getDashboardRecurringStartDate(payment);

    if (!startDateValue) return 0;

    const { start, end } = getDashboardCurrentMonthBounds();
    const anchorDay = getDashboardRecurringAnchorDay(payment);

    let currentDate = new Date(startDateValue);
    let count = 0;

    if (Number.isNaN(currentDate.getTime())) return 0;

    currentDate.setHours(0, 0, 0, 0);

    while (currentDate < start) {
        currentDate = advanceDashboardRecurringDate(
            currentDate,
            payment.frequency,
            anchorDay
        );
    }

    while (currentDate <= end) {
        count += 1;

        currentDate = advanceDashboardRecurringDate(
            currentDate,
            payment.frequency,
            anchorDay
        );
    }

    return count;
}

function getDashboardRecurringPaymentsThisMonth(recurringPayments = []) {
    return recurringPayments.reduce((sum, payment) => {
        const amount = Number(payment.amount || 0);
        const occurrences = countDashboardRecurringOccurrencesInCurrentMonth(payment);

        return sum + amount * occurrences;
    }, 0);
}

// ==================================================
// BLOCK 6 — KPI SUMMARY
// ==================================================

function renderDashboardSummary(transactions = [], recurringPayments = []) {
    const summary = getDashboardSummary();

    if (!summary) return;

    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    const currentMonthTransactions = transactions.filter(transaction => {
        if (!transaction.date) return false;

        const [year, month] = String(transaction.date).split("-").map(Number);

        return year === currentYear && month === currentMonth;
    });

    const monthIncome = currentMonthTransactions
        .filter(transaction => transaction.type === "INCOME")
        .reduce((sum, transaction) => sum + Number(transaction.amount || 0), 0);

    const monthExpense = currentMonthTransactions
        .filter(transaction => transaction.type === "EXPENSE")
        .reduce((sum, transaction) => sum + Number(transaction.amount || 0), 0);

    const totalBalance = Number(staticWalletBalance || 0);
    const recurringPaymentsThisMonth = getDashboardRecurringPaymentsThisMonth(recurringPayments);
    const spendableAmount = totalBalance - recurringPaymentsThisMonth;

    const forecastDescriptionClass =
        spendableAmount < 0
            ? "summary-description-negative"
            : spendableAmount === 0
                ? "summary-description-neutral"
                : "summary-description-positive";

    summary.innerHTML = `
        <!-- Card 1: Total money -->
        <article class="summary-card summary-card-total">
            <div class="summary-card-content">
                <div class="summary-card-head">
                    <h3>${dashboardT("Total money")}</h3>
                    <div class="summary-card-icon" aria-hidden="true">💰</div>
                </div>

                <p class="summary-card-value ${getSummaryMoneySizeClass(totalBalance)}" title="${formatMoney(totalBalance)}">
                    ${formatMoney(totalBalance)}
                </p>

                <p class="summary-card-description summary-description-light">
                    ${dashboardT("Current amount across all wallets")}
                </p>
            </div>
        </article>

        <!-- Card 2: Income -->
        <article class="summary-card summary-card-income">
            <div class="summary-card-content">
                <div class="summary-card-head">
                    <h3>${dashboardT("Income")}</h3>
                    <div class="summary-card-icon" aria-hidden="true">↗</div>
                </div>

                <p class="summary-card-value ${getSummaryMoneySizeClass(monthIncome)}" title="${formatMoney(monthIncome)}">
                    ${formatMoney(monthIncome)}
                </p>

                <p class="summary-card-description ${monthIncome > 0 ? "summary-description-positive" : "summary-description-neutral"}">
                    ${dashboardT("All income for the month")}
                </p>
            </div>
        </article>

        <!-- Card 3: Expense -->
        <article class="summary-card summary-card-expense">
            <div class="summary-card-content">
                <div class="summary-card-head">
                    <h3>${dashboardT("Expense")}</h3>
                    <div class="summary-card-icon" aria-hidden="true">↘</div>
                </div>

                <p class="summary-card-value ${getSummaryMoneySizeClass(monthExpense)}" title="${formatMoney(monthExpense)}">
                    ${formatMoney(monthExpense)}
                </p>

                <p class="summary-card-description ${monthExpense > 0 ? "summary-description-negative" : "summary-description-neutral"}">
                    ${dashboardT("All expenses for the month")}
                </p>
            </div>
        </article>

        <!-- Card 4: Remaining forecast -->
        <article class="summary-card summary-card-forecast ${spendableAmount < 0 ? "is-negative" : spendableAmount === 0 ? "is-neutral" : ""}">
            <div class="summary-card-content">
                <div class="summary-card-head">
                    <h3>${dashboardT("Remaining forecast")}</h3>
                    <div class="summary-card-icon" aria-hidden="true">📊</div>
                </div>

                <p class="summary-card-value ${getSummaryMoneySizeClass(spendableAmount)}" title="${formatMoney(spendableAmount)}">
                    ${formatMoney(spendableAmount)}
                </p>

                <p class="summary-card-description ${forecastDescriptionClass}">
                    ${dashboardT("After recurring payments")}
                </p>
            </div>
        </article>
    `;
}


// ==================================================
// BLOCK 6.5 — DASHBOARD WALLET COLORS
// Uses the real wallet color.
// Uses a fallback color palette if the wallet has no custom color.
// ==================================================

const DASHBOARD_WALLET_FALLBACK_COLORS = [
    "#2f6df6",
    "#00a870",
    "#7c5cff",
    "#e83e8c",
    "#f59e0b",
    "#06b6d4",
    "#78c800",
    "#9b51e0",
    "#64748b",
    "#ef4444"
];

function normalizeDashboardHexColor(color) {
    const value = String(color || "").trim();

    if (/^#[0-9a-fA-F]{6}$/.test(value)) {
        return value;
    }

    if (/^#[0-9a-fA-F]{3}$/.test(value)) {
        return `#${value[1]}${value[1]}${value[2]}${value[2]}${value[3]}${value[3]}`;
    }

    return "";
}

function getDashboardWalletColor(wallet, index = 0) {
    const walletColor = normalizeDashboardHexColor(wallet?.color);

    if (walletColor) {
        return walletColor;
    }

    return DASHBOARD_WALLET_FALLBACK_COLORS[index % DASHBOARD_WALLET_FALLBACK_COLORS.length];
}

function dashboardHexToRgb(hex) {
    const cleanHex = normalizeDashboardHexColor(hex).replace("#", "");

    if (!cleanHex) {
        return {
            r: 47,
            g: 109,
            b: 246
        };
    }

    return {
        r: parseInt(cleanHex.slice(0, 2), 16),
        g: parseInt(cleanHex.slice(2, 4), 16),
        b: parseInt(cleanHex.slice(4, 6), 16)
    };
}

function dashboardRgba(hex, opacity) {
    const rgb = dashboardHexToRgb(hex);

    return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${opacity})`;
}

function applyDashboardWalletColor(card, color) {
    if (!card) return;

    const safeColor = normalizeDashboardHexColor(color) || "#2f6df6";

    card.style.setProperty("--wallet-color", safeColor);
    card.style.setProperty("--wallet-soft", dashboardRgba(safeColor, 0.11));
    card.style.setProperty("--wallet-bg", dashboardRgba(safeColor, 0.045));
    card.style.setProperty("--wallet-border", dashboardRgba(safeColor, 0.28));
    card.style.setProperty("--wallet-shadow", dashboardRgba(safeColor, 0.12));
}


// ==================================================
// BLOCK 7 — WALLET CARDS
// ==================================================

function renderDashboardWalletCards() {
    const list = getDashboardWalletsList();

    if (!list) return;

    list.innerHTML = "";

    if (!customWalletsCache || customWalletsCache.length === 0) {
        list.innerHTML = `
            <div class="dashboard-wallet-preview dashboard-wallet-empty">
                <div class="dashboard-wallet-preview-top">
                    <span class="dashboard-wallet-icon">💼</span>

                    <div>
                        <strong>${dashboardT("No wallets yet")}</strong>
                    </div>
                </div>

                <div class="dashboard-wallet-preview-balance">0,00 €</div>

                <div class="dashboard-wallet-actions">
                    <button type="button" class="wallet-action-btn wallet-income-btn" id="dashboardCreateWalletBtn" title="${dashboardT("Create")}">
                        <span>+</span>
                        <strong>${dashboardT("Create")}</strong>
                    </button>
                </div>

                <div class="wallet-accent-line"></div>
            </div>
        `;

        document.getElementById("dashboardCreateWalletBtn")?.addEventListener("click", function () {
            window.location.href = "wallets.html";
        });

        return;
    }

    customWalletsCache.forEach((wallet, index) => {
        const walletKey = getWalletValue(wallet.id);
        const balance = Number(currentAccountBalances[walletKey] ?? wallet.balance ?? 0);
        const walletColor = getDashboardWalletColor(wallet, index);

        const card = document.createElement("div");
        card.className = "dashboard-wallet-preview";
        card.dataset.walletId = wallet.id;

        applyDashboardWalletColor(card, walletColor);

        card.innerHTML = `
            <div class="dashboard-wallet-preview-top">
                <span class="dashboard-wallet-icon">
                    ${escapeHTML(wallet.icon || "💼")}
                </span>

                <div>
                    <strong>${escapeHTML(wallet.name || dashboardT("Wallet"))}</strong>
                </div>
            </div>

            <div class="dashboard-wallet-preview-balance">
                ${formatMoney(balance)}
            </div>

            <div class="dashboard-wallet-actions">
                <button type="button" class="wallet-action-btn wallet-income-btn" title="${dashboardT("Add")}">
                    <span>↑</span>
                    <strong>${dashboardT("Add")}</strong>
                </button>

                <button type="button" class="wallet-action-btn wallet-expense-btn" title="${dashboardT("Withdraw")}">
                    <span>↓</span>
                    <strong>${dashboardT("Withdraw")}</strong>
                </button>

                <button type="button" class="wallet-action-btn wallet-transfer-btn" title="${dashboardT("Transfer")}">
                    <span>→</span>
                    <strong>${dashboardT("Transfer")}</strong>
                </button>
            </div>

            <div class="wallet-accent-line"></div>
        `;

        card.querySelector(".wallet-income-btn")?.addEventListener("click", function () {
            localStorage.setItem("sftQuickAccountType", walletKey);
            localStorage.setItem("sftQuickTransactionType", "INCOME");
            localStorage.setItem("sftOpenNewTransactionForm", "true");

            window.location.href = "transactions.html";
        });

        card.querySelector(".wallet-expense-btn")?.addEventListener("click", function () {
            localStorage.setItem("sftQuickAccountType", walletKey);
            localStorage.setItem("sftQuickTransactionType", "EXPENSE");
            localStorage.setItem("sftOpenNewTransactionForm", "true");

            window.location.href = "transactions.html";
        });

        card.querySelector(".wallet-transfer-btn")?.addEventListener("click", function () {
            localStorage.setItem("sftQuickTransferFrom", walletKey);
            localStorage.setItem("sftOpenTransferForm", "true");

            window.location.href = "wallets.html";
        });

        list.appendChild(card);
    });
}


// ==================================================
// BLOCK 8 — RECENT OPERATIONS
// Shows the latest 5 operations: income, expenses and transfers.
// ==================================================

function normalizeDashboardTransfersForRecent(transfers = []) {
    if (!Array.isArray(transfers)) {
        return [];
    }

    return transfers.map(transfer => {
        return {
            id: transfer.id,
            sourceType: "TRANSFER",
            type: "TRANSFER",
            category: "TRANSFER",
            accountType: transfer.fromAccount || transfer.fromAccountType || "",
            fromAccount: transfer.fromAccount || transfer.fromAccountType || "",
            toAccount: transfer.toAccount || transfer.toAccountType || "",
            amount: Number(transfer.amount || 0),
            date: transfer.date,
            createdAt: transfer.createdAt || transfer.created_at || transfer.date,
            description: transfer.description || ""
        };
    });
}

function getDashboardOperationSortTime(operation) {
    const possibleDates = [
        operation.createdAt,
        operation.created_at,
        operation.updatedAt,
        operation.updated_at,
        operation.dateTime,
        operation.date
    ];

    for (const value of possibleDates) {
        if (!value) continue;

        const time = new Date(value).getTime();

        if (Number.isFinite(time)) {
            return time;
        }
    }

    return 0;
}

function getDashboardWalletNameByKey(walletKey) {
    const wallet = Array.isArray(customWalletsCache)
        ? customWalletsCache.find(item => {
            return String(getWalletValue(item.id)) === String(walletKey);
        })
        : null;

    if (wallet) {
        return safeText(wallet.name, dashboardT("Wallet"));
    }

    if (typeof getAccountLabel === "function") {
        return getAccountLabel(walletKey);
    }

    return walletKey || dashboardT("Wallet");
}

function getDashboardWalletIconByKey(walletKey) {
    const wallet = Array.isArray(customWalletsCache)
        ? customWalletsCache.find(item => {
            return String(getWalletValue(item.id)) === String(walletKey);
        })
        : null;

    if (wallet) {
        return safeText(wallet.icon, "💼");
    }

    if (typeof getAccountIcon === "function") {
        return getAccountIcon(walletKey);
    }

    return "💼";
}

function renderDashboardRecentTransactions(transactions = [], transfers = []) {
    const list = getDashboardRecentTransactionsList();

    if (!list) return;

    const safeTransactions = Array.isArray(transactions) ? transactions : [];
    const safeTransfers = normalizeDashboardTransfersForRecent(transfers);

    const recentOperations = [
        ...safeTransactions,
        ...safeTransfers
    ]
        .sort((a, b) => {
            const bTime = getDashboardOperationSortTime(b);
            const aTime = getDashboardOperationSortTime(a);

            if (bTime !== aTime) {
                return bTime - aTime;
            }

            return Number(b.id || 0) - Number(a.id || 0);
        })
        .slice(0, 5);

    list.innerHTML = "";

    if (recentOperations.length === 0) {
        list.innerHTML = `
            <li class="dashboard-recent-empty">
                ${dashboardT("No recent operations yet")}
            </li>
        `;

        return;
    }

    recentOperations.forEach(operation => {
        const li = document.createElement("li");

        const isTransfer = operation.type === "TRANSFER" || operation.sourceType === "TRANSFER";
        const isExpense = operation.type === "EXPENSE";

        const category = isTransfer
            ? "TRANSFER"
            : normalizeCategory(operation.category);

        const date = formatDashboardShortDate(operation.date);

        const amount = isTransfer
            ? formatMoney(operation.amount)
            : isExpense
                ? `-${formatMoney(operation.amount)}`
                : `+${formatMoney(operation.amount)}`;

        const title = isTransfer
            ? dashboardT("Transfer")
            : getCategoryLabel(category);

        const walletLabel = isTransfer
            ? `${getDashboardWalletNameByKey(operation.fromAccount)} → ${getDashboardWalletNameByKey(operation.toAccount)}`
            : getAccountLabel(normalizeAccountType(operation.accountType));

        const icon = isTransfer
            ? "↔"
            : getDashboardOperationIcon(operation.type, category);

        li.className = "dashboard-operation-row";

        li.innerHTML = `
            <span class="dashboard-operation-icon dashboard-operation-icon-${String(category).toLowerCase()}">
                ${escapeHTML(icon)}
            </span>

            <strong class="dashboard-operation-amount ${isTransfer ? "transfer" : isExpense ? "negative" : "positive"}">
                ${amount}
            </strong>

            <strong class="dashboard-operation-title" title="${escapeHTML(title)}">
                ${escapeHTML(title)}
            </strong>

            <span class="dashboard-operation-wallet" title="${escapeHTML(walletLabel)}">
                ${escapeHTML(walletLabel)}
            </span>

            <span class="dashboard-operation-date">
                ${date}
            </span>
        `;

        list.appendChild(li);
    });
}


// ==================================================
// BLOCK 9 — CHART DATA HELPERS
// ==================================================

function getLastDashboardMonths(count = 6) {
    const months = [];
    const now = new Date();

    for (let i = count - 1; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);

        const year = date.getFullYear();
        const month = date.getMonth() + 1;

        const monthKey = `${year}-${String(month).padStart(2, "0")}`;

        months.push({
            month: monthKey,
            year,
            monthNumber: month,
            income: 0,
            expense: 0
        });
    }

    return months;
}

function getDashboardShortMonthLabel(monthNumber) {
    const monthNames = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ];

    const monthName = monthNames[Number(monthNumber) - 1];

    if (!monthName) {
        return "";
    }

    const translatedMonth = dashboardT(monthName);

    return String(translatedMonth).length > 3
        ? String(translatedMonth).slice(0, 3)
        : String(translatedMonth);
}

function getDashboardMonthLabel(monthKey) {
    const parts = String(monthKey || "").split("-");
    const monthNumber = Number(parts[1]);

    if (!monthNumber || monthNumber < 1 || monthNumber > 12) {
        return monthKey;
    }

    return getDashboardShortMonthLabel(monthNumber);
}

function formatDashboardChartDateLabel(dateValue) {
    const value = String(dateValue || "");
    const parts = value.split("-");

    if (parts.length < 3) {
        return value;
    }

    const day = Number(parts[2]);
    const monthNumber = Number(parts[1]);

    if (!day || !monthNumber || monthNumber < 1 || monthNumber > 12) {
        return value;
    }

    return `${String(day).padStart(2, "0")} ${getDashboardShortMonthLabel(monthNumber)}`;
}

function groupTransactionsByMonth(transactions = []) {
    const months = getLastDashboardMonths(6);
    const monthlyMap = new Map();

    months.forEach(item => {
        monthlyMap.set(item.month, item);
    });

    transactions.forEach(transaction => {
        if (!transaction.date) return;

        const [year, month] = String(transaction.date).split("-");

        if (!year || !month) return;

        const monthKey = `${year}-${month}`;

        if (!monthlyMap.has(monthKey)) {
            return;
        }

        const item = monthlyMap.get(monthKey);
        const amount = Number(transaction.amount || 0);

        if (transaction.type === "INCOME") {
            item.income += amount;
        }

        if (transaction.type === "EXPENSE") {
            item.expense += amount;
        }
    });

    return Array.from(monthlyMap.values());
}


// ==================================================
// BLOCK 10 — MONTHLY INCOME / EXPENSE CHART
// ==================================================

function renderDashboardMonthlyIncomeExpenseChart(transactions = []) {
    const canvas = getMonthlyIncomeExpenseChartCanvas();

    if (!canvas || typeof Chart === "undefined") return;

    const monthlyData = groupTransactionsByMonth(transactions);

    if (monthlyIncomeExpenseChart) {
        monthlyIncomeExpenseChart.destroy();
        monthlyIncomeExpenseChart = null;
    }

    if (monthlyData.length === 0) {
        setChartEmptyState(canvas, dashboardT("No data yet"));
        return;
    }

    setChartEmptyState(canvas, "");

    const labels = monthlyData.map(item => getDashboardMonthLabel(item.month));
    const incomeData = monthlyData.map(item => Number(item.income || 0));
    const expenseData = monthlyData.map(item => Number(item.expense || 0));

    const chartTheme = getChartTheme();

    monthlyIncomeExpenseChart = new Chart(canvas, {
        type: "bar",
        data: {
            labels,
            datasets: [
                {
                    label: dashboardT("Income"),
                    data: incomeData,
                    backgroundColor: "rgba(47, 109, 246, .92)",
                    borderColor: chartTheme.blue,
                    borderWidth: 0,
                    borderRadius: 8,
                    maxBarThickness: 22
                },
                {
                    label: dashboardT("Expense"),
                    data: expenseData,
                    backgroundColor: "rgba(244, 91, 114, .7)",
                    borderColor: chartTheme.red,
                    borderWidth: 0,
                    borderRadius: 8,
                    maxBarThickness: 22
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: getMoneyChartScales(),
            plugins: {
                legend: getChartLegendOptions("top"),
                tooltip: getChartTooltipOptions({
                    title(context) {
                        const index = context[0]?.dataIndex ?? 0;
                        return monthlyData[index]?.month || "";
                    },

                    label(context) {
                        return `${context.dataset.label}: ${formatMoney(context.raw)}`;
                    }
                })
            }
        }
    });
}


// ==================================================
// BLOCK 11 — CATEGORY ANALYTICS + CHART
// ==================================================

function getCurrentDashboardMonthTransactions(transactions = []) {
    const now = new Date();
    const month = selectedDashboardMonth || now.getMonth() + 1;
    const year = selectedDashboardYear || now.getFullYear();

    return transactions.filter(transaction => {
        if (!transaction.date) return false;

        const [transactionYear, transactionMonth] = String(transaction.date).split("-").map(Number);

        return transactionYear === year && transactionMonth === month;
    });
}

function getCategoryAnalytics(transactions = []) {
    const monthTransactions = getCurrentDashboardMonthTransactions(transactions);

    const expenseTransactions = monthTransactions.filter(transaction => {
        return transaction.type === "EXPENSE";
    });

    const categoryMap = new Map();

    expenseTransactions.forEach(transaction => {
        const category = normalizeCategory(transaction.category);
        const currentAmount = categoryMap.get(category) || 0;

        categoryMap.set(category, currentAmount + Number(transaction.amount || 0));
    });

    return Array.from(categoryMap.entries())
        .map(([category, totalExpense]) => ({
            category,
            totalExpense
        }))
        .sort((a, b) => Number(b.totalExpense || 0) - Number(a.totalExpense || 0));
}

const DASHBOARD_CATEGORY_COLORS = [
    "#2f6df6", "#16b981", "#f59e0b", "#7c3aed",
    "#f43f5e", "#64748b", "#06b6d4", "#ec4899",
    "#84cc16", "#a855f7", "#14b8a6", "#fb7185"
];

function getDashboardCategoryColor(index) {
    return DASHBOARD_CATEGORY_COLORS[index % DASHBOARD_CATEGORY_COLORS.length];
}

// ==================================================
// BLOCK 11.1 — CATEGORY VISUAL NORMALIZATION
// Makes small categories visible,
// without making them too large on the chart.
// ==================================================

function getVisibleCategoryChartValue(amount) {
    const normalized = Math.sqrt(Math.max(Number(amount || 0), 0));

    return Math.max(normalized, 4);
}

// ==================================================
// BLOCK 11.2 — CATEGORY MONEY FORMAT
// Ensures that category amounts always include the € sign.
// ==================================================

function formatDashboardCategoryMoney(amount) {
    const value = formatMoney(amount);

    return value.includes("€") ? value : `${value} €`;
}

function renderDashboardCategoryAnalytics(transactions = []) {
    const list = document.getElementById("categoryAnalyticsList");
    const totalBox = document.getElementById("categoryTotalBox");

    if (!list || !totalBox) return;

    const analytics = getCategoryAnalytics(transactions);

    if (analytics.length === 0) {
        list.innerHTML = `<p>${dashboardT("No expenses yet")}</p>`;
        totalBox.innerHTML = `
            <span>${dashboardT("Total expenses")}</span>
            <strong>0,00 €</strong>
        `;
        return;
    }

    const totalExpense = analytics.reduce((sum, item) => {
        return sum + Number(item.totalExpense || 0);
    }, 0);

    totalBox.innerHTML = `
        <span>${dashboardT("Total expenses")}</span>
        <strong>${formatMoney(totalExpense)}</strong>
    `;

    list.innerHTML = "";

    analytics.forEach((item, index) => {
        const row = document.createElement("div");

        row.className = "dashboard-category-row";

        const category = normalizeCategory(item.category);
        const amount = Number(item.totalExpense || 0);
        const label = getCategoryLabel(category);

        row.style.setProperty("--category-color", getDashboardCategoryColor(index));

        row.innerHTML = `
            <span class="dashboard-category-dot"></span>

            <strong class="dashboard-category-name" title="${escapeHTML(label)}">
                ${escapeHTML(label)}
            </strong>

            <span class="dashboard-category-amount" title="${formatDashboardCategoryMoney(amount)}">
                ${formatDashboardCategoryMoney(amount)}
            </span>
        `;

        list.appendChild(row);
    });
}

function renderDashboardCategoryChart(transactions = []) {
    const canvas = getCategoryChartCanvas();

    if (!canvas || typeof Chart === "undefined") return;

    if (categoryChart) {
        categoryChart.destroy();
        categoryChart = null;
    }

    const analytics = getCategoryAnalytics(transactions);

    if (analytics.length === 0) {
        setChartEmptyState(canvas, dashboardT("No expenses yet"));
        return;
    }

    setChartEmptyState(canvas, "");

    const labels = analytics.map(item => getCategoryLabel(normalizeCategory(item.category)));
    const realData = analytics.map(item => Number(item.totalExpense || 0));
    const visibleData = realData.map(getVisibleCategoryChartValue);

    categoryChart = new Chart(canvas, {
        type: "doughnut",
        data: {
            labels,
            datasets: [
                {
                    data: visibleData,
                    backgroundColor: labels.map((_, index) => {
                        return getDashboardCategoryColor(index);
                    }),
                    borderColor: "transparent",
                    borderWidth: 0,
                    borderRadius: 5,
                    spacing: 0,
                    hoverOffset: 8,
                    offset: 0,
                    radius: "92%",
                    hoverBorderWidth: 0,
                    hoverBorderColor: "transparent"
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: "72%",
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    enabled: false,
                    external(context) {
                        const { chart, tooltip } = context;

                        let tooltipEl = document.getElementById("dashboardChartTooltip");

                        if (!tooltipEl) {
                            tooltipEl = document.createElement("div");
                            tooltipEl.id = "dashboardChartTooltip";

                            tooltipEl.innerHTML = `
                                <div class="dashboard-chart-tooltip-title"></div>
                                <div class="dashboard-chart-tooltip-value"></div>
                            `;

                            document.body.appendChild(tooltipEl);
                        }

                        if (!tooltip || tooltip.opacity === 0) {
                            tooltipEl.style.opacity = "0";
                            tooltipEl.style.visibility = "hidden";
                            return;
                        }

                        const dataPoint = tooltip.dataPoints?.[0];

                        if (!dataPoint) {
                            tooltipEl.style.opacity = "0";
                            tooltipEl.style.visibility = "hidden";
                            return;
                        }

                        const title = dataPoint.label || "";
                        const realAmount = realData[dataPoint.dataIndex] || 0;

                        tooltipEl.querySelector(".dashboard-chart-tooltip-title").textContent = title;
                        tooltipEl.querySelector(".dashboard-chart-tooltip-value").textContent =
                            `${dashboardT("Spent")}: ${formatMoney(realAmount)}`;

                        tooltipEl.style.display = "block";
                        tooltipEl.style.visibility = "hidden";
                        tooltipEl.style.opacity = "1";

                        const tooltipWidth = tooltipEl.offsetWidth;
                        const tooltipHeight = tooltipEl.offsetHeight;

                        const rect = chart.canvas.getBoundingClientRect();

                        let left = rect.left + tooltip.caretX + 18;
                        let top = rect.top + tooltip.caretY - tooltipHeight / 2;

                        if (left + tooltipWidth > window.innerWidth - 16) {
                            left = rect.left + tooltip.caretX - tooltipWidth - 18;
                        }

                        if (top < 16) {
                            top = 16;
                        }

                        if (top + tooltipHeight > window.innerHeight - 16) {
                            top = window.innerHeight - tooltipHeight - 16;
                        }

                        tooltipEl.style.left = `${left}px`;
                        tooltipEl.style.top = `${top}px`;

                        tooltipEl.style.visibility = "visible";
                        tooltipEl.style.opacity = "1";
                        tooltipEl.style.pointerEvents = "none";
                    }
                }
            }
        }
    });
}


// ==================================================
// BLOCK 12 — TOP EXPENSES
// ==================================================

function renderDashboardTopExpenses(transactions = []) {
    const list = document.getElementById("topExpensesList");

    if (!list) return;

    const analytics = getCategoryAnalytics(transactions).slice(0, 5);

    if (analytics.length === 0) {
        list.innerHTML = `<p class="dashboard-top-expenses-empty">${dashboardT("No expenses yet")}</p>`;
        return;
    }

    const maxAmount = Math.max(
        ...analytics.map(item => Number(item.totalExpense || 0)),
        1
    );

    list.innerHTML = "";

    analytics.forEach(item => {
        const row = document.createElement("div");

        row.className = "dashboard-top-expense-row";

        const category = normalizeCategory(item.category);
        const amount = Number(item.totalExpense || 0);
        const percent = Math.max((amount / maxAmount) * 100, 6);
        const label = getCategoryLabel(category);

        row.innerHTML = `
            <span class="dashboard-top-expense-icon">
                ${getCategoryIcon(category)}
            </span>

            <strong class="dashboard-top-expense-name" title="${escapeHTML(label)}">
                ${escapeHTML(label)}
            </strong>

            <span class="dashboard-top-expense-bar">
                <i style="width: ${percent}%"></i>
            </span>

            <strong class="dashboard-top-expense-amount" title="${formatMoney(amount)}">
                ${formatMoney(amount)}
            </strong>
        `;

        list.appendChild(row);
    });
}


// ==================================================
// BLOCK 13 — MONTH SUMMARY
// ==================================================

function renderDashboardMonthlySummary(transactions = []) {
    const monthlySummaryBox = document.getElementById("monthlySummaryBox");
    const moneyLeftBox = document.getElementById("moneyLeftBox");

    if (!monthlySummaryBox || !moneyLeftBox) return;

    const monthTransactions = getCurrentDashboardMonthTransactions(transactions);

    const totalIncome = monthTransactions
        .filter(transaction => transaction.type === "INCOME")
        .reduce((sum, transaction) => sum + Number(transaction.amount || 0), 0);

    const totalExpense = monthTransactions
        .filter(transaction => transaction.type === "EXPENSE")
        .reduce((sum, transaction) => sum + Number(transaction.amount || 0), 0);

    const spendableAmount = totalIncome - totalExpense;

    monthlySummaryBox.innerHTML = `
        <div class="monthly-summary-item">
            <span>${dashboardT("Income this month")}</span>
            <strong class="income-amount">${formatMoney(totalIncome)}</strong>
        </div>

        <div class="monthly-summary-item">
            <span>${dashboardT("Expenses this month")}</span>
            <strong class="expense-amount">${formatMoney(totalExpense)}</strong>
        </div>

        <div class="monthly-summary-item">
            <span>${dashboardT("Available to spend")}</span>
            <strong>${formatMoney(spendableAmount)}</strong>
        </div>
    `;

    moneyLeftBox.innerHTML = `
        <div class="money-left-card ${spendableAmount > 0 ? "positive-money-left" : spendableAmount < 0 ? "negative-money-left" : "neutral-money-left"}">
            <span>${dashboardT("Free balance")}</span>
            <strong>${formatMoney(spendableAmount)}</strong>
        </div>
    `;
}


// ==================================================
// BLOCK 14 — DAILY BALANCE CHART
// ==================================================

function getTransactionEffect(transaction) {
    const amount = Number(transaction.amount || 0);

    if (transaction.type === "INCOME") {
        return amount;
    }

    if (transaction.type === "EXPENSE") {
        return -amount;
    }

    return 0;
}

function getWalletCreatedDate(wallet) {
    const rawDate =
        wallet.createdAt ||
        wallet.created_at ||
        wallet.creationDate ||
        wallet.date ||
        "";

    if (!rawDate) {
        return null;
    }

    return String(rawDate).slice(0, 10);
}

function getFirstTransactionDateForWallet(walletKey, transactions = []) {
    const walletTransactions = transactions.filter(transaction => {
        if (!transaction.date) return false;

        const accountType = normalizeAccountType(transaction.accountType);

        return String(accountType) === String(walletKey);
    });

    if (walletTransactions.length === 0) {
        return null;
    }

    return walletTransactions
        .map(transaction => String(transaction.date).slice(0, 10))
        .sort((a, b) => a.localeCompare(b))[0];
}

function getWalletStartDate(wallet, transactions = []) {
    const walletKey = getWalletValue(wallet.id);

    const createdDate = getWalletCreatedDate(wallet);
    const firstTransactionDate = getFirstTransactionDateForWallet(walletKey, transactions);

    const possibleDates = [
        createdDate,
        firstTransactionDate
    ].filter(Boolean);

    if (possibleDates.length === 0) {
        return null;
    }

    return possibleDates.sort((a, b) => a.localeCompare(b))[0];
}

function didWalletExistOnDate(wallet, dateValue, transactions = []) {
    const startDate = getWalletStartDate(wallet, transactions);

    if (!startDate) {
        return true;
    }

    return String(startDate) <= String(dateValue);
}

function calculateHistoricalBalanceFromCurrent(dateValue, transactions = []) {
    const existingWalletsOnDate = customWalletsCache.filter(wallet => {
        return didWalletExistOnDate(wallet, dateValue, transactions);
    });

    if (existingWalletsOnDate.length === 0) {
        return null;
    }

    const existingWalletKeysOnDate = new Set(
        existingWalletsOnDate.map(wallet => String(getWalletValue(wallet.id)))
    );

    const currentBalanceForExistingWallets = existingWalletsOnDate.reduce((sum, wallet) => {
        return sum + Number(wallet.balance || 0);
    }, 0);

    const futureTransactionEffect = transactions
        .filter(transaction => {
            if (!transaction.date) return false;
            if (transaction.type === "TRANSFER") return false;

            const accountType = normalizeAccountType(transaction.accountType);

            return existingWalletKeysOnDate.has(String(accountType))
                && String(transaction.date) > String(dateValue);
        })
        .reduce((sum, transaction) => {
            return sum + getTransactionEffect(transaction);
        }, 0);

    return currentBalanceForExistingWallets - futureTransactionEffect;
}

function formatDashboardChartCompactMoney(value) {
    const number = Number(value || 0);
    const abs = Math.abs(number);

    if (abs >= 100000) {
        const compact = Math.round(number / 1000);
        return `${compact}k €`;
    }

    if (abs >= 20000) {
        const compact = Math.round(number / 1000);
        return `${compact}k €`;
    }

    return `${Math.round(number).toLocaleString("de-DE")} €`;
}

function renderDashboardDailyBalanceChart(transactions = [], transfers = []) {
    const canvas = getDailyBalanceChartCanvas();

    if (!canvas || typeof Chart === "undefined") return;

    if (dailyBalanceChart) {
        dailyBalanceChart.destroy();
        dailyBalanceChart = null;
    }

    const endDate = selectedDailyBalanceEndDate || getTodayDate();
    const startDate = getDateMinusDays(endDate, 29);
    const dates = buildDateRange(startDate, endDate);

    const dailyBalances = dates.map(date => {
        return {
            date,
            balance: calculateHistoricalBalanceFromCurrent(date, transactions)
        };
    });

    if (dailyBalances.length === 0) {
        setChartEmptyState(canvas, dashboardT("No data yet"));
        return;
    }

    setChartEmptyState(canvas, "");

    const labels = dailyBalances.map(item => item.date);
    const data = dailyBalances.map(item => {
        return item.balance === null
            ? null
            : Number(item.balance || 0);
    });
    const chartTheme = getChartTheme();

    dailyBalanceChart = new Chart(canvas, {
        type: "line",
        data: {
            labels,
            datasets: [
                {
                    label: dashboardT("Balance"),
                    data,
                    tension: 0.18,
                    cubicInterpolationMode: "monotone",
                    spanGaps: false,
                    fill: true,

                    borderColor: "#2f6df6",
                    backgroundColor(context) {
                        return makeVerticalGradient(
                            context.chart,
                            "rgba(47, 109, 246, 0.16)",
                            "rgba(47, 109, 246, 0.015)"
                        );
                    },

                    borderWidth: 3,

                    pointRadius(context) {
                        const index = context.dataIndex;
                        const lastIndex = data.length - 1;

                        return index === 0 || index === lastIndex || index % 5 === 0
                            ? 2.5
                            : 0;
                    },

                    pointHoverRadius: 5,
                    pointHitRadius: 14,
                    pointBackgroundColor: "#ffffff",
                    pointBorderColor: "#2f6df6",
                    pointBorderWidth: 2,
                    pointHoverBackgroundColor: "#ffffff",
                    pointHoverBorderColor: "#2f6df6",
                    pointHoverBorderWidth: 3
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: {
                    grid: {
                        display: false,
                        drawBorder: false
                    },
                    border: {
                        display: false
                    },
                    ticks: {
                        autoSkip: true,
                        maxTicksLimit: 5,
                        maxRotation: 0,
                        minRotation: 0,
                        color: "#7b8ca8",
                        font: {
                            size: 11,
                            weight: "800"
                        },
                        padding: 8,
                        callback(value) {
                            return formatDashboardChartDateLabel(this.getLabelForValue(value));
                        }
                    }
                },
                y: {
                    grace: "12%",
                    grid: {
                        color: "rgba(123, 140, 168, 0.14)",
                        drawBorder: false
                    },
                    border: {
                        display: false
                    },
                    ticks: {
                        maxTicksLimit: 5,
                        color: "#7b8ca8",
                        font: {
                            size: 11,
                            weight: "800"
                        },
                        padding: 8,
                        callback(value) {
                            return formatDashboardChartCompactMoney(value);
                        }
                    }
                }
            },
            plugins: {
                legend: {
                    display: false
                },
                tooltip: getChartTooltipOptions({
                    title(items) {
                        return formatDashboardChartDateLabel(items[0].label);
                    },
                    label(context) {
                        return `${dashboardT("Balance for the day")}: ${formatMoney(context.raw)}`;
                    }
                })
            }
        }
    });
}


// ==================================================
// BLOCK 15 — COMPATIBILITY FUNCTIONS
// ==================================================

async function refreshDashboardData() {
    await loadDashboardPageData();
}

async function loadSummary() {
    await loadDashboardPageData();
}

async function loadDashboardRecentTransactions() {
    await loadDashboardPageData();
}

async function loadCategoryAnalytics() {
    await loadDashboardPageData();
}

async function loadCategoryChart() {
    await loadDashboardPageData();
}

async function loadTopExpenses() {
    await loadDashboardPageData();
}

async function loadMonthlySummary() {
    await loadDashboardPageData();
}

async function loadMonthlyIncomeExpense() {
    return [];
}

async function loadMonthlyIncomeExpenseChart() {
    await loadDashboardPageData();
}

async function loadDailyBalance() {
    return [];
}

async function loadDailyBalanceChart() {
    await loadDashboardPageData();
}

async function loadSmartWarnings() {
    return [];
}
