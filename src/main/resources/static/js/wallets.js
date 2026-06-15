// ==================================================
// WALLETS.JS
// Wallets page module for Smart Finance Tracker.
//
// wallets.html contains only:
// <section id="walletsPage"></section>
//
// Responsibilities:
// 1. Render the wallets page layout
// 2. Load wallets from the backend
// 3. Render wallet cards and wallet summary data
// 4. Render balance distribution chart
// 5. Render recent wallet operations
// 6. Create, edit, delete wallets and handle wallet transfers
//
// Important:
// This file owns only the wallets page.
// Shared wallet utilities live in shared/wallet-helpers.js.
// ==================================================


// ==================================================
// BLOCK 1 — LOCAL STATE
// Runtime state used only by the wallets page.
// ==================================================

let walletsDistributionChartInstance = null;


// ==================================================
// BLOCK 2 — DOM HELPERS
// Small DOM getters used by the wallets module.
// ==================================================

function getWalletsPage() {
    return document.getElementById("walletsPage");
}

function getWalletsGrid() {
    return document.getElementById("walletsGrid");
}

function getAddWalletButton() {
    return document.getElementById("addWalletCardBtn");
}

function getWalletsTotalBalanceElement() {
    return document.getElementById("walletsTotalBalance");
}

function getWalletsActiveCountElement() {
    return document.getElementById("walletsActiveCount");
}

function getWalletsLargestWalletNameElement() {
    return document.getElementById("walletsLargestWalletName");
}

function getWalletsLargestWalletPercentElement() {
    return document.getElementById("walletsLargestWalletPercent");
}

function getWalletsDonutElement() {
    return document.getElementById("walletsDonut");
}

function getWalletsDonutLegendElement() {
    return document.getElementById("walletsDonutLegend");
}

function getWalletsRecentOperationsElement() {
    return document.getElementById("walletsRecentOperations");
}

function finishWalletsPageLoading() {
    document.body.classList.remove("auth-loading");
    document.body.classList.add("auth-ready");
}

function walletsT(key) {
    if (typeof t === "function") {
        return t(key);
    }

    return key;
}

function refreshWalletsLanguage() {
    if (typeof applyLanguage === "function") {
        applyLanguage(typeof getCurrentLanguage === "function" ? getCurrentLanguage() : "en");
    }
}

// ==================================================
// BLOCK 3 — WALLET DATA HELPERS
// Normalizes wallet data, colors, totals and sorting.
// ==================================================

function normalizeWalletBalance(value) {
    const number = Number(value);
    return Number.isFinite(number) ? number : 0;
}

function getWalletSoftColor(color, opacity = 0.14) {
    const safeColor = String(color || "#1f6bff").trim();

    if (!/^#[0-9a-fA-F]{6}$/.test(safeColor)) {
        return "rgba(31, 107, 255, 0.14)";
    }

    const r = parseInt(safeColor.slice(1, 3), 16);
    const g = parseInt(safeColor.slice(3, 5), 16);
    const b = parseInt(safeColor.slice(5, 7), 16);

    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
}

function getWalletAccentClass(index) {
    const classes = [
        "wallet-card-blue",
        "wallet-card-green",
        "wallet-card-purple",
        "wallet-card-pink",
        "wallet-card-orange"
    ];

    return classes[index % classes.length];
}

function getWalletPercentText(balance, total) {
    const value = Math.max(Number(balance || 0), 0);

    if (value <= 0 || total <= 0) {
        return "0%";
    }

    const percent = (value / total) * 100;

    if (percent > 0 && percent < 1) {
        return "<1%";
    }

    if (percent > 99 && percent < 100) {
        return `${percent.toFixed(1)}%`;
    }

    if (percent % 1 !== 0 && percent < 10) {
        return `${percent.toFixed(1)}%`;
    }

    return `${Math.round(percent)}%`;
}

function getWalletVisualPercent(balance, total) {
    const value = Math.max(Number(balance || 0), 0);

    if (value <= 0 || total <= 0) {
        return 0;
    }

    const percent = (value / total) * 100;

    if (percent > 0 && percent < 1) {
        return 1;
    }

    return Math.round(percent);
}

function buildWalletItems(wallets = customWalletsCache) {
    if (!Array.isArray(wallets)) {
        return [];
    }

    return wallets.map(wallet => {
        const key = getWalletValue(wallet.id);
        const balance = Number(currentAccountBalances?.[key] ?? wallet.balance ?? 0);

        return {
            id: wallet.id,
            key,
            name: safeText(wallet.name, walletsT("Wallet")),
            icon: safeText(wallet.icon, "💼"),
            color: safeText(wallet.color, "#1f6bff"),
            balance
        };
    });
}

function calculateWalletsTotal(walletItems = []) {
    return walletItems.reduce((sum, wallet) => {
        return sum + Number(wallet.balance || 0);
    }, 0);
}

function calculateWalletsPositiveTotal(walletItems = []) {
    return walletItems.reduce((sum, wallet) => {
        return sum + Math.max(Number(wallet.balance || 0), 0);
    }, 0);
}

function getLargestWalletInfo(walletItems = [], totalBalance = 0) {
    if (!Array.isArray(walletItems) || walletItems.length === 0 || totalBalance <= 0) {
        return {
            name: walletsT("No data"),
            percent: "0%"
        };
    }

    const largestWallet = walletItems.reduce((largest, wallet) => {
        const currentBalance = Number(wallet.balance || 0);
        const largestBalance = Number(largest.balance || 0);

        return currentBalance > largestBalance ? wallet : largest;
    }, walletItems[0]);

    const largestBalance = Number(largestWallet.balance || 0);

    if (largestBalance <= 0) {
        return {
            name: walletsT("No data"),
            percent: "0%"
        };
    }

    const percent = Math.round((largestBalance / totalBalance) * 100);

    return {
        name: largestWallet.name,
        percent: `${percent}%`
    };
}

function sortWalletsByCreationOrder(wallets = []) {
    if (!Array.isArray(wallets)) {
        return [];
    }

    return [...wallets].sort((a, b) => {
        const aTime = a.createdAt ? new Date(a.createdAt).getTime() : null;
        const bTime = b.createdAt ? new Date(b.createdAt).getTime() : null;

        if (Number.isFinite(aTime) && Number.isFinite(bTime) && aTime !== bTime) {
            return aTime - bTime;
        }

        return Number(a.id || 0) - Number(b.id || 0);
    });
}


function getTransactionSortTime(transaction) {
    const possibleDates = [
        transaction.createdAt,
        transaction.updatedAt,
        transaction.dateTime,
        transaction.date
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

function sortTransactionsNewestFirst(transactions = []) {
    if (!Array.isArray(transactions)) {
        return [];
    }

    return [...transactions].sort((a, b) => {
        const bTime = getTransactionSortTime(b);
        const aTime = getTransactionSortTime(a);

        if (bTime !== aTime) {
            return bTime - aTime;
        }

        return Number(b.id || 0) - Number(a.id || 0);
    });
}
// ==================================================
// BLOCK 4 — PAGE STRUCTURE
// Creates the full page structure inside #walletsPage
// ==================================================

function renderWalletsPageStructure() {
    const page = getWalletsPage();

    if (!page) {
        console.error("wallets.js: #walletsPage not found");
        return;
    }

    page.innerHTML = `
        <!-- TOP HEADER + SUMMARY -->
        <div class="wallets-top-header-row">

            <div class="wallets-page-header">
                <div>
                    <h1>${walletsT("Wallets")}</h1>
                    <p>${walletsT("Manage your wallets and track your balances.")}</p>
                </div>
            </div>

            <section class="wallets-summary-card">

                <div class="wallets-summary-item wallets-summary-total">
                    <span>
                        ${walletsT("Total balance")}
                        <small>👁</small>
                    </span>

                    <strong id="walletsTotalBalance">0,00 €</strong>
                </div>

                <div class="wallets-summary-divider"></div>

                <div class="wallets-summary-item wallets-summary-available">
                    <span>${walletsT("Active wallets")}</span>
                    <strong id="walletsActiveCount">0</strong>
                </div>
                
                <div class="wallets-summary-divider"></div>
                
                <div class="wallets-summary-change wallets-largest-wallet">
                    <span>${walletsT("Largest wallet")}</span>
                
                    <div class="wallets-largest-wallet-main">
                        <strong id="walletsLargestWalletName">${walletsT("No data")}</strong>
                        <b id="walletsLargestWalletPercent">0%</b>
                    </div>
                </div>

            </section>

        </div>

        <div class="wallets-page-layout">

            <!-- LEFT SIDE -->
            <div class="wallets-main-area">

                <section id="walletsGrid" class="wallets-grid">

                    <button type="button" class="wallet-card wallet-card-add" id="addWalletCardBtn">
                        <span>+</span>
                        <strong>${walletsT("Add wallet")}</strong>
                        <p>${walletsT("Create a card, cash wallet or account")}</p>
                    </button>

                </section>

            </div>

            <!-- RIGHT SIDE -->
            <aside class="wallets-side-area">

                <section class="wallets-balance-chart-card">
                    <div class="wallets-side-card-header">
                        <h2>${walletsT("Balance distribution")}</h2>
                    </div>

                    <div class="wallets-donut-layout">
                        <div id="walletsDonut" class="wallets-donut">
                            <div class="wallets-donut-center">
                                <strong>0 €</strong>
                                <span>${walletsT("Total")}</span>
                            </div>
                        </div>

                        <div id="walletsDonutLegend" class="wallets-donut-legend">
                            <div>
                                <i style="background:#e7eef8"></i>
                                <span>${walletsT("No data")}</span>
                                <strong>0%</strong>
                            </div>
                        </div>
                    </div>
                </section>

                <section class="wallets-recent-card">
                    <div class="wallets-side-card-header">
                        <h2>${walletsT("Recent operations")}</h2>
                        <button type="button" id="walletsAllOperationsBtn">${walletsT("All operations")}</button>
                    </div>

                    <ul id="walletsRecentOperations" class="wallets-recent-list">
                        <li>${walletsT("No operations yet")}</li>
                    </ul>

                    <button type="button" class="wallets-show-all-btn" id="walletsShowAllOperationsBtn">
                        ${walletsT("Show all operations →")}
                    </button>
                </section>

            </aside>

        </div>
    `;

    bindWalletsPageEvents();
}


// ==================================================
// BLOCK 5 — PAGE EVENTS
// Registers all page-level event listeners.
// ==================================================

function bindWalletsPageEvents() {
    const addButton = getAddWalletButton();

    if (addButton) {
        addButton.addEventListener("click", createCustomWallet);
    }

    const allOperationsBtn = document.getElementById("walletsAllOperationsBtn");
    const showAllOperationsBtn = document.getElementById("walletsShowAllOperationsBtn");

    allOperationsBtn?.addEventListener("click", function () {
        window.location.href = "transactions.html";
    });

    showAllOperationsBtn?.addEventListener("click", function () {
        window.location.href = "transactions.html";
    });
}


// ==================================================
// BLOCK 6 — MAIN RENDER FLOW
// Main render function.
// Called by app-wallets.js after the page starts.
// ==================================================

function renderWalletsPage(data = {}) {
    const wallets = sortWalletsByCreationOrder(data.wallets);

    renderWalletsPageStructure();

    customWalletsCache = wallets;

    currentAccountBalances = {};

    customWalletsCache.forEach(wallet => {
        const walletKey = getWalletValue(wallet.id);
        currentAccountBalances[walletKey] = normalizeWalletBalance(wallet.balance);
    });

    staticWalletBalance = Object.values(currentAccountBalances).reduce((sum, value) => {
        return sum + Number(value || 0);
    }, 0);

    syncCustomWalletOptions(customWalletsCache);
    renderCustomWallets(customWalletsCache);
    renderWalletsPageVisualData();
    renderWalletsRecentOperations(data.recentOperations || []);

    handleDashboardQuickTransferRequest();

    refreshWalletsLanguage();
    finishWalletsPageLoading();
}

// ==================================================
// BLOCK 6.1 — QUICK TRANSFER FROM DASHBOARD
// Opens the transfer modal when the user comes from Dashboard.
// ==================================================

function handleDashboardQuickTransferRequest() {
    const shouldOpenTransfer = localStorage.getItem("sftOpenTransferForm") === "true";

    if (!shouldOpenTransfer) return;

    const fromAccount = localStorage.getItem("sftQuickTransferFrom") || "";

    localStorage.removeItem("sftOpenTransferForm");
    localStorage.removeItem("sftQuickTransferFrom");

    setTimeout(() => {
        quickTransfer(fromAccount);
    }, 100);
}

// ==================================================
// BLOCK 7 — DATA LOADING
// Loads custom wallets and recent wallet operations from the backend.
// ==================================================

async function loadCustomWallets() {
    const email = typeof getLoggedInUser === "function"
        ? getLoggedInUser()
        : null;

    console.log("LOAD CUSTOM WALLETS START");
    console.log("WALLETS PAGE EMAIL:", email);

    if (!email) {
        customWalletsCache = [];
        currentAccountBalances = {};
        staticWalletBalance = 0;

        renderWalletsPage({
            wallets: [],
            recentOperations: []
        });

        return [];
    }

    try {
        const url = `/wallets?email=${encodeURIComponent(email)}`;

        console.log("WALLETS REQUEST URL:", url);

        const response = await fetch(url);

        console.log("WALLETS RESPONSE STATUS:", response.status);

        if (!response.ok) {
            console.error("Failed to load wallets:", response.status);

            customWalletsCache = [];
            currentAccountBalances = {};
            staticWalletBalance = 0;

            renderWalletsPage({
                wallets: [],
                recentOperations: []
            });

            return [];
        }

        const wallets = await response.json();

        console.log("WALLETS FROM BACKEND:", wallets);

        customWalletsCache = sortWalletsByCreationOrder(wallets);

        const recentOperations = await loadWalletsRecentOperations(customWalletsCache);

        renderWalletsPage({
            wallets: customWalletsCache,
            recentOperations
        });

        return customWalletsCache;

    } catch (error) {
        console.error("Failed to load wallets:", error);

        customWalletsCache = [];
        currentAccountBalances = {};
        staticWalletBalance = 0;

        renderWalletsPage({
            wallets: [],
            recentOperations: []
        });

        return [];
    }
}


// ==================================================
// BLOCK 8 — ACCOUNT BALANCE SYNC
// Balances are currently read directly from wallets.balance.
// Kept so app-wallets.js and older files do not break.
// ==================================================

async function loadAccountBalances() {
    if (!Array.isArray(customWalletsCache)) {
        customWalletsCache = [];
    }

    currentAccountBalances = {};

    customWalletsCache.forEach(wallet => {
        const walletKey = getWalletValue(wallet.id);
        currentAccountBalances[walletKey] = normalizeWalletBalance(wallet.balance);
    });

    staticWalletBalance = Object.values(currentAccountBalances).reduce((sum, value) => {
        return sum + Number(value || 0);
    }, 0);

    renderWalletsPageVisualData();

    return currentAccountBalances;
}


// ==================================================
// BLOCK 9 — WALLET SELECT SYNC
// Used by other pages with wallet select elements.
// wallets.html may not contain these selects.
// ==================================================

function syncCustomWalletOptions(wallets = customWalletsCache) {
    const possibleSelectIds = [
        "accountTypeInput",
        "transferFromAccountInput",
        "transferToAccountInput",
        "paymentAccountTypeInput",
        "accountFilter"
    ];

    possibleSelectIds.forEach(id => {
        const select = document.getElementById(id);

        if (!select) return;

        const currentValue = select.value;

        select.innerHTML = "";

        if (id === "accountFilter") {
            const allOption = document.createElement("option");
            allOption.value = "ALL";
            allOption.textContent = walletsT("All accounts");
            select.appendChild(allOption);
        }

        wallets.forEach(wallet => {
            const option = document.createElement("option");

            option.value = getWalletValue(wallet.id);
            option.textContent = safeText(wallet.name, walletsT("Wallet"));

            select.appendChild(option);
        });

        if ([...select.options].some(option => option.value === currentValue)) {
            select.value = currentValue;
        } else if (select.options.length > 0) {
            select.selectedIndex = 0;
        }
    });
}


// ==================================================
// BLOCK 10 — WALLET CARDS
// Renders wallet cards and attaches card action handlers.
// ==================================================

function renderCustomWallets(wallets) {
    const grid = getWalletsGrid();

    if (!grid) {
        console.error("renderCustomWallets: #walletsGrid not found");
        return;
    }

    grid
        .querySelectorAll(".wallet-card:not(.wallet-card-add)")
        .forEach(card => card.remove());

    const addCard = getAddWalletButton();

    const walletItems = buildWalletItems(wallets);
    const chartTotal = calculateWalletsPositiveTotal(walletItems);

    if (walletItems.length === 0) {
        return;
    }

    walletItems.forEach((wallet, index) => {
        const card = document.createElement("article");

        const percentLabel = getWalletPercentText(wallet.balance, chartTotal);
        const visualPercent = getWalletVisualPercent(wallet.balance, chartTotal);

        card.className = `wallet-card ${getWalletAccentClass(index)}`;
        card.dataset.walletId = wallet.id;
        card.style.setProperty("--wallet-accent", wallet.color);

        card.innerHTML = `
            <button 
                type="button" 
                class="wallet-card-menu" 
                title="${walletsT("Edit wallet")}"
                aria-label="${walletsT("Edit wallet")}"
            >
                ⋯
            </button>

            <div class="wallet-card-top">
                <div class="wallet-card-icon" style="background: ${getWalletSoftColor(wallet.color)}; color: ${wallet.color};">
                    ${escapeHTML(wallet.icon)}
                </div>

                <div class="wallet-card-title-group">
                    <h3>${escapeHTML(wallet.name)}</h3>
                </div>
            </div>

            <div class="wallet-card-balance">
                <span>${walletsT("Balance")}</span>
                <strong>${formatMoney(wallet.balance)}</strong>
            </div>

            <div class="wallet-card-percent">
                <span>${percentLabel} ${walletsT("of total balance")}</span>
                <div>
                    <i style="width: ${visualPercent}%"></i>
                </div>
            </div>

            <div class="wallet-card-actions">
                <button type="button" class="wallet-income-action">${walletsT("+ Add")}</button>
                <button type="button" class="wallet-expense-action">${walletsT("− Withdraw")}</button>
                <button type="button" class="wallet-transfer-action">${walletsT("↔ Transfer")}</button>
            </div>
        `;

        const menuButton = card.querySelector(".wallet-card-menu");
        const incomeButton = card.querySelector(".wallet-income-action");
        const expenseButton = card.querySelector(".wallet-expense-action");
        const transferButton = card.querySelector(".wallet-transfer-action");

        menuButton?.addEventListener("click", function () {
            editCustomWallet(wallet.id);
        });

        incomeButton?.addEventListener("click", function () {
            quickWalletTransaction(wallet.key, "INCOME");
        });

        expenseButton?.addEventListener("click", function () {
            quickWalletTransaction(wallet.key, "EXPENSE");
        });

        transferButton?.addEventListener("click", function () {
            quickTransfer(wallet.key);
        });

        if (addCard && addCard.parentElement === grid) {
            grid.insertBefore(card, addCard);
        } else {
            grid.appendChild(card);
        }
    });
}


// ==================================================
// BLOCK 11 — VISUAL SUMMARY DATA
// ==================================================

function renderWalletsPageVisualData() {
    const walletItems = buildWalletItems(customWalletsCache);

    const totalBalance = calculateWalletsTotal(walletItems);
    const chartTotal = calculateWalletsPositiveTotal(walletItems);

    const totalElement = getWalletsTotalBalanceElement();
    const activeCountElement = getWalletsActiveCountElement();
    const largestWalletNameElement = getWalletsLargestWalletNameElement();
    const largestWalletPercentElement = getWalletsLargestWalletPercentElement();

    if (totalElement) {
        totalElement.textContent = formatMoney(totalBalance);
    }

    if (activeCountElement) {
        activeCountElement.textContent = String(walletItems.length);
    }

    const largestWalletInfo = getLargestWalletInfo(walletItems, totalBalance);

    if (largestWalletNameElement) {
        largestWalletNameElement.textContent = largestWalletInfo.name;
    }

    if (largestWalletPercentElement) {
        largestWalletPercentElement.textContent = largestWalletInfo.percent;
    }

    walletItems.forEach(wallet => {
        const card = document.querySelector(`#walletsPage .wallet-card[data-wallet-id="${wallet.id}"]`);

        if (!card) return;

        const balanceElement = card.querySelector(".wallet-card-balance strong");
        const percentText = card.querySelector(".wallet-card-percent span");
        const percentLine = card.querySelector(".wallet-card-percent i");

        const percentLabel = getWalletPercentText(wallet.balance, chartTotal);
        const visualPercent = getWalletVisualPercent(wallet.balance, chartTotal);

        if (balanceElement) {
            balanceElement.textContent = formatMoney(wallet.balance);
        }

        if (percentText) {
            percentText.textContent = `${percentLabel} ${walletsT("of total balance")}`;
        }

        if (percentLine) {
            percentLine.style.width = `${visualPercent}%`;
        }
    });

    renderWalletsLegend(walletItems, chartTotal);
    renderWalletsDonut(walletItems, totalBalance, chartTotal);
}


// ==================================================
// BLOCK 12 — DONUT LEGEND
// ==================================================

function renderWalletsLegend(walletItems, chartTotal) {
    const legend = getWalletsDonutLegendElement();

    if (!legend) return;

    legend.innerHTML = "";

    walletItems.forEach(wallet => {
        const positiveBalance = Math.max(Number(wallet.balance || 0), 0);

        if (positiveBalance <= 0) return;

        const percentLabel = getWalletPercentText(positiveBalance, chartTotal);

        const row = document.createElement("div");

        row.innerHTML = `
            <i style="background:${wallet.color}"></i>
            <span>${escapeHTML(wallet.name)}</span>
            <strong>${percentLabel}</strong>
        `;

        legend.appendChild(row);
    });

    if (legend.children.length === 0) {
        legend.innerHTML = `
            <div>
                <i style="background:#e7eef8"></i>
                <span>${walletsT("No data")}</span>
                <strong>0%</strong>
            </div>
        `;
    }
}


// ==================================================
// BLOCK 13 — DONUT CHART
// Renders the wallet balance distribution chart.
// ==================================================

function getWalletsDistributionTooltipElement() {
    let tooltip = document.getElementById("walletsDistributionTooltip");

    if (tooltip) {
        return tooltip;
    }

    tooltip = document.createElement("div");
    tooltip.id = "walletsDistributionTooltip";
    tooltip.className = "wallets-chart-tooltip";

    document.body.appendChild(tooltip);

    return tooltip;
}

function removeWalletsDistributionTooltip() {
    const tooltip = document.getElementById("walletsDistributionTooltip");

    if (tooltip) {
        tooltip.remove();
    }
}

function getWalletsDistributionTooltipPercent(value, total) {
    const percent = total > 0
        ? (Number(value || 0) / total) * 100
        : 0;

    if (value > 0 && percent < 1) {
        return "<1%";
    }

    return `${Math.round(percent)}%`;
}

function renderWalletsDistributionTooltip(context, chartTotal) {
    const tooltipModel = context.tooltip;
    const tooltip = getWalletsDistributionTooltipElement();

    if (!tooltipModel || tooltipModel.opacity === 0) {
        tooltip.classList.remove("is-visible");
        return;
    }

    const point = tooltipModel.dataPoints?.[0];

    if (!point) {
        tooltip.classList.remove("is-visible");
        return;
    }

    const realData = point.dataset.realData || point.dataset.data;
    const value = Number(realData[point.dataIndex] || 0);
    const percentText = getWalletsDistributionTooltipPercent(value, chartTotal);
    const color = point.dataset.backgroundColor?.[point.dataIndex] || "#1f6bff";
    const title = point.label || walletsT("Wallet");

    tooltip.innerHTML = `
        <strong>${escapeHTML(title)}</strong>

        <div>
            <i style="background:${escapeHTML(color)}"></i>
            <span>${walletsT("Balance")}: ${formatMoney(value)} (${percentText})</span>
        </div>
    `;

    tooltip.classList.add("is-visible");

    const canvasRect = context.chart.canvas.getBoundingClientRect();
    const tooltipWidth = tooltip.offsetWidth;
    const tooltipHeight = tooltip.offsetHeight;
    const viewportPadding = 12;

    let left = canvasRect.left + tooltipModel.caretX;
    let top = canvasRect.top + tooltipModel.caretY - tooltipHeight - 16;

    left = Math.max(
        viewportPadding + tooltipWidth / 2,
        Math.min(window.innerWidth - viewportPadding - tooltipWidth / 2, left)
    );

    if (top < viewportPadding) {
        top = canvasRect.top + tooltipModel.caretY + 16;
    }

    tooltip.style.left = `${left}px`;
    tooltip.style.top = `${top}px`;
}

function renderWalletsDonut(walletItems, totalBalance, chartTotal) {
    const donut = getWalletsDonutElement();

    if (!donut) return;

    donut.innerHTML = `
        <canvas id="walletsDistributionChartCanvas"></canvas>

        <div class="wallets-donut-center">
            <strong>${formatCompactMoney(totalBalance)}</strong>
            <span>${walletsT("Total")}</span>
        </div>
    `;

    const canvas = document.getElementById("walletsDistributionChartCanvas");

    if (!canvas || typeof Chart === "undefined") {
        return;
    }

    removeWalletsDistributionTooltip();

    if (walletsDistributionChartInstance) {
        walletsDistributionChartInstance.destroy();
        walletsDistributionChartInstance = null;
    }

    const chartItems = walletItems
        .map(wallet => {
            const value = Math.max(Number(wallet.balance || 0), 0);
            const rawPercent = chartTotal > 0 ? (value / chartTotal) * 100 : 0;

            return {
                name: wallet.name,
                realValue: value,
                visualValue: value > 0 && rawPercent < 3 ? chartTotal * 0.03 : value,
                color: wallet.color
            };
        })
        .filter(item => item.realValue > 0);

    if (chartItems.length === 0) {
        chartItems.push({
            name: walletsT("No data"),
            realValue: 1,
            visualValue: 1,
            color: "#e7eef8"
        });
    }

    walletsDistributionChartInstance = new Chart(canvas, {
        type: "doughnut",
        data: {
            labels: chartItems.map(item => item.name),
            datasets: [
                {
                    data: chartItems.map(item => item.visualValue),
                    realData: chartItems.map(item => item.realValue),
                    backgroundColor: chartItems.map(item => item.color),
                    borderColor: "transparent",
                    borderWidth: 0,
                    borderRadius: 3,
                    spacing: 0,
                    hoverOffset: 6
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: "62%",
            radius: "92%",
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    enabled: false,
                    external(context) {
                        renderWalletsDistributionTooltip(context, chartTotal);
                    }
                }
            }
        }
    });
}


// ==================================================
// BLOCK 13.5 — RECENT WALLET OPERATIONS LOADING
// Loads recent operations for the wallets page.
// ==================================================

async function loadWalletsRecentOperations(wallets = customWalletsCache) {
    const email = typeof getLoggedInUser === "function"
        ? getLoggedInUser()
        : null;

    if (!email) {
        return [];
    }

    const walletItems = buildWalletItems(wallets);

    const existingWalletKeys = walletItems.map(wallet => String(wallet.key));
    const existingWalletIds = walletItems.map(wallet => String(wallet.id));
    const existingWalletNames = walletItems.map(wallet => String(wallet.name).toLowerCase());

    console.log("EXISTING WALLET KEYS:", existingWalletKeys);
    console.log("EXISTING WALLET IDS:", existingWalletIds);
    console.log("EXISTING WALLET NAMES:", existingWalletNames);

    try {
        const response = await fetch(`/transactions?email=${encodeURIComponent(email)}`);

        if (!response.ok) {
            console.warn("Failed to load wallet recent operations:", response.status);
            return [];
        }

        const transactions = await response.json();

        console.log("ALL TRANSACTIONS FROM BACKEND:", transactions);

        if (!Array.isArray(transactions)) {
            return [];
        }

        const filteredTransactions = transactions.filter(transaction => {
            const accountType = transaction.accountType != null
                ? String(transaction.accountType)
                : "";

            const fromAccountType = transaction.fromAccountType != null
                ? String(transaction.fromAccountType)
                : "";

            const toAccountType = transaction.toAccountType != null
                ? String(transaction.toAccountType)
                : "";

            const walletId = transaction.walletId != null
                ? String(transaction.walletId)
                : "";

            const accountName = transaction.accountName != null
                ? String(transaction.accountName).toLowerCase()
                : "";

            const walletName = transaction.walletName != null
                ? String(transaction.walletName).toLowerCase()
                : "";

            return (
                existingWalletKeys.includes(accountType) ||
                existingWalletKeys.includes(fromAccountType) ||
                existingWalletKeys.includes(toAccountType) ||
                existingWalletIds.includes(walletId) ||
                existingWalletNames.includes(accountName) ||
                existingWalletNames.includes(walletName)
            );
        });

        console.log("FILTERED WALLET TRANSACTIONS:", filteredTransactions);

        return sortTransactionsNewestFirst(filteredTransactions).slice(0, 5);

    } catch (error) {
        console.error("Failed to load wallet recent operations:", error);
        return [];
    }
}


function getWalletNameByKey(walletKey) {
    if (!walletKey) {
        return "";
    }

    const walletItems = buildWalletItems(customWalletsCache);

    const wallet = walletItems.find(item => {
        return String(item.key) === String(walletKey);
    });

    return wallet ? wallet.name : "";
}

function getWalletNameForOperation(operation) {
    const directWalletName = operation.walletName || operation.accountName;

    if (directWalletName) {
        return safeText(directWalletName);
    }

    const accountType = operation.accountType || "";

    const walletName = getWalletNameByKey(accountType);

    return walletName || walletsT("Wallet");
}

function getTransferRouteText(operation) {
    const fromWalletName = getWalletNameByKey(operation.fromAccountType);
    const toWalletName = getWalletNameByKey(operation.toAccountType);

    if (fromWalletName && toWalletName) {
        return `${fromWalletName} → ${toWalletName}`;
    }

    return walletsT("Transfer between wallets");
}

// ==================================================
// BLOCK 14 — RECENT OPERATIONS
// Renders recent operations on the wallets page.
// ==================================================

function renderWalletsRecentOperations(operations = []) {
    const list = getWalletsRecentOperationsElement();

    if (!list) return;

    list.innerHTML = "";

    if (!Array.isArray(operations) || operations.length === 0) {
        const emptyItem = document.createElement("li");

        emptyItem.className = "wallets-recent-empty";

        emptyItem.innerHTML = `
            <div class="wallets-recent-empty-content">
                <div class="wallets-recent-empty-icon">↔</div>

                <div class="wallets-recent-empty-title">
                    ${walletsT("No recent operations yet")}
                </div>

                <div class="wallets-recent-empty-text">
                    ${walletsT("When you add income, expense or transfer, recent operations will appear here.")}
                </div>
            </div>
        `;

        list.appendChild(emptyItem);
        return;
    }

    operations.slice(0, 5).forEach(operation => {
        const li = document.createElement("li");

        const operationType = operation.type || "EXPENSE";

        let typeLabel = walletsT("Operation");
        let amountPrefix = "";
        let amountClass = "neutral-amount";

        if (operationType === "INCOME") {
            typeLabel = walletsT("Income");
            amountPrefix = "+";
            amountClass = "income-amount";
        } else if (operationType === "EXPENSE") {
            typeLabel = walletsT("Expense");
            amountPrefix = "-";
            amountClass = "expense-amount";
        } else if (operationType === "TRANSFER") {
            typeLabel = walletsT("Transfer");
            amountPrefix = "";
            amountClass = "transfer-amount";
        }

        const category = typeof normalizeCategory === "function"
            ? normalizeCategory(operation.category)
            : operation.category;

        const categoryLabel = typeof getCategoryLabel === "function"
            ? getCategoryLabel(category)
            : category || typeLabel;

        const dateText = typeof formatDisplayDate === "function"
            ? formatDisplayDate(operation.date)
            : operation.date || "";

        const titleText = operationType === "TRANSFER"
            ? walletsT("Transfer")
            : categoryLabel || typeLabel;

        const walletText = operationType === "TRANSFER"
            ? getTransferRouteText(operation)
            : getWalletNameForOperation(operation);

        li.className = "wallets-recent-operation";

        li.innerHTML = `
            <div class="wallets-recent-operation-main">
                <strong>${escapeHTML(titleText)}</strong>
                <span>${escapeHTML(walletText)} · ${escapeHTML(dateText)}</span>
            </div>
        
            <b class="${amountClass}">
                ${amountPrefix}${formatMoney(operation.amount || 0)}
            </b>
        `;

        list.appendChild(li);
    });
}


// ==================================================
// BLOCK 15 — QUICK ACTIONS
// Quick actions from a wallet card.
// Open transactions.html and immediately open the create operation block.
// ==================================================

function quickWalletTransaction(accountType, type) {
    localStorage.setItem("sftQuickAccountType", accountType);
    localStorage.setItem("sftQuickTransactionType", type);

    sessionStorage.setItem("openNewTransactionBlock", "true");

    window.location.href = "transactions.html";
}

function quickTransfer(fromAccount) {
    openWalletTransferModal(fromAccount);
}

function getWalletByKey(walletKey) {
    const walletItems = buildWalletItems(customWalletsCache);

    return walletItems.find(wallet => String(wallet.key) === String(walletKey)) || null;
}

function readWalletTransferInput(fromAccount) {
    return new Promise(resolve => {
        const walletItems = buildWalletItems(customWalletsCache);

        if (walletItems.length < 2) {
            alert(walletsT("You need at least two wallets for a transfer"));
            resolve(null);
            return;
        }

        const initialFromWallet = walletItems.find(wallet => {
            return String(wallet.key) === String(fromAccount);
        }) || walletItems[0];

        const initialToWallet = walletItems.find(wallet => {
            return String(wallet.key) !== String(initialFromWallet.key);
        });

        if (!initialFromWallet || !initialToWallet) {
            alert(walletsT("Failed to prepare wallets for transfer"));
            resolve(null);
            return;
        }

        const modal = document.createElement("div");
        modal.className = "wallet-modal wallet-transfer-modal";

        modal.innerHTML = `
            <div class="wallet-modal-dialog wallet-transfer-dialog" role="dialog" aria-modal="true">
                <div class="wallet-modal-header wallet-transfer-header">
                    <div>
                        <h3>${walletsT("Transfer between wallets")}</h3>
                        <p>${walletsT("Choose the sender wallet, recipient wallet and transfer amount.")}</p>
                    </div>

                    <button type="button" class="wallet-modal-close">×</button>
                </div>

                <form class="wallet-modal-form wallet-transfer-form">
                    <div class="wallet-modal-error"></div>

                    <div class="wallet-transfer-route">
                        <div 
                            class="wallet-transfer-route-card" 
                            id="walletTransferFromRouteCard"
                            style="${getWalletTransferToneStyle(initialFromWallet)}"
                        >
                            <span class="wallet-transfer-route-label">${walletsT("From wallet")}</span>

                            <div class="wallet-transfer-route-main">
                                <div 
                                    class="wallet-transfer-route-icon"
                                    id="walletTransferFromPreviewIcon"
                                >
                                    ?
                                </div>

                                <div class="wallet-transfer-route-info">
                                    <strong id="walletTransferFromPreviewName">${walletsT("Wallet")}</strong>
                                    <small id="walletTransferFromPreviewBalance">${walletsT("Available")}: 0,00 €</small>
                                </div>
                            </div>
                        </div>

                        <div class="wallet-transfer-route-arrow">→</div>

                        <div 
                            class="wallet-transfer-route-card" 
                            id="walletTransferToRouteCard"
                            style="${getWalletTransferToneStyle(initialToWallet)}"
                        >
                            <span class="wallet-transfer-route-label">${walletsT("To wallet")}</span>

                            <div class="wallet-transfer-route-main">
                                <div 
                                    class="wallet-transfer-route-icon"
                                    id="walletTransferToPreviewIcon"
                                >
                                    ?
                                </div>

                                <div class="wallet-transfer-route-info">
                                    <strong id="walletTransferToPreviewName">${walletsT("Wallet")}</strong>
                                    <small id="walletTransferToPreviewBalance">${walletsT("Balance")}: 0,00 €</small>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="wallet-transfer-select-row">
                        <label 
                            class="wallet-modal-field wallet-transfer-colored-field wallet-transfer-from-field"
                            id="walletTransferFromField"
                            style="${getWalletTransferToneStyle(initialFromWallet)}"
                        >
                            <span>${walletsT("From wallet")}</span>

                            <select id="walletTransferFromInput" class="wallet-transfer-select wallet-transfer-native-select">
                                ${walletItems.map(wallet => `
                                    <option value="${escapeHTML(wallet.key)}">
                                        ${escapeHTML(wallet.icon)} ${escapeHTML(wallet.name)} — ${formatMoney(wallet.balance)}
                                    </option>
                                `).join("")}
                            </select>

                            <div 
                                class="wallet-transfer-custom-select"
                                id="walletTransferFromCustomSelect"
                            ></div>
                        </label>

                        <label 
                            class="wallet-modal-field wallet-transfer-colored-field wallet-transfer-to-field"
                            id="walletTransferToField"
                            style="${getWalletTransferToneStyle(initialToWallet)}"
                        >
                            <span>${walletsT("To wallet")}</span>

                            <select id="walletTransferToInput" class="wallet-transfer-select wallet-transfer-native-select"></select>

                            <div 
                                class="wallet-transfer-custom-select"
                                id="walletTransferToCustomSelect"
                            ></div>
                        </label>
                    </div>

                    <label class="wallet-modal-field">
                        <span>${walletsT("Transfer amount")}</span>

                        <input 
                            type="text" 
                            id="walletTransferAmountInput" 
                            inputmode="decimal"
                            placeholder="0,00"
                            autocomplete="off"
                        >
                    </label>

                    <label class="wallet-modal-field">
                        <span>${walletsT("Comment")}</span>

                        <input 
                            type="text" 
                            id="walletTransferDescriptionInput" 
                            placeholder="${walletsT("Example: Transfer between wallets")}"
                            autocomplete="off"
                        >
                    </label>

                    <div class="wallet-transfer-summary" id="walletTransferSummary"></div>
                    
                    <div class="wallet-modal-actions wallet-transfer-actions">
                        <button type="button" class="wallet-modal-cancel">${walletsT("Cancel")}</button>
                        <button type="submit" class="wallet-modal-submit">${walletsT("Transfer")}</button>
                    </div>
                </form>
            </div>
        `;

        document.body.appendChild(modal);
        refreshWalletsLanguage();

        const form = modal.querySelector(".wallet-transfer-form");
        const closeButton = modal.querySelector(".wallet-modal-close");
        const cancelButton = modal.querySelector(".wallet-modal-cancel");
        const errorBox = modal.querySelector(".wallet-modal-error");

        const fromInput = modal.querySelector("#walletTransferFromInput");
        const toInput = modal.querySelector("#walletTransferToInput");
        const fromCustomSelect = modal.querySelector("#walletTransferFromCustomSelect");
        const toCustomSelect = modal.querySelector("#walletTransferToCustomSelect");
        const amountInput = modal.querySelector("#walletTransferAmountInput");
        const descriptionInput = modal.querySelector("#walletTransferDescriptionInput");

        const fromPreviewIcon = modal.querySelector("#walletTransferFromPreviewIcon");
        const fromPreviewName = modal.querySelector("#walletTransferFromPreviewName");
        const fromPreviewBalance = modal.querySelector("#walletTransferFromPreviewBalance");

        const toPreviewIcon = modal.querySelector("#walletTransferToPreviewIcon");
        const toPreviewName = modal.querySelector("#walletTransferToPreviewName");
        const toPreviewBalance = modal.querySelector("#walletTransferToPreviewBalance");

        const fromRouteCard = modal.querySelector("#walletTransferFromRouteCard");
        const toRouteCard = modal.querySelector("#walletTransferToRouteCard");

        const fromField = modal.querySelector("#walletTransferFromField");
        const toField = modal.querySelector("#walletTransferToField");

        fromInput.value = initialFromWallet.key;

        function closeAllWalletCustomSelects(except = null) {
            modal.querySelectorAll(".wallet-transfer-custom-select.open").forEach(select => {
                if (select !== except) {
                    select.classList.remove("open");
                }
            });
        }

        function renderWalletCustomSelect(container, nativeSelect, wallets, selectedKey, mode) {
            if (!container || !nativeSelect) return;

            const selectedWallet = wallets.find(wallet => {
                return String(wallet.key) === String(selectedKey);
            }) || wallets[0];

            if (!selectedWallet) {
                container.innerHTML = "";
                return;
            }

            container.innerHTML = `
                <button 
                    type="button" 
                    class="wallet-transfer-custom-trigger"
                    style="${getWalletTransferToneStyle(selectedWallet)}"
                >
                    <span class="wallet-transfer-custom-icon">
                        ${escapeHTML(selectedWallet.icon)}
                    </span>

                    <span class="wallet-transfer-custom-info">
                        <strong>${escapeHTML(selectedWallet.name)}</strong>
                        <small>
                            ${mode === "from"
                ? (walletsT("Available"))
                : (walletsT("Balance"))
            }: ${formatMoney(selectedWallet.balance)}
                        </small>
                    </span>

                    <span class="wallet-transfer-custom-arrow">⌄</span>
                </button>

                <div class="wallet-transfer-custom-menu">
                    ${wallets.map(wallet => {
                const isSelected = String(wallet.key) === String(selectedWallet.key);

                return `
                            <button
                                type="button"
                                class="wallet-transfer-custom-option ${isSelected ? "active" : ""}"
                                data-wallet-key="${escapeHTML(wallet.key)}"
                                style="${getWalletTransferToneStyle(wallet)}"
                            >
                                <span class="wallet-transfer-custom-option-icon">
                                    ${escapeHTML(wallet.icon)}
                                </span>

                                <span class="wallet-transfer-custom-option-info">
                                    <strong>${escapeHTML(wallet.name)}</strong>
                                    <small>${formatMoney(wallet.balance)}</small>
                                </span>

                                <span class="wallet-transfer-custom-option-check">
                                    ${isSelected ? "✓" : ""}
                                </span>
                            </button>
                        `;
            }).join("")}
                </div>
            `;

            const trigger = container.querySelector(".wallet-transfer-custom-trigger");

            trigger?.addEventListener("click", function () {
                const isOpen = container.classList.contains("open");

                closeAllWalletCustomSelects(container);

                container.classList.toggle("open", !isOpen);
            });

            container.querySelectorAll(".wallet-transfer-custom-option").forEach(option => {
                option.addEventListener("click", function () {
                    const walletKey = option.dataset.walletKey;

                    nativeSelect.value = walletKey;
                    nativeSelect.dispatchEvent(new Event("change", { bubbles: true }));

                    container.classList.remove("open");
                });
            });
        }

        function refreshWalletCustomSelects() {
            const selectedFromWallet = getSelectedFromWallet();
            const selectedToWallet = getSelectedToWallet();

            renderWalletCustomSelect(
                fromCustomSelect,
                fromInput,
                walletItems,
                selectedFromWallet?.key,
                "from"
            );

            const availableToWallets = walletItems.filter(wallet => {
                return String(wallet.key) !== String(selectedFromWallet?.key);
            });

            renderWalletCustomSelect(
                toCustomSelect,
                toInput,
                availableToWallets,
                selectedToWallet?.key,
                "to"
            );
        }

        function getSelectedFromWallet() {
            return walletItems.find(wallet => {
                return String(wallet.key) === String(fromInput.value);
            }) || null;
        }

        function getSelectedToWallet() {
            return walletItems.find(wallet => {
                return String(wallet.key) === String(toInput.value);
            }) || null;
        }

        function getAvailableTargetWallets() {
            const selectedFromWallet = getSelectedFromWallet();

            if (!selectedFromWallet) return [];

            return walletItems.filter(wallet => {
                return String(wallet.key) !== String(selectedFromWallet.key);
            });
        }

        function renderWalletOption(wallet) {
            return `
                <option value="${escapeHTML(wallet.key)}">
                    ${escapeHTML(wallet.icon)} ${escapeHTML(wallet.name)} — ${formatMoney(wallet.balance)}
                </option>
            `;
        }

        function updateTargetWalletOptions(preferredToKey = null) {
            const targetWallets = getAvailableTargetWallets();

            toInput.innerHTML = targetWallets.map(renderWalletOption).join("");

            const canKeepPreviousTarget = targetWallets.some(wallet => {
                return String(wallet.key) === String(preferredToKey);
            });

            if (canKeepPreviousTarget) {
                toInput.value = preferredToKey;
                return;
            }

            if (targetWallets.length > 0) {
                toInput.value = targetWallets[0].key;
            }
        }

        function applyWalletToneToElement(element, wallet) {
            if (!element || !wallet) return;

            const accent = wallet.color || "#1f6bff";

            element.style.setProperty("--wallet-accent", accent);
            element.style.setProperty("--wallet-accent-soft", hexToRgba(accent, 0.08));
            element.style.setProperty("--wallet-accent-soft-strong", hexToRgba(accent, 0.14));
            element.style.setProperty("--wallet-accent-border", hexToRgba(accent, 0.28));
        }

        function paintWalletPreview(wallet, elements, mode) {
            if (!wallet) return;

            const { icon, name, balance } = elements;

            if (icon) {
                icon.textContent = wallet.icon;
                icon.style.background = getWalletSoftColor(wallet.color);
                icon.style.color = wallet.color;
                icon.style.boxShadow = `0 14px 26px ${getWalletSoftColor(wallet.color, 0.18)}`;
            }

            if (name) {
                name.textContent = wallet.name;
            }

            if (balance) {
                const balanceLabel = mode === "from"
                    ? (walletsT("Available"))
                    : (walletsT("Balance"));

                balance.textContent = `${balanceLabel}: ${formatMoney(wallet.balance)}`;
            }
        }

        function parseTransferAmount() {
            const rawValue = String(amountInput.value || "")
                .trim()
                .replace(",", ".");

            if (!/^\d+(\.\d{1,2})?$/.test(rawValue)) {
                return NaN;
            }

            const amount = Number(rawValue);

            if (!Number.isFinite(amount)) {
                return NaN;
            }

            return Math.round(amount * 100) / 100;
        }

        function updateTransferPreview() {
            const selectedFromWallet = getSelectedFromWallet();
            const selectedToWallet = getSelectedToWallet();

            paintWalletPreview(
                selectedFromWallet,
                {
                    icon: fromPreviewIcon,
                    name: fromPreviewName,
                    balance: fromPreviewBalance
                },
                "from"
            );

            paintWalletPreview(
                selectedToWallet,
                {
                    icon: toPreviewIcon,
                    name: toPreviewName,
                    balance: toPreviewBalance
                },
                "to"
            );

            applyWalletToneToElement(fromRouteCard, selectedFromWallet);
            applyWalletToneToElement(toRouteCard, selectedToWallet);

            applyWalletToneToElement(fromField, selectedFromWallet);
            applyWalletToneToElement(toField, selectedToWallet);

            refreshWalletCustomSelects();
        }

        function showError(message) {
            errorBox.textContent = message;
            errorBox.classList.add("active");
        }

        function clearError() {
            errorBox.textContent = "";
            errorBox.classList.remove("active");
        }

        function close(value = null) {
            modal.remove();
            resolve(value);
        }

        updateTargetWalletOptions(initialToWallet.key);
        updateTransferPreview();

        fromInput.addEventListener("change", function () {
            clearError();

            const previousToKey = toInput.value;

            updateTargetWalletOptions(previousToKey);
            updateTransferPreview();
        });

        toInput.addEventListener("change", function () {
            clearError();
            updateTransferPreview();
        });

        amountInput.addEventListener("input", function () {
            clearError();
            updateTransferPreview();
        });

        descriptionInput.addEventListener("input", clearError);

        form.addEventListener("submit", function (event) {
            event.preventDefault();

            clearError();

            const selectedFromWallet = getSelectedFromWallet();
            const selectedToWallet = getSelectedToWallet();

            const fromAccount = selectedFromWallet?.key;
            const toAccount = selectedToWallet?.key;

            const amount = parseTransferAmount();

            const description = descriptionInput.value.trim();

            if (!selectedFromWallet) {
                showError(walletsT("Choose the wallet to transfer money from"));
                fromInput.focus();
                return;
            }

            if (!selectedToWallet) {
                showError(walletsT("Choose the wallet to transfer money to"));
                toInput.focus();
                return;
            }

            if (String(fromAccount) === String(toAccount)) {
                showError(walletsT("You cannot transfer money to the same wallet"));
                return;
            }

            if (!Number.isFinite(amount) || amount <= 0) {
                showError(walletsT("Enter a valid transfer amount"));
                amountInput.focus();
                return;
            }

            if (amount > Number(selectedFromWallet.balance || 0)) {
                showError(walletsT("There is not enough money in this wallet"));
                amountInput.focus();
                return;
            }

            close({
                fromAccount,
                toAccount,
                amount,
                description
            });
        });

        closeButton.addEventListener("click", () => close(null));
        cancelButton.addEventListener("click", () => close(null));

        modal.addEventListener("click", function (event) {
            const isCustomSelectClick = event.target.closest(".wallet-transfer-custom-select");

            if (!isCustomSelectClick) {
                closeAllWalletCustomSelects();
            }

            if (event.target === modal) {
                close(null);
            }
        });

        document.addEventListener("keydown", function closeOnEscape(event) {
            if (!modal.isConnected) {
                document.removeEventListener("keydown", closeOnEscape);
                return;
            }

            if (event.key === "Escape") {
                close(null);
                document.removeEventListener("keydown", closeOnEscape);
            }
        });

        requestAnimationFrame(() => {
            amountInput.focus();
        });
    });
}

async function openWalletTransferModal(fromAccount) {
    const email = requireLogin();

    if (!email) return;

    const transfer = await readWalletTransferInput(fromAccount);

    if (!transfer) return;

    await submitWalletTransfer(transfer);
}

async function submitWalletTransfer(transfer) {
    const email = requireLogin();

    if (!email) return;

    const fromWalletItem = getWalletByKey(transfer.fromAccount);
    const toWalletItem = getWalletByKey(transfer.toAccount);

    if (!fromWalletItem || !toWalletItem) {
        alert(walletsT("Failed to find wallets for transfer"));
        return;
    }

    const amount = Math.round(Number(transfer.amount) * 100) / 100;
    const amountForBackend = amount.toFixed(2);

    if (!Number.isFinite(amount) || amount <= 0) {
        alert(walletsT("Invalid transfer amount"));
        return;
    }

    if (amount > Number(fromWalletItem.balance || 0)) {
        alert(walletsT("Not enough money in the wallet"));
        return;
    }

    const payload = {
        fromAccount: transfer.fromAccount,
        toAccount: transfer.toAccount,
        amount: amountForBackend,
        date: new Date().toISOString().slice(0, 10),
        description: transfer.description || ""
    };

    try {
        const response = await fetch(`/transfers?email=${encodeURIComponent(email)}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const errorText = await response.text();
            alert(errorText || walletsT("Failed to complete transfer"));
            return;
        }

        await loadCustomWallets();

    } catch (error) {
        console.error("Wallet transfer failed:", error);
        alert(walletsT("Error during transfer between wallets"));
    }
}


// ==================================================
// BLOCK 16 — WALLET MODAL
// ==================================================

function readWalletInput(defaults = {}) {
    return new Promise(resolve => {
        const walletIcons = [
            "💳", "💵", "🏦", "🐷", "🪙",
            "🏛️", "💼", "🎯", "🚗", "🏠",
            "🛍️", "🎮", "📚", "✈️", "🍔",
            "💎", "📦", "⭐", "🔥", "🌙"
        ];

        const walletColors = [
            "#1f6bff",
            "#00a870",
            "#7c5cff",
            "#ec4899",
            "#f6a51c",
            "#06b6d4",
            "#84cc16",
            "#a855f7",
            "#64748b",
            "#ef4444"
        ];

        let selectedIcon = defaults.icon || "💼";
        let selectedColor = defaults.color || "#1f6bff";

        const modal = document.createElement("div");
        modal.className = "wallet-modal";

        modal.innerHTML = `
            <div class="wallet-modal-dialog" role="dialog" aria-modal="true">
                <div class="wallet-modal-header">
                    <div>
                        <h3>${defaults.id ? walletsT("Edit wallet") : walletsT("Create wallet")}</h3>
                        <p>${walletsT("You can change the name, balance, icon and card color.")}</p>
                    </div>

                    <button type="button" class="wallet-modal-close">×</button>
                </div>

                <form class="wallet-modal-form">
                    <div class="wallet-modal-error"></div>

                    <label class="wallet-modal-field">
                        <span>${walletsT("Wallet name")}</span>
                        <input 
                            type="text" 
                            id="walletModalName" 
                            value="${escapeHTML(defaults.name || "")}" 
                            placeholder="${walletsT("Example: Card, Cash, Bank")}"
                            autocomplete="off"
                        >
                    </label>

                    <label class="wallet-modal-field">
                        <span>${walletsT("Balance")}</span>
                        <input 
                            type="number" 
                            id="walletModalBalance" 
                            value="${Number(defaults.balance ?? 0)}" 
                            min="0" 
                            max="100000000" 
                            step="0.01"
                            placeholder="0"
                        >
                    </label>

                    <div class="wallet-modal-section">
                        <span>${walletsT("Icon")}</span>

                        <div class="wallet-icon-grid">
                            ${walletIcons.map(icon => `
                                <button 
                                    type="button" 
                                    class="wallet-icon-option ${icon === selectedIcon ? "active" : ""}" 
                                    data-icon="${icon}"
                                >
                                    ${icon}
                                </button>
                            `).join("")}
                        </div>
                    </div>

                    <div class="wallet-modal-section">
                        <span>${walletsT("Card color")}</span>

                        <div class="wallet-color-grid">
                            ${walletColors.map(color => `
                                <button 
                                    type="button" 
                                    class="wallet-color-option ${color === selectedColor ? "active" : ""}" 
                                    data-color="${color}"
                                    style="background: ${color};"
                                ></button>
                            `).join("")}
                        </div>
                    </div>

                    <div class="wallet-modal-preview" style="--wallet-preview-bg: ${selectedColor}22; --wallet-preview-color: ${selectedColor};">
                        <div class="wallet-modal-preview-icon">${selectedIcon}</div>

                        <div>
                            <strong id="walletModalPreviewName">
                                ${escapeHTML(defaults.name || walletsT("New wallet"))}
                            </strong>
                        </div>
                    </div>

                    <div class="wallet-modal-actions ${defaults.id ? "has-delete" : ""}">
                        ${
            defaults.id
                ? `<button type="button" class="wallet-modal-delete">${walletsT("Delete")}</button>`
                : ""
        }

                        <button type="button" class="wallet-modal-cancel">${walletsT("Cancel")}</button>
                        <button type="submit" class="wallet-modal-submit">${walletsT("Save")}</button>
                    </div>
                </form>
            </div>
        `;

        document.body.appendChild(modal);
        refreshWalletsLanguage();

        const form = modal.querySelector(".wallet-modal-form");
        const closeButton = modal.querySelector(".wallet-modal-close");
        const cancelButton = modal.querySelector(".wallet-modal-cancel");
        const deleteButton = modal.querySelector(".wallet-modal-delete");
        const errorBox = modal.querySelector(".wallet-modal-error");

        const nameInput = modal.querySelector("#walletModalName");
        const balanceInput = modal.querySelector("#walletModalBalance");

        const preview = modal.querySelector(".wallet-modal-preview");
        const previewIcon = modal.querySelector(".wallet-modal-preview-icon");
        const previewName = modal.querySelector("#walletModalPreviewName");

        function showError(message) {
            errorBox.textContent = message;
            errorBox.classList.add("is-visible");
        }

        function clearError() {
            errorBox.textContent = "";
            errorBox.classList.remove("is-visible");
        }

        function updatePreview() {
            const name = nameInput.value.trim() || walletsT("New wallet");

            preview.style.setProperty("--wallet-preview-bg", `${selectedColor}22`);
            preview.style.setProperty("--wallet-preview-color", selectedColor);

            previewIcon.textContent = selectedIcon;
            previewName.textContent = name;
        }

        function close(value = null) {
            modal.remove();
            resolve(value);
        }

        modal.querySelectorAll(".wallet-icon-option").forEach(button => {
            button.addEventListener("click", function () {
                selectedIcon = button.dataset.icon || "💼";

                modal.querySelectorAll(".wallet-icon-option").forEach(item => {
                    item.classList.remove("active");
                });

                button.classList.add("active");
                updatePreview();
            });
        });

        modal.querySelectorAll(".wallet-color-option").forEach(button => {
            button.addEventListener("click", function () {
                selectedColor = button.dataset.color || "#1f6bff";

                modal.querySelectorAll(".wallet-color-option").forEach(item => {
                    item.classList.remove("active");
                });

                button.classList.add("active");
                updatePreview();
            });
        });

        nameInput.addEventListener("input", function () {
            clearError();
            updatePreview();
        });

        balanceInput.addEventListener("input", clearError);

        form.addEventListener("submit", function (event) {
            event.preventDefault();

            clearError();

            const name = nameInput.value.trim();
            const balance = Number(String(balanceInput.value).replace(",", "."));

            if (!name) {
                showError(walletsT("Enter wallet name"));
                nameInput.focus();
                return;
            }

            if (!Number.isFinite(balance) || balance < 0 || balance > 100000000) {
                showError(walletsT("Balance must be from 0 to 100,000,000 €"));
                balanceInput.focus();
                return;
            }

            close({
                name,
                balance,
                icon: selectedIcon,
                color: selectedColor
            });
        });

        deleteButton?.addEventListener("click", function () {
            close({
                action: "delete",
                id: defaults.id
            });
        });

        closeButton.addEventListener("click", () => close(null));
        cancelButton.addEventListener("click", () => close(null));

        modal.addEventListener("click", function (event) {
            if (event.target === modal) {
                close(null);
            }
        });

        document.addEventListener("keydown", function closeOnEscape(event) {
            if (!modal.isConnected) {
                document.removeEventListener("keydown", closeOnEscape);
                return;
            }

            if (event.key === "Escape") {
                close(null);
                document.removeEventListener("keydown", closeOnEscape);
            }
        });

        requestAnimationFrame(() => {
            nameInput.focus();
        });
    });
}


// ==================================================
// BLOCK 17 — CREATE WALLET
// ==================================================

async function createCustomWallet() {
    const email = requireLogin();

    if (!email) return;

    const wallet = await readWalletInput();

    if (!wallet) return;

    const response = await fetch(`/wallets?email=${encodeURIComponent(email)}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(wallet)
    });

    if (!response.ok) {
        const errorText = await response.text();
        alert(errorText || walletsT("Failed to create wallet"));
        return;
    }

    await loadCustomWallets();
}


// ==================================================
// BLOCK 18 — EDIT WALLET
// ==================================================

async function editCustomWallet(id) {
    const email = requireLogin();

    if (!email) return;

    const response = await fetch(`/wallets/${id}`);

    if (!response.ok) {
        alert(walletsT("Failed to load wallet"));
        return;
    }

    const currentWallet = await response.json();
    const result = await readWalletInput(currentWallet);

    if (!result) return;

    if (result.action === "delete") {
        await deleteCustomWallet(id);
        return;
    }

    const updateResponse = await fetch(`/wallets/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(result)
    });

    if (!updateResponse.ok) {
        const errorText = await updateResponse.text();
        alert(errorText || walletsT("Failed to update wallet"));
        return;
    }

    await loadCustomWallets();
}


function readWalletDeleteConfirmation() {
    return new Promise(resolve => {
        const modal = document.createElement("div");
        modal.className = "wallet-modal wallet-delete-confirm-modal";

        modal.innerHTML = `
            <div class="wallet-modal-dialog wallet-delete-confirm-dialog" role="dialog" aria-modal="true">
                <div class="wallet-modal-header">
                    <div>
                        <h3>${walletsT("Confirm deletion")}</h3>
                        <p>${walletsT("Do you really want to delete this wallet?")}</p>
                    </div>

                    <button type="button" class="wallet-modal-close">×</button>
                </div>

                <div class="wallet-delete-confirm-body">
                    <div class="wallet-delete-confirm-icon">!</div>

                    <div>
                        <strong>${walletsT("Delete this wallet?")}</strong>
                        <p>${walletsT("This action cannot be undone.")}</p>
                    </div>
                </div>

                <div class="wallet-modal-actions wallet-delete-confirm-actions">
                    <button type="button" class="wallet-modal-cancel">
                        ${walletsT("Cancel")}
                    </button>

                    <button type="button" class="wallet-modal-delete wallet-delete-confirm-submit">
                        ${walletsT("Delete wallet")}
                    </button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
        refreshWalletsLanguage();

        const closeButton = modal.querySelector(".wallet-modal-close");
        const cancelButton = modal.querySelector(".wallet-modal-cancel");
        const deleteButton = modal.querySelector(".wallet-delete-confirm-submit");

        function close(value = false) {
            modal.remove();
            resolve(value);
        }

        closeButton.addEventListener("click", () => close(false));
        cancelButton.addEventListener("click", () => close(false));
        deleteButton.addEventListener("click", () => close(true));

        modal.addEventListener("click", function (event) {
            if (event.target === modal) {
                close(false);
            }
        });

        document.addEventListener("keydown", function closeOnEscape(event) {
            if (!modal.isConnected) {
                document.removeEventListener("keydown", closeOnEscape);
                return;
            }

            if (event.key === "Escape") {
                close(false);
                document.removeEventListener("keydown", closeOnEscape);
            }
        });
    });
}


// ==================================================
// BLOCK 19 — DELETE WALLET
// ==================================================

async function deleteCustomWallet(id) {
    const email = requireLogin();

    if (!email) return;

    const confirmed = await readWalletDeleteConfirmation();

    if (!confirmed) return;

    const response = await fetch(`/wallets/${id}`, {
        method: "DELETE"
    });

    if (!response.ok) {
        alert(walletsT("Failed to delete wallet"));
        return;
    }

    await loadCustomWallets();
}


// ==================================================
// BLOCK 20 — COMPATIBILITY FUNCTIONS
// Kept so other pages do not break if they call these functions.
// ==================================================
function hexToRgba(hex, alpha = 1) {
    if (!hex) return `rgba(31, 107, 255, ${alpha})`;

    let safeHex = String(hex).replace("#", "").trim();

    if (safeHex.length === 3) {
        safeHex = safeHex
            .split("")
            .map(char => char + char)
            .join("");
    }

    if (safeHex.length !== 6) {
        return `rgba(31, 107, 255, ${alpha})`;
    }

    const r = parseInt(safeHex.slice(0, 2), 16);
    const g = parseInt(safeHex.slice(2, 4), 16);
    const b = parseInt(safeHex.slice(4, 6), 16);

    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function getWalletTransferToneStyle(wallet) {
    const accent = wallet?.color || "#1f6bff";

    const softBg = hexToRgba(accent, 0.08);
    const softBgStrong = hexToRgba(accent, 0.14);
    const softBorder = hexToRgba(accent, 0.22);

    return `
        --wallet-accent: ${accent};
        --wallet-accent-soft: ${softBg};
        --wallet-accent-soft-strong: ${softBgStrong};
        --wallet-accent-border: ${softBorder};
    `;
}


async function loadTransfers() {
    return [];
}

function refreshTransferHintsFromCurrentBalances() {
    return null;
}

function ensureTransactionsWalletsScrollList() {
    return null;
}

function renderTransactionsWalletBalances() {
    return null;
}

function renderDashboardWalletCards() {
    return null;
}

function removeWalletCards() {
    const grid = getWalletsGrid();

    if (!grid) return;

    grid
        .querySelectorAll(".wallet-card:not(.wallet-card-add)")
        .forEach(card => card.remove());
}