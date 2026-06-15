// ==================================================
// PLANNING.JS
// Planning page module for Smart Finance Tracker.
//
// Core principle:
// - planning.html contains only <section id="planningPage"></section>
// - The full page structure is rendered here with JavaScript.
// - Each large page component has its own section.
// - Component logic is grouped instead of scattered across the file.
//
// File map:
// BLOCK 1  — LOCAL STATE / CACHE
// BLOCK 2  — DOM GETTERS
// BLOCK 3  — PAGE STRUCTURE / HTML RENDER
// BLOCK 4  — BASIC HELPERS
// BLOCK 5  — PAGE EVENTS
// BLOCK 6  — MONTH HELPERS
// BLOCK 7  — MODALS / TABS / LIST MODAL
// BLOCK 8  — EMPTY STATES
// BLOCK 9  — DATE / RECURRING DATE HELPERS
// BLOCK 10 — TOTALS / OVERVIEW / KPI
// BLOCK 11 — WALLETS / TRANSACTIONS DATA
// BLOCK 12 — GOALS
// BLOCK 13 — RECURRING WALLET STATUS
// BLOCK 14.2 — RECURRING PAYMENTS
// BLOCK 15.2 — BUDGET LIMITS
//
// Rule:
// - Each major HTML block is created inside renderPlanningPageStructure().
// - Each large logic section is marked below.
// - Recurring payments are always stored as expenses: type: "EXPENSE".
// ==================================================


// ==================================================
// BLOCK 1 — LOCAL STATE / CACHE
// ==================================================

const planningBudgetColors = [
    "#1f6bff",
    "#20c48a",
    "#ff7a2f",
    "#8b5cf6",
    "#ec5ba6",
    "#74839b"
];

let planningTransactionsCache = [];
let planningAllBudgetsCache = [];

if (typeof selectedPlanningMonth === "undefined") {
    window.selectedPlanningMonth = new Date().getMonth() + 1;
}

if (typeof selectedPlanningYear === "undefined") {
    window.selectedPlanningYear = new Date().getFullYear();
}

if (typeof planningGoalsCache === "undefined") {
    window.planningGoalsCache = [];
}

if (typeof planningBudgetsCache === "undefined") {
    window.planningBudgetsCache = [];
}

if (typeof planningRecurringCache === "undefined") {
    window.planningRecurringCache = [];
}

if (typeof editingGoalId === "undefined") {
    window.editingGoalId = null;
}

if (typeof editingBudgetLimitId === "undefined") {
    window.editingBudgetLimitId = null;
}

if (typeof editingRecurringPaymentId === "undefined") {
    window.editingRecurringPaymentId = null;
}


// ==================================================
// BLOCK 2 — DOM GETTERS
// ==================================================

function getPlanningPage() {
    return document.getElementById("planningPage");
}

function getPlanningElement(id) {
    return document.getElementById(id);
}


function getBudgetLimitForm() {
    return document.getElementById("budgetLimitForm");
}

function getGoalForm() {
    return document.getElementById("goalForm");
}

function getRecurringPaymentForm() {
    return document.getElementById("recurringPaymentForm");
}

function getBudgetLimitList() {
    return document.getElementById("budgetLimitList");
}

function getGoalList() {
    return document.getElementById("goalList");
}

function getRecurringPaymentList() {
    return document.getElementById("recurringPaymentList");
}

function getBudgetCategoryInput() {
    return document.getElementById("budgetCategory");
}

function getBudgetLimitAmountInput() {
    return document.getElementById("budgetLimitAmount");
}

function getBudgetMonthInput() {
    return document.getElementById("budgetMonth");
}

function getBudgetYearInput() {
    return document.getElementById("budgetYear");
}

function getGoalNameInput() {
    return document.getElementById("goalName");
}

function getTargetAmountInput() {
    return document.getElementById("targetAmount");
}

function getCurrentAmountInput() {
    return document.getElementById("currentAmount");
}

function getPaymentTitleInput() {
    return document.getElementById("paymentTitle");
}

function getPaymentAmountInput() {
    return document.getElementById("paymentAmount");
}


function getPaymentFrequencyInput() {
    return document.getElementById("paymentFrequency");
}

function getPaymentCategoryInput() {
    return document.getElementById("paymentCategory");
}

function getPaymentAccountTypeInput() {
    return document.getElementById("paymentAccountType");
}

function getPaymentStartDateInput() {
    return document.getElementById("paymentStartDate");
}

function getProcessRecurringBtn() {
    return document.getElementById("processRecurringBtn");
}

// ==================================================
// BLOCK 2.1 — I18N HELPERS
// Translate only interface text.
// Do not translate user data:
// goal names, recurring payment names,
// wallet names, descriptions and other user-created data.
// ==================================================

function planningT(key) {
    if (typeof t === "function") {
        return t(key);
    }

    return key;
}


function applyPlanningLanguage() {
    if (typeof applyLanguage === "function") {
        applyLanguage(typeof getCurrentLanguage === "function" ? getCurrentLanguage() : "en");
    }
}

// ==================================================
// BLOCK 2.2 — PLANNING CUSTOM DIALOGS
// Custom dialogs instead of alert() and confirm().
// ==================================================

function createPlanningDialogOverlay() {
    const overlay = document.createElement("div");
    overlay.className = "planning-dialog-overlay";

    document.body.appendChild(overlay);

    return overlay;
}

function showPlanningMessage({
                                 type = "info",
                                 title = "Done",
                                 message = "",
                                 buttonText = "Got it"
                             } = {}) {
    return new Promise(resolve => {
        const overlay = createPlanningDialogOverlay();

        const icon = type === "error"
            ? "!"
            : type === "success"
                ? "✓"
                : "i";

        overlay.innerHTML = `
            <div class="planning-dialog-card planning-dialog-${type}" role="dialog" aria-modal="true">
                <div class="planning-dialog-icon">${icon}</div>

                <div class="planning-dialog-content">
                    <h3>${escapeHTML(planningT(title))}</h3>
                    <p>${escapeHTML(planningT(message))}</p>
                </div>

                <div class="planning-dialog-actions">
                    <button type="button" class="planning-dialog-primary">
                        ${escapeHTML(planningT(buttonText))}
                    </button>
                </div>
            </div>
        `;

        const close = () => {
            overlay.remove();
            resolve();
        };

        overlay.querySelector(".planning-dialog-primary")?.addEventListener("click", close);

        overlay.addEventListener("click", function (event) {
            if (event.target === overlay) {
                close();
            }
        });

        document.addEventListener("keydown", function closeOnEscape(event) {
            if (!overlay.isConnected) {
                document.removeEventListener("keydown", closeOnEscape);
                return;
            }

            if (event.key === "Escape") {
                close();
                document.removeEventListener("keydown", closeOnEscape);
            }
        });
    });
}

function showPlanningConfirm({
                                 title = "Confirmation",
                                 message = "",
                                 details = [],
                                 note = "",
                                 confirmText = "Continue",
                                 cancelText = "Cancel",
                                 iconHtml = "?"
                             } = {}) {
    return new Promise(resolve => {
        const overlay = createPlanningDialogOverlay();

        overlay.innerHTML = `
            <div class="planning-dialog-card planning-dialog-confirm" role="dialog" aria-modal="true">
                <button type="button" class="planning-dialog-close" aria-label="Close">×</button>

                <div class="planning-dialog-confirm-header">
                    <div class="planning-dialog-confirm-badge">${iconHtml}</div>

                    <div class="planning-dialog-confirm-headings">
                        <h3>${escapeHTML(planningT(title))}</h3>
                        <p>${escapeHTML(planningT(message))}</p>
                    </div>
                </div>

                ${
            Array.isArray(details) && details.length
                ? `
                            <div class="planning-dialog-confirm-summary">
                                ${details.map(item => `
                                    <div class="planning-dialog-confirm-summary-item">
                                        <span>${escapeHTML(planningT(item.label))}</span>
                                        <strong>${escapeHTML(String(item.value))}</strong>
                                    </div>
                                `).join("")}
                            </div>
                        `
                : ""
        }

                ${
            note
                ? `
                            <div class="planning-dialog-note">
                                <div class="planning-dialog-note-icon">i</div>
                                <div class="planning-dialog-note-text">
                                    ${escapeHTML(planningT(note))}
                                </div>
                            </div>
                        `
                : ""
        }

                <div class="planning-dialog-actions">
                    <button type="button" class="planning-dialog-secondary">
                        ${escapeHTML(planningT(cancelText))}
                    </button>

                    <button type="button" class="planning-dialog-primary">
                        ${escapeHTML(planningT(confirmText))}
                    </button>
                </div>
            </div>
        `;

        const close = value => {
            overlay.remove();
            resolve(value);
        };

        overlay.querySelector(".planning-dialog-secondary")?.addEventListener("click", () => close(false));
        overlay.querySelector(".planning-dialog-primary")?.addEventListener("click", () => close(true));
        overlay.querySelector(".planning-dialog-close")?.addEventListener("click", () => close(false));

        overlay.addEventListener("click", function (event) {
            if (event.target === overlay) {
                close(false);
            }
        });

        document.addEventListener("keydown", function closeOnEscape(event) {
            if (!overlay.isConnected) {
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
// BLOCK 3 — PAGE STRUCTURE / HTML RENDER
// ==================================================

function renderPlanningPageStructure() {
    const page = getPlanningPage();

    if (!page) {
        console.error("planning.js: #planningPage not found");
        return;
    }

    page.innerHTML = `
                <!-- BLOCK 1 — PLANNING HERO / HEADER + KPI CARDS -->
        <div class="planning-top-row">

            <div class="page-header planning-reference-header">
                <div class="planning-title-wrap">
                    <span class="planning-title-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none">
                            <rect x="4" y="5" width="16" height="15" rx="2.5" stroke="currentColor" stroke-width="2"/>
                            <path d="M8 3.8V7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                            <path d="M16 3.8V7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                            <path d="M4 9H20" stroke="currentColor" stroke-width="2"/>
                            <path d="M8 13H8.01" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>
                            <path d="M12 13H12.01" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>
                            <path d="M16 13H16.01" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>
                        </svg>
                    </span>

                    <div>
                        <h1>Planning</h1>
                        <p>Plan your budget, set goals and control your finances</p>
                    </div>
                </div>
            </div>

            <!-- BLOCK 2 — KPI CARDS -->
            <div class="planning-kpi-grid">
                <article class="planning-kpi-card planning-kpi-blue planning-kpi-money-card">
                    <p class="planning-kpi-title">Total money now</p>

                    <div class="planning-kpi-main">
                        <span class="planning-kpi-icon" aria-hidden="true">
                            <svg viewBox="0 0 24 24" fill="none">
                                <rect x="3.5" y="6" width="17" height="12" rx="3" stroke="currentColor" stroke-width="1.9"/>
                                <path d="M3.5 10H20.5" stroke="currentColor" stroke-width="1.9"/>
                                <path d="M7 14.3H10.8" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>
                                <path d="M13.6 14.3H16.2" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>
                            </svg>
                        </span>

                        <strong id="planningBudgetTotal">0,00 €</strong>
                    </div>

                    <em id="planningBudgetMeta" class="planning-kpi-subtitle">Available now</em>
                    <span id="planningBudgetSpent" class="planning-hidden-metric">0,00 €</span>
                </article>

                <article class="planning-kpi-card planning-kpi-green">
                    <p class="planning-kpi-title">Recurring payments</p>

                    <div class="planning-kpi-main">
                        <span class="planning-kpi-icon" aria-hidden="true">
                            <svg viewBox="0 0 24 24" fill="none">
                                <path d="M8.2 8.1H16.1" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>
                                <path d="M13.5 5.4L16.2 8.1L13.5 10.8" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
                                <path d="M15.8 15.9H7.9" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>
                                <path d="M10.5 13.2L7.8 15.9L10.5 18.6" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
                                <path d="M6.2 10.3C6.6 7.9 8.6 6.2 11 6.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" opacity="0.95"/>
                                <path d="M17.8 13.7C17.4 16.1 15.4 17.8 13 17.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" opacity="0.95"/>
                            </svg>
                        </span>

                        <strong id="planningSavingsTotal">0,00 €</strong>
                    </div>

                    <em class="planning-kpi-subtitle">Monthly obligations</em>

                    <div class="planning-kpi-progress">
                        <span id="planningSavingsProgress" style="width: 0%"></span>
                    </div>

                    <small id="planningSavingsMeta">No payments yet</small>
                </article>

                <article class="planning-kpi-card planning-kpi-purple">
                    <p class="planning-kpi-title">Remaining forecast</p>

                    <div class="planning-kpi-main">
                        <span class="planning-kpi-icon" aria-hidden="true">
                            <svg viewBox="0 0 24 24" fill="none">
                                <path d="M8.3 8.8V7.7C8.3 6.1 9.6 4.8 11.2 4.8H12.8C14.4 4.8 15.7 6.1 15.7 7.7V8.8" stroke="currentColor" stroke-width="1.95" stroke-linecap="round"/>
                                <rect x="4.8" y="8.8" width="14.4" height="10.2" rx="3" stroke="currentColor" stroke-width="1.95"/>
                                <path d="M4.8 12.3H19.2" stroke="currentColor" stroke-width="1.95" opacity="0.28"/>
                                <path d="M10.1 12.3H13.9" stroke="currentColor" stroke-width="1.95" stroke-linecap="round"/>
                            </svg>
                        </span>

                        <strong id="planningRecurringTotal">0,00 €</strong>
                    </div>

                    <em class="planning-kpi-subtitle">If the plan stays the same</em>

                    <div class="planning-mini-line"></div>
                </article>
            </div>
        </div>

        <!-- BLOCK 3 — MAIN GRID -->
        <div class="planning-main-grid">

            <section class="card planning-goals-card">
                <div class="card-header card-header-row">
                    <h2>My financial goals</h2>

                    <div class="planning-card-actions">
                        <button type="button" class="dashboard-link-btn" data-planning-open-list="goals">
                            All goals
                        </button>

                        <button type="button" class="planning-add-mini-btn" data-planning-open-tab="goalsTab">
                            + Add
                        </button>
                    </div>
                </div>

                <ul id="goalList" class="transaction-list planning-goal-list"></ul>

                <button type="button" class="planning-add-row" data-planning-open-tab="goalsTab">
                    <span>+</span>

                    <div>
                        <strong>Add new goal</strong>
                        <p>Plan and achieve more</p>
                    </div>

                    <b>›</b>
                </button>
            </section>

            <section class="card planning-budget-card">
                <div class="card-header card-header-row">
                    <h2>Budget by category</h2>

                    <div class="planning-card-actions">
                        <button type="button" class="dashboard-link-btn" data-planning-open-list="budgets">
                            All categories
                        </button>

                        <button type="button" class="planning-add-mini-btn" data-planning-open-tab="budgetsTab">
                            + Add
                        </button>
                    </div>
                </div>

                <div class="planning-budget-layout">
                    <ul id="budgetLimitList" class="transaction-list planning-budget-list"></ul>
                </div>
                
            </section>
        </div>

        <!-- BLOCK 4 — WORK GRID -->
        <div class="planning-work-grid">

            <section class="card planning-calendar-card">
                <div class="card-header card-header-row">
                    <h2>Payment calendar</h2>

                    <div class="planning-card-actions">
                        <button type="button" class="dashboard-link-btn" data-planning-open-list="recurring">
                            All payments
                        </button>

                        <button type="button" class="planning-add-mini-btn" data-planning-open-tab="recurringTab">
                            + Add
                        </button>
                    </div>
                </div>

                <ul id="recurringPaymentList" class="transaction-list planning-payment-list"></ul>
            </section>

                        <div class="planning-right-stack">
                <section class="card planning-result-card">
                    <div class="card-header card-header-row">
                        <h2>Monthly result</h2>
                    </div>
                
                    <div class="planning-month-summary-grid">
                        <article class="planning-month-summary-item planning-summary-next">
                            <span class="planning-month-summary-icon" aria-hidden="true">🗓️</span>
                
                            <div class="planning-month-summary-text">
                                <small>Next payment</small>
                                <strong id="planningNextPaymentInfo">no payments</strong>
                            </div>
                        </article>
                
                        <article class="planning-month-summary-item planning-summary-days">
                            <span class="planning-month-summary-icon" aria-hidden="true">⏳</span>
                
                            <div class="planning-month-summary-text">
                                <small>Until month end</small>
                                <strong id="planningDaysLeftInfo">0 days</strong>
                            </div>
                        </article>
                
                        <article class="planning-month-summary-item planning-summary-balance">
                            <span class="planning-month-summary-icon" aria-hidden="true">💶</span>
                
                            <div class="planning-month-summary-text">
                                <small>Remaining after payments</small>
                                <strong id="planningFinalBalanceInfo">0,00 €</strong>
                            </div>
                        </article>
                    </div>
                </section>

                <div id="planningQuickAddRightSlot" class="planning-quick-add-right-slot"></div>
            </div>
        </div>

        <!-- BLOCK 5 — QUICK ADD -->
        <div id="planningQuickAddDefaultSlot" class="planning-quick-add-default-slot">
            <section class="card planning-quick-add-card">
                <div class="card-header card-header-row">
                    <h2>Quick add</h2>
                    <span class="planning-card-badge">Click to open the form</span>
                </div>
    
                <div class="planning-quick-actions">
                    <button type="button" class="planning-quick-action planning-quick-budget" data-planning-open-tab="budgetsTab">
                        <span>◔</span>
                        <strong>Budget</strong>
                        <small>Category limit</small>
                    </button>
    
                    <button type="button" class="planning-quick-action planning-quick-goal" data-planning-open-tab="goalsTab">
                        <span>◎</span>
                        <strong>Goal</strong>
                        <small>Savings and progress</small>
                    </button>
    
                    <button type="button" class="planning-quick-action planning-quick-recurring" data-planning-open-tab="recurringTab">
                        <span>↻</span>
                        <strong>Recurring payment</strong>
                        <small>Subscriptions and payments</small>
                    </button>
                </div>
            </section>
        </div>

        <!-- BLOCK 6 — LIST MODAL -->

        <!-- BLOCK 6 — LIST MODAL -->
        <div class="planning-list-overlay" id="planningListOverlay">
            <div class="card planning-list-modal" role="dialog" aria-modal="true" aria-labelledby="planningListTitle">
                <div class="card-header card-header-row planning-modal-header">
                    <div>
                        <h2 id="planningListTitle">List</h2>
                        <p id="planningListSubtitle">View planning data</p>
                    </div>

                    <button type="button" class="planning-modal-close" id="planningListCloseBtn" aria-label="Close list">
                        ×
                    </button>
                </div>

                <div id="planningListContent" class="planning-list-content"></div>

                <div class="planning-list-footer">
                    <button type="button" id="planningListAddBtn" class="planning-primary-btn">
                        Add
                    </button>
                </div>
            </div>
        </div>

        <!-- BLOCK 7 — FORM MODAL -->
        <div class="planning-form-overlay" id="planningFormOverlay">
            <div class="card planning-main-card planning-forms-card" role="dialog" aria-modal="true" aria-labelledby="planningFormTitle">
                <div class="card-header card-header-row planning-modal-header">
                    <div>
                        <h2 id="planningFormTitle">Quick add</h2>
                        <p>Choose the record type and fill in the required fields.</p>
                    </div>

                    <button type="button" class="planning-modal-close" id="planningFormCloseBtn" aria-label="Close form">
                        ×
                    </button>
                </div>

                <div class="planning-tabs">
                    <button type="button" class="planning-tab-btn active" data-planning-tab="budgetsTab">
                        Budgets
                    </button>

                    <button type="button" class="planning-tab-btn" data-planning-tab="goalsTab">
                        Goals
                    </button>

                    <button type="button" class="planning-tab-btn" data-planning-tab="recurringTab">
                        Recurring
                    </button>
                </div>

                <div class="planning-tab-contents">

                    <div id="budgetsTab" class="planning-tab-content active-planning-tab">
                        <form id="budgetLimitForm" class="transaction-form planning-inline-form">
                    
                            <!-- FIELD 1 — BUDGET CATEGORY -->
                            <div class="planning-field">
                                <label for="budgetCategory" class="planning-field-label">
                                    Budget category
                                </label>
                    
                                <input type="hidden" id="budgetCategory" value="">
                    
                                <div class="budget-category-picker" id="budgetCategoryPicker">
                                    <button type="button" class="budget-category-selected" id="budgetCategorySelected">
                                        <span class="budget-category-selected-icon">🍔</span>
                                        <span class="budget-category-selected-label">Choose category</span>
                                        <span class="budget-category-selected-arrow">⌄</span>
                                    </button>
                    
                                    <div class="budget-category-menu" id="budgetCategoryMenu">
                                        ${renderBudgetCategoryCustomOptions()}
                                    </div>
                                </div>
                            </div>
                    
                            <!-- FIELD 2 — BUDGET LIMIT -->
                            <div class="planning-field">
                                <label for="budgetLimitAmount" class="planning-field-label">
                                    Amount limit
                                </label>
                    
                                <input
                                    type="number"
                                    id="budgetLimitAmount"
                                    min="0.01"
                                    max="100000000"
                                    step="0.01"
                                    placeholder="Amount"
                                    required
                                >
                            </div>
                    
                            <button type="submit">Add budget limit</button>
                        </form>
                    </div>

                    
                    <!-- GOALS FORM -->
                    <div id="goalsTab" class="planning-tab-content">
                        <form id="goalForm" class="transaction-form planning-inline-form">
                    
                            <!-- FIELD 1 — GOAL NAME -->
                            <div class="planning-field">
                                <label for="goalName" class="planning-field-label">
                                    Goal name
                                </label>
                    
                                <input
                                    type="text"
                                    id="goalName"
                                    placeholder="Goal"
                                    required
                                >
                            </div>
                    
                            
                            <!-- FIELD 2 — GOAL THEME -->
                            <div class="planning-field">
                                <label for="goalTheme" class="planning-field-label">
                                    Goal icon
                                </label>
                            
                                <input type="hidden" id="goalTheme" value="money">
                            
                                <div class="goal-theme-picker" id="goalThemePicker">
                                    <button type="button" class="goal-theme-selected" id="goalThemeSelected">
                                        <span class="goal-theme-selected-icon">💶</span>
                                        <span class="goal-theme-selected-label">Money</span>
                                        <span class="goal-theme-selected-arrow">⌄</span>
                                    </button>
                            
                                    <div class="goal-theme-menu" id="goalThemeMenu">
                                        ${renderGoalThemeCustomOptions()}
                                    </div>
                                </div>
                            </div>
                    
                            <!-- FIELD 3 — TARGET AMOUNT -->
                            <div class="planning-field">
                                <label for="targetAmount" class="planning-field-label">
                                    Target amount
                                </label>
                    
                                <input
                                    type="number"
                                    id="targetAmount"
                                    min="0.01"
                                    max="100000000"
                                    step="0.01"
                                    placeholder="Amount"
                                    required
                                >
                            </div>
                    
                            <!-- FIELD 4 — CURRENT AMOUNT -->
                            <div class="planning-field">
                                <label for="currentAmount" class="planning-field-label">
                                    Already saved
                                </label>
                    
                                <input
                                    type="number"
                                    id="currentAmount"
                                    min="0"
                                    max="100000000"
                                    step="0.01"
                                    placeholder="How much has already been saved for the goal"
                                >
                            </div>
                    
                            <button type="submit">Add goal</button>
                        </form>
                    </div>

                    <div id="recurringTab" class="planning-tab-content">
                        <form id="recurringPaymentForm" class="transaction-form planning-inline-form recurring-form-grid">
                    
                            <!-- FIELD 1 — PAYMENT TITLE -->
                            <div class="planning-field planning-recurring-title-field">
                                <label for="paymentTitle" class="planning-field-label">
                                    Payment name
                                </label>
                    
                                <input
                                    type="text"
                                    id="paymentTitle"
                                    placeholder="Name"
                                    required
                                >
                            </div>
                    
                            <!-- FIELD 2 — PAYMENT AMOUNT -->
                            <div class="planning-field planning-recurring-amount-field">
                                <label for="paymentAmount" class="planning-field-label">
                                    Payment amount
                                </label>
                    
                                <input
                                    type="number"
                                    id="paymentAmount"
                                    min="0.01"
                                    max="100000000"
                                    step="0.01"
                                    placeholder="Amount"
                                    required
                                >
                            </div>
                    
                            <!-- FIELD 3 — PAYMENT CATEGORY -->
                            <div class="planning-field planning-recurring-category-field">
                                <label for="paymentCategory" class="planning-field-label">
                                    Expense category
                                </label>
                            
                                <input type="hidden" id="paymentCategory" value="">
                            
                                <div class="payment-category-picker" id="paymentCategoryPicker">
                                    <button type="button" class="payment-category-selected" id="paymentCategorySelected">
                                        <span class="payment-category-selected-icon">🍔</span>
                                        <span class="payment-category-selected-label">Choose category</span>
                                        <span class="payment-category-selected-arrow">⌄</span>
                                    </button>
                            
                                    <div class="payment-category-menu" id="paymentCategoryMenu">
                                        ${renderPaymentCategoryCustomOptions()}
                                    </div>
                                </div>
                            </div>
                    
                            <!-- FIELD 4 — PAYMENT ACCOUNT -->
                            <div class="planning-field planning-recurring-account-field">
                                <label for="paymentAccountType" class="planning-field-label">
                                    Debit account
                                </label>
                            
                                <input type="hidden" id="paymentAccountType" value="">
                            
                                <div class="payment-account-picker" id="paymentAccountPicker">
                                    <button type="button" class="payment-account-selected" id="paymentAccountSelected">
                                        <span class="payment-account-selected-icon">💳</span>
                                        <span class="payment-account-selected-label">Choose account</span>
                                        <span class="payment-account-selected-arrow">⌄</span>
                                    </button>
                            
                                    <div class="payment-account-menu" id="paymentAccountMenu"></div>
                                </div>
                            </div>
                    
                            <!-- FIELD 5 — PAYMENT FREQUENCY -->
                            <div class="planning-field planning-recurring-frequency-field">
                                <label for="paymentFrequency" class="planning-field-label">
                                    Repeats
                                </label>
                    
                                <select id="paymentFrequency" required>
                                    <option value="DAILY">Daily</option>
                                    <option value="WEEKLY">Weekly</option>
                                    <option value="MONTHLY" selected>Monthly</option>
                                </select>
                            </div>
                    
                            <!-- FIELD 6 — PAYMENT START DATE -->
                            <div class="planning-field planning-recurring-date-field">
                                <label for="paymentStartDate" class="planning-field-label">
                                    First payment date
                                </label>
                    
                                <input
                                    type="date"
                                    id="paymentStartDate"
                                    required
                                >
                            </div>
                    
                            <button type="submit">
                                ${escapeHTML(planningT("Add recurring payment"))}
                            </button>
                        </form>
                    </div>

                </div>
            </div>
        </div>
    `;

    bindPlanningPageEvents();
    bindGoalThemePicker();
    bindBudgetCategoryPicker();
    bindPaymentCategoryPicker();
    bindPaymentAccountPicker();
    syncPlanningMonthInputs();
    applyPlanningLanguage();
}


// ==================================================
// BLOCK 4.1 — QUICK ADD PLACEMENT
// Moves "Quick add" under "Monthly result",
// when there are 2 or more recurring payments.
// ==================================================

function syncPlanningQuickAddPlacement() {
    const quickAddCard = document.querySelector(".planning-quick-add-card");
    const defaultSlot = getPlanningElement("planningQuickAddDefaultSlot");
    const rightSlot = getPlanningElement("planningQuickAddRightSlot");
    const workGrid = document.querySelector(".planning-work-grid");

    if (!quickAddCard || !defaultSlot || !rightSlot) {
        return;
    }

    const shouldMoveRight = planningRecurringCache.length >= 2;
    const targetSlot = shouldMoveRight ? rightSlot : defaultSlot;

    if (quickAddCard.parentElement !== targetSlot) {
        targetSlot.appendChild(quickAddCard);
    }

    quickAddCard.classList.toggle("planning-quick-add-card-compact", shouldMoveRight);

    if (workGrid) {
        workGrid.classList.toggle("has-quick-add-right", shouldMoveRight);
    }
}

// ==================================================
// BLOCK 4 — BASIC HELPERS
// ==================================================

function setPlanningText(id, value) {
    const element = getPlanningElement(id);

    if (element) {
        element.textContent = planningT(value);
    }
}

function setPlanningClass(id, className) {
    const element = getPlanningElement(id);

    if (element) {
        element.className = className;
    }
}

function getPlanningMoneySizeClass(value) {
    const text = String(value || "").trim();
    const plainTextLength = text.replace(/\s/g, "").length;

    if (plainTextLength >= 20) {
        return "planning-money-micro";
    }

    if (plainTextLength >= 17) {
        return "planning-money-compact";
    }

    if (plainTextLength >= 13) {
        return "planning-money-long";
    }

    return "planning-money-normal";
}

function setPlanningMoneyValue(id, value, amountClass = "") {
    const element = getPlanningElement(id);

    if (!element) return;

    const text = String(value || "");
    const sizeClass = getPlanningMoneySizeClass(text);
    const classNames = [amountClass, sizeClass].filter(Boolean);

    element.textContent = text;
    element.title = text;
    element.className = classNames.join(" ");
}

function setPlanningProgress(id, value) {
    const element = getPlanningElement(id);

    if (element) {
        element.style.width = `${clampPercent(value)}%`;
    }
}

function setSubmitLoading(form, isLoading, loadingText) {
    const button = form?.querySelector("button[type='submit']");

    if (!button) return;

    if (!button.dataset.defaultText) {
        button.dataset.defaultText = button.textContent.trim();
    }

    button.disabled = isLoading;
    button.textContent = isLoading ? loadingText : button.dataset.defaultText;
}

async function readResponseMessage(response) {
    try {
        return await response.text();
    } catch (error) {
        return "";
    }
}

function getRecurringPaymentDialogIcon(category) {
    const normalized = String(category || "").trim().toUpperCase();

    const icons = {
        FOOD: "🛒",
        GROCERIES: "🛒",
        TRANSPORT: "🚗",
        HEALTH: "💊",
        HEALTHCARE: "💊",
        ENTERTAINMENT: "🎬",
        SHOPPING: "🛍️",
        HOUSING: "🏠",
        RENT: "🏠",
        UTILITIES: "💡",
        EDUCATION: "📚",
        FAMILY: "👨‍👩‍👧",
        SAVINGS: "🏦",
        SUBSCRIPTIONS: "🔁",
        OTHER: "💼"
    };

    return icons[normalized] || "💳";
}

function clampPercent(value) {
    const number = Number(value);

    if (Number.isNaN(number)) return 0;

    return Math.max(0, Math.min(number, 100));
}

function getPlanningMonthValue() {
    return `${selectedPlanningYear}-${String(selectedPlanningMonth).padStart(2, "0")}`;
}

function getPlanningMonthLabel(month = selectedPlanningMonth, year = selectedPlanningYear) {
    const monthNames = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ];

    const monthName = monthNames[Number(month) - 1] || "Month";

    return `${planningT(monthName)} ${year}`;
}

function getDaysLeftInSelectedMonth() {
    const today = new Date();

    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth() + 1;

    const selectedYear = Number(selectedPlanningYear);
    const selectedMonth = Number(selectedPlanningMonth);

    const lastDayOfSelectedMonth = new Date(
        selectedYear,
        selectedMonth,
        0
    );

    const daysInSelectedMonth = lastDayOfSelectedMonth.getDate();

    const isCurrentMonth =
        currentYear === selectedYear &&
        currentMonth === selectedMonth;

    const isPastMonth =
        selectedYear < currentYear ||
        (selectedYear === currentYear && selectedMonth < currentMonth);

    if (isPastMonth) {
        return 0;
    }

    if (!isCurrentMonth) {
        return daysInSelectedMonth;
    }

    // Count inclusively: if today is May 31,
    // then there is still 1 day left because today has not ended yet.
    return Math.max(1, daysInSelectedMonth - today.getDate() + 1);
}

function getRussianDayWord(days) {
    const lastDigit = days % 10;
    const lastTwoDigits = days % 100;

    if (lastDigit === 1 && lastTwoDigits !== 11) {
        return planningT("day");
    }

    if ([2, 3, 4].includes(lastDigit) && ![12, 13, 14].includes(lastTwoDigits)) {
        return planningT("days");
    }

    return planningT("days");
}

// ==================================================
// BLOCK 5 — PAGE EVENTS
// ==================================================

function bindPlanningPageEvents() {
    // Top buttons and quick actions: open the selected tab.
    // If the user previously edited a record, reset the form
    // before creating a new one.
    document.querySelectorAll("[data-planning-open-tab]").forEach(button => {
        button.addEventListener("click", function () {
            const tabId = button.dataset.planningOpenTab;

            resetFormStateBeforeCreate(tabId);
            openPlanningTab(tabId);
        });
    });

    // Buttons for all goals, categories and payments.
    document.querySelectorAll("[data-planning-open-list]").forEach(button => {
        button.addEventListener("click", function () {
            openPlanningList(button.dataset.planningOpenList);
        });
    });

    // Tabs inside the modal window.
    // Do not reset forms here because the user may switch
    // tabs accidentally and lose typed data.
    document.querySelectorAll(".planning-tab-btn").forEach(button => {
        button.addEventListener("click", function () {
            openPlanningTab(button.dataset.planningTab);
        });
    });

    getPlanningElement("planningFormCloseBtn")?.addEventListener("click", function () {
        closePlanningModal();
    });

    getPlanningElement("planningListCloseBtn")?.addEventListener("click", function () {
        closePlanningList();
    });

    getPlanningElement("planningFormOverlay")?.addEventListener("click", function (event) {
        if (event.target === event.currentTarget) {
            closePlanningModal();
        }
    });

    getPlanningElement("planningListOverlay")?.addEventListener("click", function (event) {
        if (event.target === event.currentTarget) {
            closePlanningList();
        }
    });


    getBudgetLimitForm()?.addEventListener("submit", handleBudgetLimitSubmit);
    getGoalForm()?.addEventListener("submit", handleGoalSubmit);
    getRecurringPaymentForm()?.addEventListener("submit", handleRecurringPaymentSubmit);

}

function resetFormStateBeforeCreate(tabId) {
    if (tabId === "goalsTab") {
        resetGoalFormState();
        return;
    }

    if (tabId === "budgetsTab") {
        resetBudgetFormState();
        return;
    }

    if (tabId === "recurringTab") {
        resetRecurringFormState();
    }
}


// ==================================================
// BLOCK 6 — MONTH HELPERS
// ==================================================


function syncPlanningMonthInputs() {
    const budgetMonthInput = getBudgetMonthInput();
    const budgetYearInput = getBudgetYearInput();
    const paymentStartDateInput = getPaymentStartDateInput();

    if (budgetMonthInput && !budgetMonthInput.value) {
        budgetMonthInput.value = selectedPlanningMonth;
    }

    if (budgetYearInput && !budgetYearInput.value) {
        budgetYearInput.value = selectedPlanningYear;
    }

    if (paymentStartDateInput && !paymentStartDateInput.value) {
        paymentStartDateInput.value = getTodayDate();
    }
}

function resetBudgetFormState() {
    const budgetForm = getBudgetLimitForm();

    editingBudgetLimitId = null;
    budgetForm?.reset();

    setBudgetCategoryValue("");

    const submitButton = budgetForm?.querySelector("button[type='submit']");

    if (submitButton) {
        submitButton.textContent = planningT("Add budget limit");
        delete submitButton.dataset.defaultText;
    }
}

function setPlanningMonth(month, year) {
    selectedPlanningMonth = Number(month);
    selectedPlanningYear = Number(year);

    const budgetMonthInput = getBudgetMonthInput();
    const budgetYearInput = getBudgetYearInput();

    if (budgetMonthInput) budgetMonthInput.value = selectedPlanningMonth;
    if (budgetYearInput) budgetYearInput.value = selectedPlanningYear;
}


// ==================================================
// BLOCK 7 — MODALS / TABS
// ==================================================

function openPlanningTab(tabId) {
    const overlay = getPlanningElement("planningFormOverlay");
    const modalCard = document.querySelector(".planning-forms-card");

    if (!tabId) return;

    overlay?.classList.add("is-open");
    document.body.classList.add("planning-modal-open");

    if (modalCard) {
        modalCard.classList.toggle("planning-forms-card-wide", tabId === "recurringTab");
    }

    document.querySelectorAll(".planning-tab-btn").forEach(button => {
        button.classList.toggle("active", button.dataset.planningTab === tabId);
    });

    document.querySelectorAll(".planning-tab-content").forEach(content => {
        content.classList.toggle("active-planning-tab", content.id === tabId);
    });

    const title = getPlanningElement("planningFormTitle");

    if (title) {
        if (tabId === "budgetsTab") title.textContent = planningT("Add budget");
        if (tabId === "goalsTab") title.textContent = planningT("Add goal");
        if (tabId === "recurringTab") title.textContent = planningT("Add recurring payment");
    }

    setTimeout(function () {
        const activeTab = document.getElementById(tabId);
        const firstField = activeTab?.querySelector("input, select, textarea");

        if (firstField) {
            firstField.focus();
        }
    }, 80);
}

function closePlanningModal(event) {
    if (event && event.target !== event.currentTarget) return;

    getPlanningElement("planningFormOverlay")?.classList.remove("is-open");
    document.body.classList.remove("planning-modal-open");
}

function openPlanningList(type) {
    const overlay = getPlanningElement("planningListOverlay");
    const title = getPlanningElement("planningListTitle");
    const subtitle = getPlanningElement("planningListSubtitle");
    const content = getPlanningElement("planningListContent");
    const addButton = getPlanningElement("planningListAddBtn");

    if (!overlay || !title || !subtitle || !content || !addButton) return;

    const configs = {
        goals: {
            title: planningT("All goals"),
            subtitle: planningT("Your savings and progress for each goal"),
            addText: planningT("+ Add goal"),
            tab: "goalsTab"
        },
        budgets: {
            title: planningT("All budget categories"),
            subtitle: `${planningT("Limits and expenses for")} ${getPlanningMonthLabel()}`,
            addText: planningT("+ Add budget"),
            tab: "budgetsTab"
        },
        recurring: {
            title: planningT("All recurring payments"),
            subtitle: planningT("Subscriptions, obligations and recurring payments"),
            addText: planningT("+ Add payment"),
            tab: "recurringTab"
        }
    };

    const config = configs[type];

    if (!config) return;

    title.textContent = config.title;
    subtitle.textContent = config.subtitle;
    addButton.textContent = config.addText;

    addButton.onclick = function () {
        closePlanningList();
        openPlanningTab(config.tab);
    };

    if (type === "goals") {
        content.innerHTML = planningGoalsCache.length
            ? planningGoalsCache.map((goal, index) => {
                const target = Number(goal.targetAmount || 0);
                const current = Number(goal.currentAmount || 0);
                const progress = target > 0 ? clampPercent((current / target) * 100) : 0;
                const theme = getGoalTheme(goal, index);

                return `
                <article 
                    class="planning-list-row"
                    style="--goal-color:${theme.color}; --goal-soft:${theme.soft};"
                >
                    <span class="planning-list-icon planning-list-goal-icon">
                        ${theme.icon}
                    </span>

                    <div>
                        <strong>${escapeHTML(safeText(goal.name, planningT("Financial goal")))}</strong>
                        <p>${formatMoney(current)} ${planningT("of")} ${formatMoney(target)}</p>
                        <i><b style="width:${progress}%"></b></i>
                    </div>

                    <em>${progress.toFixed(0)}%</em>
                </article>
            `;
            }).join("")
            : renderPlanningListEmpty("No financial goals yet");
    }

    if (type === "budgets") {
        content.innerHTML = planningBudgetsCache.length
            ? planningBudgetsCache.map((budget, index) => {
                const category = normalizeCategory(budget.category);
                const limit = Number(budget.limitAmount || 0);
                const spent = Number(budget.spent || 0);
                const progress = limit > 0 ? clampPercent((spent / limit) * 100) : 0;

                return `
                    <article class="planning-list-row" style="--budget-color:${planningBudgetColors[index % planningBudgetColors.length]}">
                        <span class="planning-list-icon">${getCategoryIcon(category)}</span>

                        <div>
                            <strong>${planningT(getCategoryLabel(category))}</strong>
                            <p>${formatMoney(spent)} ${planningT("of")} ${formatMoney(limit)}</p>
                            <i><b style="width:${progress}%"></b></i>
                        </div>

                        <em>${progress.toFixed(0)}%</em>
                    </article>
                `;
            }).join("")
            : renderPlanningListEmpty("No budgets for the selected month yet");
    }

    if (type === "recurring") {
        content.innerHTML = planningRecurringCache.length
            ? planningRecurringCache.map(payment => {
                const category = normalizeCategory(payment.category);
                const accountType = payment.accountType != null ? String(payment.accountType) : "";
                const accountLabel = getPlanningWalletLabelByAccountType(accountType);
                const amountClass = payment.type === "EXPENSE" ? "expense-amount" : "income-amount";
                const amountPrefix = payment.type === "EXPENSE" ? "-" : "+";
                const nextDate = getNextPaymentDate(payment);
                const walletMissing = isRecurringPaymentWalletMissing(payment);

                return `
                    <article class="planning-list-row">
                        <span class="planning-list-icon">${getCategoryIcon(category)}</span>

                        <div>
                            <strong>${escapeHTML(safeText(payment.title, planningT("Recurring payment")))}</strong>
                            <p>
                                ${planningT(getCategoryLabel(category))} · ${escapeHTML(accountLabel)} · ${getPaymentFrequencyLabel(payment.frequency)}
                                ${nextDate ? ` · ${formatDisplayDate(formatDateForApi(nextDate))}` : ""}
                            </p>
                            
                            ${walletMissing ? `
                                <small class="planning-list-warning">
                                    ⚠️ ${planningT("The account was deleted. Choose a new account.")}
                                </small>
                            ` : ""}
                        </div>

                        <em class="${amountClass}">${amountPrefix}${formatMoney(payment.amount)}</em>
                    </article>
                `;
            }).join("")
            : renderPlanningListEmpty("No recurring payments yet");
    }

    overlay.classList.add("is-open");
    document.body.classList.add("planning-modal-open");
}

function closePlanningList(event) {
    if (event && event.target !== event.currentTarget) return;

    getPlanningElement("planningListOverlay")?.classList.remove("is-open");
    document.body.classList.remove("planning-modal-open");
}


// ==================================================
// BLOCK 8 — EMPTY STATES
// ==================================================

function renderPlanningEmptyRow(list, text) {
    if (!list) return;

    list.innerHTML = `
        <li class="planning-empty-row">
            <span>+</span>

            <div>
                <strong>${escapeHTML(planningT(text))}</strong>
                <small>${escapeHTML(planningT("Add data using the quick actions below."))}</small>
            </div>
        </li>
    `;
}

function renderPlanningListEmpty(text) {
    return `
        <div class="planning-list-empty">
            <span>+</span>
            <strong>${escapeHTML(planningT(text))}</strong>
            <p>${escapeHTML(planningT("Add a record and it will appear here."))}</p>
        </div>
    `;
}

// ==================================================
// BLOCK 9 — DATE / RECURRING HELPERS
// ==================================================

function addDays(date, days) {
    const nextDate = new Date(date);
    nextDate.setDate(nextDate.getDate() + days);

    return nextDate;
}

function addMonths(date, months, preferredDay = null) {
    const sourceDate = new Date(date);

    if (Number.isNaN(sourceDate.getTime())) {
        return new Date(date);
    }

    const anchorDay = Number(preferredDay || sourceDate.getDate());
    const targetYear = sourceDate.getFullYear();
    const targetMonthIndex = sourceDate.getMonth() + months;

    const firstDayOfTargetMonth = new Date(targetYear, targetMonthIndex, 1);
    const lastDayOfTargetMonth = new Date(
        firstDayOfTargetMonth.getFullYear(),
        firstDayOfTargetMonth.getMonth() + 1,
        0
    ).getDate();

    const safeDay = Math.min(anchorDay, lastDayOfTargetMonth);

    return new Date(
        firstDayOfTargetMonth.getFullYear(),
        firstDayOfTargetMonth.getMonth(),
        safeDay
    );
}

function getSelectedMonthBounds() {
    const start = new Date(selectedPlanningYear, selectedPlanningMonth - 1, 1);
    const end = new Date(selectedPlanningYear, selectedPlanningMonth, 0);

    return { start, end };
}

function getRecurringAnchorDay(payment) {
    const startDate = new Date(payment?.startDate);

    if (Number.isNaN(startDate.getTime())) {
        return 1;
    }

    return startDate.getDate();
}

function advanceRecurringDate(date, frequency, preferredDay = null) {
    if (frequency === "DAILY") return addDays(date, 1);
    if (frequency === "WEEKLY") return addDays(date, 7);

    return addMonths(date, 1, preferredDay);
}

function formatDateForApi(date) {
    if (!date) return "";

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function getPaymentFrequencyLabel(frequency) {
    if (frequency === "DAILY") return planningT("daily");
    if (frequency === "WEEKLY") return planningT("weekly");
    if (frequency === "MONTHLY") return planningT("monthly");

    return planningT(safeText(frequency, "regularly"));
}

function countRecurringOccurrencesInSelectedMonth(payment) {
    if (!payment.startDate) return 0;

    const { start, end } = getSelectedMonthBounds();
    const anchorDay = getRecurringAnchorDay(payment);

    let currentDate = new Date(payment.startDate);
    let count = 0;

    if (Number.isNaN(currentDate.getTime())) return 0;

    while (currentDate < start) {
        currentDate = advanceRecurringDate(currentDate, payment.frequency, anchorDay);
    }

    while (currentDate <= end) {
        count += 1;
        currentDate = advanceRecurringDate(currentDate, payment.frequency, anchorDay);
    }

    return count;
}

function getRemainingRecurringAmountInSelectedMonth(payment) {
    const amount = Number(payment.amount || 0);
    const type = String(payment.type || "").toUpperCase();

    if (type !== "EXPENSE" || !payment.startDate) return 0;

    const { start, end } = getSelectedMonthBounds();
    const anchorDay = getRecurringAnchorDay(payment);

    const today = new Date(getTodayDate());
    today.setHours(0, 0, 0, 0);

    const selectedYear = Number(selectedPlanningYear);
    const selectedMonth = Number(selectedPlanningMonth);

    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth() + 1;

    const isPastMonth =
        selectedYear < currentYear ||
        (selectedYear === currentYear && selectedMonth < currentMonth);

    const isCurrentMonth =
        selectedYear === currentYear &&
        selectedMonth === currentMonth;

    if (isPastMonth) {
        return 0;
    }

    const forecastStart = isCurrentMonth
        ? today
        : start;

    let currentDate = new Date(payment.startDate);
    currentDate.setHours(0, 0, 0, 0);

    if (Number.isNaN(currentDate.getTime())) return 0;

    if (payment.lastProcessedDate) {
        const lastProcessedDate = new Date(payment.lastProcessedDate);
        lastProcessedDate.setHours(0, 0, 0, 0);

        if (!Number.isNaN(lastProcessedDate.getTime())) {
            while (currentDate <= lastProcessedDate) {
                currentDate = advanceRecurringDate(
                    currentDate,
                    payment.frequency,
                    anchorDay
                );
            }
        }
    }

    while (currentDate < forecastStart) {
        currentDate = advanceRecurringDate(
            currentDate,
            payment.frequency,
            anchorDay
        );
    }

    let total = 0;

    while (currentDate <= end) {
        total += amount;

        currentDate = advanceRecurringDate(
            currentDate,
            payment.frequency,
            anchorDay
        );
    }

    return total;
}

function getNextPaymentDate(payment, fromDate = new Date(getTodayDate())) {
    if (!payment.startDate) return null;

    const anchorDay = getRecurringAnchorDay(payment);
    let nextDate = new Date(payment.lastProcessedDate || payment.startDate);

    if (Number.isNaN(nextDate.getTime())) return null;

    if (payment.lastProcessedDate) {
        nextDate = advanceRecurringDate(nextDate, payment.frequency, anchorDay);
    }

    while (nextDate < fromDate) {
        nextDate = advanceRecurringDate(nextDate, payment.frequency, anchorDay);
    }

    return nextDate;
}

function getNextRecurringPayment() {
    return getActiveRecurringPaymentsForForecast()
        .map(item => ({
            ...item,
            nextDate: getNextPaymentDate(item)
        }))
        .filter(item => item.nextDate)
        .sort((a, b) => a.nextDate - b.nextDate)[0] || null;
}


// ==================================================
// BLOCK 10 — TOTALS / OVERVIEW
// ==================================================

function getSelectedMonthTransactions() {
    return planningTransactionsCache.filter(item => {
        const [year, month] = String(item.date || "").split("-").map(Number);

        return year === Number(selectedPlanningYear)
            && month === Number(selectedPlanningMonth);
    });
}

function getMonthlyRecurringAmount(payment) {
    const amount = Number(payment.amount || 0);
    const type = String(payment.type || "").toUpperCase();

    if (type !== "EXPENSE") return 0;

    return amount * countRecurringOccurrencesInSelectedMonth(payment);
}

function getPlanningTotals() {
    const monthTransactions = getSelectedMonthTransactions();

    const income = monthTransactions
        .filter(item => item.type === "INCOME")
        .reduce((sum, item) => sum + Number(item.amount || 0), 0);

    const expenses = monthTransactions
        .filter(item => item.type === "EXPENSE")
        .reduce((sum, item) => sum + Number(item.amount || 0), 0);

    const budgetTotal = planningBudgetsCache.reduce((sum, item) => {
        return sum + Number(item.limitAmount || 0);
    }, 0);

    const budgetSpent = planningBudgetsCache.reduce((sum, item) => {
        return sum + Number(item.spent || 0);
    }, 0);

    /*
        Important:
        For the forecast, count all recurring expenses
        stored in planningRecurringCache.

        Do not use getActiveRecurringPaymentsForForecast(),
        because it may remove a payment from the calculation
        if the wallet does not match by accountType.
    */
    const recurringPaymentsForForecast = Array.isArray(planningRecurringCache)
        ? planningRecurringCache
        : [];

    const recurringExpense = recurringPaymentsForForecast.reduce((sum, item) => {
        return sum + getMonthlyRecurringAmount(item);
    }, 0);

    const remainingRecurringExpense = recurringPaymentsForForecast.reduce((sum, item) => {
        return sum + getRemainingRecurringAmountInSelectedMonth(item);
    }, 0);

    const goalsCurrent = planningGoalsCache.reduce((sum, item) => {
        return sum + Number(item.currentAmount || 0);
    }, 0);

    const goalsTarget = planningGoalsCache.reduce((sum, item) => {
        return sum + Number(item.targetAmount || 0);
    }, 0);

    const totalBalance = Object.values(currentAccountBalances || {}).reduce((sum, value) => {
        return sum + Number(value || 0);
    }, 0);

    const forecast = totalBalance - remainingRecurringExpense;

    const planParts = [];

    if (budgetTotal > 0) {
        planParts.push(100 - clampPercent((budgetSpent / budgetTotal) * 100));
    }

    if (goalsTarget > 0) {
        planParts.push(clampPercent((goalsCurrent / goalsTarget) * 100));
    }

    return {
        totalBalance,
        budgetTotal,
        budgetSpent,
        budgetLeft: budgetTotal - budgetSpent,
        budgetProgress: budgetTotal > 0 ? clampPercent((budgetSpent / budgetTotal) * 100) : 0,
        goalsCurrent,
        goalsTarget,
        goalsProgress: goalsTarget > 0 ? clampPercent((goalsCurrent / goalsTarget) * 100) : 0,
        recurringExpense,
        remainingRecurringExpense,
        income,
        expenses,
        forecast,
        planProgress: planParts.length > 0
            ? planParts.reduce((sum, value) => sum + value, 0) / planParts.length
            : 0
    };
}

function formatPlanningForecastAmount(value) {
    const amount = Number(value || 0);

    if (amount === 0) {
        return formatMoney(0);
    }

    return `${amount > 0 ? "+" : ""}${formatMoney(amount)}`;
}

function getPlanningForecastAmountClass(value) {
    const amount = Number(value || 0);

    if (amount < 0) {
        return "expense-amount";
    }

    if (amount > 0) {
        return "income-amount";
    }

    return "neutral-amount";
}

function updateMonthSummaryCard(totals, nextPayment) {
    const nextPaymentElement = getPlanningElement("planningNextPaymentInfo");
    const daysLeftElement = getPlanningElement("planningDaysLeftInfo");
    const finalBalanceElement = getPlanningElement("planningFinalBalanceInfo");

    if (!nextPaymentElement || !daysLeftElement || !finalBalanceElement) {
        return;
    }

    const daysLeft = getDaysLeftInSelectedMonth();
    const dayWord = getRussianDayWord(daysLeft);

    nextPaymentElement.textContent = nextPayment?.nextDate
        ? formatDisplayDate(formatDateForApi(nextPayment.nextDate))
        : planningT("no payments");

    daysLeftElement.textContent = `${daysLeft} ${dayWord}`;

    finalBalanceElement.textContent = formatPlanningForecastAmount(totals.forecast);
    finalBalanceElement.className = getPlanningForecastAmountClass(totals.forecast);
}

function updateProcessRecurringButtonState() {
    const button = getProcessRecurringBtn();

    if (!button) return;

    const activeRecurringCount = getActiveRecurringPaymentsForForecast().length;
    const totalRecurringCount = planningRecurringCache.length;
    const missingRecurringCount = totalRecurringCount - activeRecurringCount;

    if (totalRecurringCount === 0) {
        button.disabled = true;
        button.textContent = planningT("No recurring payments");
        button.classList.add("is-disabled");
        return;
    }

    if (activeRecurringCount === 0) {
        button.disabled = true;
        button.textContent = planningT("No active payments");
        button.classList.add("is-disabled");
        return;
    }

    button.disabled = false;
    button.classList.remove("is-disabled");

    button.textContent = missingRecurringCount > 0
        ? `${planningT("Process")} ${activeRecurringCount} ${planningT("active")} · ${missingRecurringCount} ${planningT("needs attention")}`
        : `${planningT("Process")} ${activeRecurringCount} ${planningT("active payments")}`;
}


function updatePlanningOverview() {
    const budgetTotalElement = getPlanningElement("planningBudgetTotal");

    if (!budgetTotalElement) return;

    const totals = getPlanningTotals();
    const nextPayment = getNextRecurringPayment();


    setPlanningMoneyValue(
        "planningBudgetTotal",
        formatMoney(totals.totalBalance)
    );

    setPlanningText("planningBudgetSpent", formatMoney(totals.budgetSpent));

    setPlanningText(
        "planningBudgetMeta",
        totals.totalBalance > 0 ? "Available now" : "Add a wallet"
    );

    const activeRecurringCount = getActiveRecurringPaymentsForForecast().length;
    const totalRecurringCount = planningRecurringCache.length;
    const missingRecurringCount = totalRecurringCount - activeRecurringCount;

    setPlanningMoneyValue(
        "planningSavingsTotal",
        formatMoney(totals.recurringExpense)
    );

    setPlanningProgress(
        "planningSavingsProgress",
        activeRecurringCount > 0 ? 76 : 0
    );

    const planningSavingsMeta = getPlanningElement("planningSavingsMeta");

    if (planningSavingsMeta) {
        planningSavingsMeta.textContent = nextPayment
            ? `${planningT("Next payment")}: ${formatDisplayDate(formatDateForApi(nextPayment.nextDate))}`
            : planningT("Next payment: no data");
    }


    setPlanningMoneyValue(
        "planningRecurringTotal",
        formatPlanningForecastAmount(totals.forecast),
        getPlanningForecastAmountClass(totals.forecast)
    );

    setPlanningMoneyValue(
        "planningForecastAmount",
        formatPlanningForecastAmount(totals.forecast),
        getPlanningForecastAmountClass(totals.forecast)
    );


    updateMonthSummaryCard(totals, nextPayment);
    updateProcessRecurringButtonState();
}



// ==================================================
// BLOCK 11 — WALLETS / TRANSACTIONS DATA
// Loads wallets and current user operations
// and keeps only data linked to existing wallets.
// ==================================================

function getPlanningExistingWalletData(wallets = customWalletsCache) {
    const walletList = Array.isArray(wallets) ? wallets : [];

    const walletItems = walletList.map(wallet => {
        const id = wallet.id != null ? String(wallet.id) : "";
        const key = typeof getWalletValue === "function"
            ? String(getWalletValue(wallet.id))
            : id;

        const name = wallet.name != null
            ? String(wallet.name).trim().toLowerCase()
            : "";

        return {
            id,
            key,
            name
        };
    });

    return {
        ids: walletItems.map(wallet => wallet.id).filter(Boolean),
        keys: walletItems.map(wallet => wallet.key).filter(Boolean),
        names: walletItems.map(wallet => wallet.name).filter(Boolean)
    };
}

function isPlanningTransactionFromExistingWallet(transaction, walletData) {
    if (!transaction || !walletData) {
        return false;
    }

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
        ? String(transaction.accountName).trim().toLowerCase()
        : "";

    const walletName = transaction.walletName != null
        ? String(transaction.walletName).trim().toLowerCase()
        : "";

    return (
        walletData.keys.includes(accountType) ||
        walletData.keys.includes(fromAccountType) ||
        walletData.keys.includes(toAccountType) ||
        walletData.ids.includes(walletId) ||
        walletData.names.includes(accountName) ||
        walletData.names.includes(walletName)
    );
}

function isPlanningRecurringFromExistingWallet(payment, walletData) {
    if (!payment || !walletData) {
        return false;
    }

    const accountType = payment.accountType != null
        ? String(payment.accountType)
        : "";

    const fromAccountType = payment.fromAccountType != null
        ? String(payment.fromAccountType)
        : "";

    const toAccountType = payment.toAccountType != null
        ? String(payment.toAccountType)
        : "";

    const walletId = payment.walletId != null
        ? String(payment.walletId)
        : "";

    const accountName = payment.accountName != null
        ? String(payment.accountName).trim().toLowerCase()
        : "";

    const walletName = payment.walletName != null
        ? String(payment.walletName).trim().toLowerCase()
        : "";

    return (
        walletData.keys.includes(accountType) ||
        walletData.keys.includes(fromAccountType) ||
        walletData.keys.includes(toAccountType) ||
        walletData.ids.includes(walletId) ||
        walletData.names.includes(accountName) ||
        walletData.names.includes(walletName)
    );
}

function getPlanningSpentByCategory(category, month, year) {
    const normalizedCategory = normalizeCategory(category);

    return planningTransactionsCache
        .filter(transaction => {
            const transactionCategory = normalizeCategory(transaction.category);
            const [transactionYear, transactionMonth] = String(transaction.date || "")
                .split("-")
                .map(Number);

            return transaction.type === "EXPENSE"
                && transactionCategory === normalizedCategory
                && Number(transactionMonth) === Number(month)
                && Number(transactionYear) === Number(year);
        })
        .reduce((sum, transaction) => {
            return sum + Number(transaction.amount || 0);
        }, 0);
}

async function refreshPlanningWallets() {
    const email = typeof getLoggedInUser === "function"
        ? getLoggedInUser()
        : null;

    if (!email) {
        customWalletsCache = [];
        currentAccountBalances = {};
        staticWalletBalance = 0;

        syncPlanningWalletOptions();

        return [];
    }

    try {
        const response = await fetch(`/wallets?email=${encodeURIComponent(email)}`);

        if (!response.ok) {
            console.warn("Failed to load planning wallets:", response.status);

            customWalletsCache = [];
            currentAccountBalances = {};
            staticWalletBalance = 0;

            syncPlanningWalletOptions();

            return [];
        }

        const wallets = await response.json();

        customWalletsCache = Array.isArray(wallets) ? wallets : [];
        currentAccountBalances = {};

        customWalletsCache.forEach(wallet => {
            const walletKey = typeof getWalletValue === "function"
                ? getWalletValue(wallet.id)
                : wallet.id;

            currentAccountBalances[walletKey] = Number(wallet.balance || 0);
        });

        staticWalletBalance = Object.values(currentAccountBalances).reduce((sum, value) => {
            return sum + Number(value || 0);
        }, 0);

        if (typeof syncCustomWalletOptions === "function") {
            syncCustomWalletOptions(customWalletsCache);
        }

        syncPlanningWalletOptions();

        console.log("PLANNING EXISTING WALLETS:", customWalletsCache);
        console.log("PLANNING CURRENT ACCOUNT BALANCES:", currentAccountBalances);

        return customWalletsCache;

    } catch (error) {
        console.error("Failed to load planning wallets:", error);

        customWalletsCache = [];
        currentAccountBalances = {};
        staticWalletBalance = 0;

        syncPlanningWalletOptions();

        return [];
    }
}

async function loadPlanningTransactions() {
    const email = typeof getLoggedInUser === "function"
        ? getLoggedInUser()
        : null;

    if (!email) {
        planningTransactionsCache = [];
        return [];
    }

    const walletData = getPlanningExistingWalletData(customWalletsCache);

    if (walletData.keys.length === 0 && walletData.ids.length === 0 && walletData.names.length === 0) {
        planningTransactionsCache = [];
        return [];
    }

    try {
        const response = await fetch(`/transactions?email=${encodeURIComponent(email)}`);

        const transactions = response.ok
            ? await response.json()
            : [];

        const allTransactions = Array.isArray(transactions) ? transactions : [];

        planningTransactionsCache = allTransactions.filter(transaction => {
            return isPlanningTransactionFromExistingWallet(transaction, walletData);
        });

        console.log("PLANNING ALL TRANSACTIONS:", allTransactions);
        console.log("PLANNING FILTERED TRANSACTIONS:", planningTransactionsCache);

        return planningTransactionsCache;

    } catch (error) {
        console.error("Failed to load planning transactions:", error);

        planningTransactionsCache = [];
        return [];
    }
}

function syncPlanningWalletOptions() {
    const paymentAccountTypeInput = getPaymentAccountTypeInput();
    const paymentAccountMenu = getPaymentAccountMenu();

    if (!paymentAccountTypeInput || !paymentAccountMenu) return;

    const currentValue = paymentAccountTypeInput.value;
    const wallets = Array.isArray(customWalletsCache) ? customWalletsCache : [];

    paymentAccountMenu.innerHTML = "";

    if (wallets.length === 0) {
        paymentAccountMenu.innerHTML = `
            <button
                type="button"
                class="payment-account-option"
                data-payment-account=""
            >
                <span class="payment-account-option-icon">💳</span>
                <strong>${planningT("No wallets")}</strong>
            </button>
        `;

        setPaymentAccountValue("");
        return;
    }

    wallets.forEach(wallet => {
        const walletValue = typeof getWalletValue === "function"
            ? String(getWalletValue(wallet.id))
            : String(wallet.id);

        const walletIcon = safeText(wallet.icon, "💳");
        const walletName = safeText(wallet.name, "Wallet");

        const option = document.createElement("button");

        option.type = "button";
        option.className = "payment-account-option";
        option.dataset.paymentAccount = walletValue;

        option.innerHTML = `
            <span class="payment-account-option-icon">${escapeHTML(walletIcon)}</span>
            <strong>${escapeHTML(walletName)}</strong>
        `;

        paymentAccountMenu.appendChild(option);
    });

    bindPaymentAccountPickerOptions();

    const valueStillExists = wallets.some(wallet => {
        const walletValue = typeof getWalletValue === "function"
            ? String(getWalletValue(wallet.id))
            : String(wallet.id);

        return walletValue === String(currentValue);
    });

    setPaymentAccountValue(valueStillExists ? currentValue : "");
}


// ==================================================
// BLOCK 12 — GOALS
// Financial goals: themes, rendering, top-up,
// editing, deletion and selected icon persistence.
// ==================================================


// ==================================================
// BLOCK 12.1 — GOAL THEMES
// Goal icons and colors.
// Everything stays here because it belongs only to the goals block.
// ==================================================

const planningGoalThemes = {
    money: {
        icon: "💶",
        label: "Money",
        color: "#00a96b",
        soft: "#e8fbf1"
    },
    laptop: {
        icon: "💻",
        label: "Laptop / tech",
        color: "#2568ff",
        soft: "#eaf2ff"
    },
    travel: {
        icon: "✈️",
        label: "Travel",
        color: "#14b8a6",
        soft: "#e6fffb"
    },
    home: {
        icon: "🏠",
        label: "House",
        color: "#f59e0b",
        soft: "#fff7e6"
    },
    study: {
        icon: "🎓",
        label: "Study",
        color: "#8b5cf6",
        soft: "#f2eaff"
    },
    car: {
        icon: "🚗",
        label: "Car",
        color: "#ef4444",
        soft: "#fff0f0"
    },
    other: {
        icon: "⭐",
        label: "Other",
        color: "#64748b",
        soft: "#f1f5f9"
    }
};

function getGoalThemeInput() {
    return document.getElementById("goalTheme");
}

function getGoalThemeStorageKey(goalId) {
    return `planning_goal_theme_${goalId}`;
}

function saveGoalTheme(goalId, themeKey) {
    if (!goalId || !planningGoalThemes[themeKey]) return;

    localStorage.setItem(getGoalThemeStorageKey(goalId), themeKey);
}

function getSavedGoalThemeKey(goalId) {
    if (!goalId) return null;

    return localStorage.getItem(getGoalThemeStorageKey(goalId));
}

function getGoalFallbackThemeKey(index = 0) {
    const themeKeys = Object.keys(planningGoalThemes);

    return themeKeys[index % themeKeys.length] || "money";
}

function getGoalTheme(goal, index = 0) {
    const savedThemeKey = getSavedGoalThemeKey(goal?.id);
    const fallbackThemeKey = getGoalFallbackThemeKey(index);

    return planningGoalThemes[savedThemeKey] || planningGoalThemes[fallbackThemeKey] || planningGoalThemes.money;
}

function getSelectedGoalThemeKey() {
    return getGoalThemeInput()?.value || "money";
}


function renderGoalThemeCustomOptions() {
    return Object.entries(planningGoalThemes)
        .map(([key, theme]) => {
            return `
                <button 
                    type="button" 
                    class="goal-theme-option" 
                    data-goal-theme="${key}"
                >
                    <span>${theme.icon}</span>
                    <strong>${planningT(theme.label)}</strong>
                </button>
            `;
        })
        .join("");
}

function getGoalThemePicker() {
    return document.getElementById("goalThemePicker");
}

function getGoalThemeSelectedButton() {
    return document.getElementById("goalThemeSelected");
}

function getGoalThemeMenu() {
    return document.getElementById("goalThemeMenu");
}

function setGoalThemeValue(themeKey) {
    const goalThemeInput = getGoalThemeInput();
    const selectedButton = getGoalThemeSelectedButton();
    const theme = planningGoalThemes[themeKey] || planningGoalThemes.money;

    if (goalThemeInput) {
        goalThemeInput.value = themeKey;
    }

    if (selectedButton) {
        selectedButton.querySelector(".goal-theme-selected-icon").textContent = theme.icon;
        selectedButton.querySelector(".goal-theme-selected-label").textContent = planningT(theme.label);
    }

    document.querySelectorAll(".goal-theme-option").forEach(option => {
        option.classList.toggle("is-active", option.dataset.goalTheme === themeKey);
    });
}

function closeGoalThemeMenu() {
    getGoalThemePicker()?.classList.remove("is-open");
}

function bindGoalThemePicker() {
    const picker = getGoalThemePicker();
    const selectedButton = getGoalThemeSelectedButton();

    if (!picker || !selectedButton) return;

    selectedButton.addEventListener("click", function (event) {
        event.stopPropagation();
        picker.classList.toggle("is-open");
    });

    document.querySelectorAll(".goal-theme-option").forEach(option => {
        option.addEventListener("click", function () {
            const themeKey = option.dataset.goalTheme;

            setGoalThemeValue(themeKey);
            closeGoalThemeMenu();
        });
    });

    document.addEventListener("click", function (event) {
        if (!picker.contains(event.target)) {
            closeGoalThemeMenu();
        }
    });

    setGoalThemeValue(getSelectedGoalThemeKey());
}

// ==================================================
// BLOCK 12.2 — GOAL HELPERS
// Planning logic note.
// ==================================================

function findGoalIndexById(goalId) {
    return planningGoalsCache.findIndex(goal => {
        return Number(goal.id) === Number(goalId);
    });
}

function getGoalThemeKeyForEdit(goalId) {
    const savedThemeKey = getSavedGoalThemeKey(goalId);

    if (savedThemeKey && planningGoalThemes[savedThemeKey]) {
        return savedThemeKey;
    }

    const goalIndex = findGoalIndexById(goalId);

    if (goalIndex >= 0) {
        return getGoalFallbackThemeKey(goalIndex);
    }

    return "money";
}

async function findGoalIdAfterSave(email, savedGoal) {
    if (!email || !savedGoal) return null;

    try {
        const response = await fetch(`/goals?email=${encodeURIComponent(email)}`);

        if (!response.ok) return null;

        const goals = await response.json();

        const personalGoals = goals.filter(goal =>
            goal.source !== "FAMILY"
        );

        if (!Array.isArray(goals)) return null;

        if (!Array.isArray(personalGoals)) return null;

        const sameGoals = personalGoals.filter(goal => {
            return String(goal.name || "").trim() === String(savedGoal.name || "").trim()
                && Number(goal.targetAmount || 0) === Number(savedGoal.targetAmount || 0)
                && Number(goal.currentAmount || 0) === Number(savedGoal.currentAmount || 0);
        });

        const lastGoal = sameGoals[sameGoals.length - 1];

        return lastGoal?.id || null;

    } catch (error) {
        console.warn("Could not find saved goal id:", error);
        return null;
    }
}


// ==================================================
// BLOCK 12.3 — LOAD / RENDER GOALS
// Planning logic note.
// ==================================================

async function loadGoals() {
    const goalList = getGoalList();
    const email = typeof getLoggedInUser === "function"
        ? getLoggedInUser()
        : null;

    if (!goalList) return;

    if (!email) {
        goalList.innerHTML = "";
        planningGoalsCache = [];
        updatePlanningOverview();
        return;
    }

    let response;

    try {
        response = await fetch(`/goals?email=${encodeURIComponent(email)}`);
    } catch (error) {
        console.error("Failed to load goals:", error);
    }

    if (!response || !response.ok) {
        goalList.innerHTML = "";
        planningGoalsCache = [];
        updatePlanningOverview();
        return;
    }

    const allGoals = await response.json();

    planningGoalsCache = allGoals.filter(goal =>
        goal.source !== "FAMILY"
    );

    goalList.innerHTML = "";

    if (planningGoalsCache.length === 0) {
        renderPlanningEmptyRow(goalList, "No financial goals yet");
        updatePlanningOverview();
        return;
    }

    planningGoalsCache.forEach((goal, index) => {
        const currentAmount = Number(goal.currentAmount || 0);
        const targetAmount = Number(goal.targetAmount || 0);

        const progress = targetAmount > 0
            ? clampPercent((currentAmount / targetAmount) * 100)
            : 0;

        const theme = getGoalTheme(goal, index);

        const li = document.createElement("li");

        li.style.setProperty("--goal-color", theme.color);
        li.style.setProperty("--goal-soft", theme.soft);

        li.innerHTML = `
            <span class="planning-goal-thumb">${theme.icon}</span>

            <div class="planning-goal-content">
                <div class="planning-goal-top">
                    <strong>${escapeHTML(safeText(goal.name, "Financial goal"))}</strong>

                    <div class="planning-goal-target">
                        <span>${planningT("Goal")}</span>
                        <b>${formatMoney(targetAmount)}</b>
                    </div>
                </div>

                <div class="planning-goal-progress-row">
                    <div class="planning-row-progress">
                        <span style="width:${progress}%"></span>
                    </div>

                    <span class="planning-goal-percent">${progress.toFixed(0)}%</span>
                </div>

                <div class="planning-goal-bottom">
                    <p>${planningT("Saved")} ${formatMoney(currentAmount)}</p>

                    <div class="planning-goal-actions">
                        <button type="button" class="fund-goal-btn">${planningT("Add money")}</button>

                        <div class="planning-row-actions">
                            <button type="button" class="edit-goal-btn" title="${planningT("Edit")}">⋯</button>
                            <button type="button" class="delete-goal-btn" title="Delete">×</button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        li.querySelector(".fund-goal-btn")?.addEventListener("click", () => {
            addMoneyToGoal(goal);
        });

        li.querySelector(".edit-goal-btn")?.addEventListener("click", () => {
            startEditGoal(goal.id, goal.name, targetAmount, currentAmount);
        });

        li.querySelector(".delete-goal-btn")?.addEventListener("click", () => {
            deleteGoal(goal.id);
        });

        goalList.appendChild(li);
    });

    updatePlanningOverview();
}


// ==================================================
// BLOCK 12.4 — ADD MONEY TO GOAL
// Planning logic note.
// ==================================================

async function requestGoalContribution(goal) {
    return new Promise(resolve => {
        const overlay = createPlanningDialogOverlay();

        const goalName = safeText(goal?.name, planningT("Goal"));
        const goalIndex = findGoalIndexById(goal?.id);
        const goalTheme = getGoalTheme(goal, goalIndex >= 0 ? goalIndex : 0);

        overlay.innerHTML = `
            <div class="planning-dialog-card planning-goal-contribution-dialog" role="dialog" aria-modal="true">
                <button type="button" class="planning-dialog-close" aria-label="${escapeHTML(planningT("Close"))}">
                    ×
                </button>

                <div class="planning-goal-contribution-header">
                    <div 
                        class="planning-goal-contribution-icon"
                        style="--goal-color:${goalTheme.color}; --goal-soft:${goalTheme.soft};"
                    >
                        ${escapeHTML(goalTheme.icon)}
                    </div>

                    <div class="planning-goal-contribution-heading">
                        <h3>${escapeHTML(planningT("Add money to goal"))}</h3>
                        <p>${escapeHTML(goalName)}</p>
                    </div>
                </div>

                <label class="planning-goal-contribution-field">
                    <span>${escapeHTML(planningT("Top-up amount"))}</span>

                    <input 
                        type="text"
                        inputmode="decimal"
                        id="goalContributionAmountInput"
                        placeholder="0,00 €"
                        autocomplete="off"
                    >
                </label>

                <div class="planning-goal-contribution-error" id="goalContributionError"></div>

                <div class="planning-dialog-actions">
                    <button type="button" class="planning-dialog-secondary">
                        ${escapeHTML(planningT("Cancel"))}
                    </button>

                    <button type="button" class="planning-dialog-primary">
                        ${escapeHTML(planningT("Add money"))}
                    </button>
                </div>
            </div>
        `;

        const amountInput = overlay.querySelector("#goalContributionAmountInput");
        const errorBox = overlay.querySelector("#goalContributionError");

        function close(value) {
            overlay.remove();
            resolve(value);
        }

        function showError(message) {
            if (!errorBox) return;

            errorBox.textContent = planningT(message);
            errorBox.classList.add("is-visible");
        }

        function submit() {
            const rawValue = String(amountInput?.value || "").trim();
            const amount = Number(rawValue.replace(",", "."));

            if (!Number.isFinite(amount) || amount <= 0 || amount > 100000000) {
                showError("Amount must be from 0 to 100,000,000 €");
                amountInput?.focus();
                return;
            }

            close(amount);
        }

        overlay.querySelector(".planning-dialog-primary")?.addEventListener("click", submit);
        overlay.querySelector(".planning-dialog-secondary")?.addEventListener("click", () => close(null));
        overlay.querySelector(".planning-dialog-close")?.addEventListener("click", () => close(null));

        overlay.addEventListener("click", function (event) {
            if (event.target === overlay) {
                close(null);
            }
        });

        amountInput?.addEventListener("keydown", function (event) {
            if (event.key === "Enter") {
                event.preventDefault();
                submit();
            }

            if (event.key === "Escape") {
                close(null);
            }
        });

        requestAnimationFrame(() => {
            amountInput?.focus();
        });
    });
}

async function addMoneyToGoal(goal) {
    const amount = await requestGoalContribution(goal);

    if (amount === null) return;

    const response = await fetch(`/goals/${goal.id}/contribution?amount=${encodeURIComponent(amount)}`, {
        method: "PATCH"
    });

    if (!response.ok) {
        await showPlanningMessage({
            type: "error",
            title: "Error",
            message: "Failed to top up goal"
        });

        return;
    }

    await loadGoals();

    if (typeof loadFamilyDashboardData === "function") {
        await loadFamilyDashboardData();
    }
}


// ==================================================
// BLOCK 12.5 — DELETE GOAL
// Planning logic note.
// ==================================================

async function deleteGoal(id) {
    const goal = planningGoalsCache.find(item => Number(item.id) === Number(id));

    const confirmed = await showPlanningConfirm({
        title: "Delete goal?",
        message: "Do you really want to delete this goal?",
        details: [
            {
                label: "Goal",
                value: safeText(goal?.name, planningT("Financial goal"))
            },
            {
                label: "Saved",
                value: formatMoney(Number(goal?.currentAmount || 0))
            }
        ],
        note: "This action cannot be undone.",
        confirmText: "Delete goal",
        cancelText: "Cancel",
        iconHtml: "🎯"
    });

    if (!confirmed) return;

    const response = await fetch(`/goals/${id}`, {
        method: "DELETE"
    });

    if (!response.ok) {
        await showPlanningMessage({
            type: "error",
            title: "Error",
            message: "Failed to delete goal"
        });

        return;
    }

    localStorage.removeItem(getGoalThemeStorageKey(id));

    await loadGoals();

    if (typeof loadFamilyDashboardData === "function") {
        await loadFamilyDashboardData();
    }
}


// ==================================================
// BLOCK 12.6 — EDIT GOAL
// Planning logic note.
// ==================================================

function startEditGoal(id, name, targetAmount, currentAmount) {
    const goalNameInput = getGoalNameInput();
    const targetAmountInput = getTargetAmountInput();
    const currentAmountInput = getCurrentAmountInput();
    const goalThemeInput = getGoalThemeInput();
    const goalForm = getGoalForm();

    openPlanningTab("goalsTab");

    editingGoalId = id;

    if (goalThemeInput) {
        setGoalThemeValue(getGoalThemeKeyForEdit(id));
    }

    if (goalNameInput) goalNameInput.value = name;
    if (targetAmountInput) targetAmountInput.value = targetAmount;
    if (currentAmountInput) currentAmountInput.value = currentAmount;

    const submitButton = goalForm?.querySelector("button[type='submit']");

    if (submitButton) {
        submitButton.textContent = typeof t === "function" ? t("Update goal") : "Update goal";
    }

    goalNameInput?.focus();
}


// ==================================================
// BLOCK 12.7 — RESET GOAL FORM
// Planning logic note.
// ==================================================

function resetGoalFormState() {
    const goalForm = getGoalForm();

    editingGoalId = null;
    goalForm?.reset();

    const goalThemeInput = getGoalThemeInput();

    if (goalThemeInput) {
        setGoalThemeValue("money");
    }

    const currentAmountInput = getCurrentAmountInput();

    if (currentAmountInput) {
        currentAmountInput.value = "";
    }

    const submitButton = goalForm?.querySelector("button[type='submit']");

    if (submitButton) {
        submitButton.textContent = planningT("Add goal");
        delete submitButton.dataset.defaultText;
    }
}


// ==================================================
// BLOCK 12.8 — CREATE / UPDATE GOAL
// Planning logic note.
// ==================================================

async function handleGoalSubmit(event) {
    event.preventDefault();

    const email = requireLogin();

    if (!email) return;

    const goalNameInput = getGoalNameInput();
    const targetAmountInput = getTargetAmountInput();
    const currentAmountInput = getCurrentAmountInput();
    const goalForm = getGoalForm();

    if (!goalNameInput.value.trim()) {
        alert("Enter goal name");
        return;
    }

    if (!isValidMoneyAmount(targetAmountInput.value)) {
        alert("Target amount must be from 0 to 100,000,000 €");
        return;
    }

    const currentAmount = currentAmountInput.value === ""
        ? 0
        : Number(currentAmountInput.value);

    const targetAmount = Number(targetAmountInput.value);

    if (currentAmount < 0 || currentAmount > 100000000 || currentAmount > targetAmount) {
        alert("Check the current goal amount");
        return;
    }

    const selectedGoalThemeKey = getSelectedGoalThemeKey();

    const goal = {
        name: goalNameInput.value.trim(),
        targetAmount,
        currentAmount
    };

    setSubmitLoading(goalForm, true, editingGoalId ? "Updating..." : "Adding...");

    const response = editingGoalId
        ? await fetch(`/goals/${editingGoalId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(goal)
        })
        : await fetch(`/goals?email=${encodeURIComponent(email)}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(goal)
        });

    setSubmitLoading(goalForm, false);

    if (!response.ok) {
        alert(editingGoalId ? "Error while updating goal" : "Error while adding goal");
        return;
    }

    let savedGoalId = editingGoalId;

    if (!savedGoalId) {
        try {
            const responseData = await response.clone().json();

            if (responseData && responseData.id) {
                savedGoalId = responseData.id;
            }
        } catch (error) {
            console.warn("Goal response has no JSON body");
        }
    }

    if (!savedGoalId) {
        savedGoalId = await findGoalIdAfterSave(email, goal);
    }

    if (savedGoalId) {
        saveGoalTheme(savedGoalId, selectedGoalThemeKey);
    }

    resetGoalFormState();
    await loadGoals();

    if (typeof loadFamilyDashboardData === "function") {
        await loadFamilyDashboardData();
    }

    closePlanningModal();
}



// ==================================================
// BLOCK 13 — RECURRING WALLET STATUS
// Planning logic note.
// Planning logic note.
// Planning logic note.
// ==================================================
function isRecurringPaymentWalletMissing(payment) {
    const walletData = getPlanningExistingWalletData(customWalletsCache);

    return !isPlanningRecurringFromExistingWallet(payment, walletData);
}

function getActiveRecurringPaymentsForForecast() {
    const walletData = getPlanningExistingWalletData(customWalletsCache);

    return planningRecurringCache.filter(payment => {
        return isPlanningRecurringFromExistingWallet(payment, walletData);
    });
}

function getPlanningWalletLabelByAccountType(accountType) {
    const value = accountType != null ? String(accountType) : "";

    if (!value) {
        return "No account selected";
    }

    const wallets = Array.isArray(customWalletsCache)
        ? customWalletsCache
        : [];

    const wallet = wallets.find(item => {
        const walletValue = typeof getWalletValue === "function"
            ? String(getWalletValue(item.id))
            : String(item.id);

        return walletValue === value;
    });

    if (wallet) {
        return safeText(wallet.name, "Wallet");
    }

    if (value.startsWith("CUSTOM_WALLET_")) {
        return "Deleted account";
    }

    return value;
}

// ==================================================
// BLOCK 14.1 — PAYMENT CATEGORY PICKER
// Planning logic note.
// ==================================================

const recurringPaymentCategories = [
    "FOOD",
    "TRANSPORT",
    "RENT",
    "SHOPPING",
    "HEALTH",
    "ENTERTAINMENT",
    "EDUCATION",
    "SUBSCRIPTION",
    "GIFT",
    "OTHER"
];

function renderPaymentCategoryCustomOptions() {
    return recurringPaymentCategories
        .map(category => {
            return `
                <button
                    type="button"
                    class="payment-category-option"
                    data-payment-category="${category}"
                >
                    <span>${getCategoryIcon(category)}</span>
                    <strong>${planningT(getCategoryLabel(category))}</strong>
                </button>
            `;
        })
        .join("");
}

function getPaymentCategoryPicker() {
    return document.getElementById("paymentCategoryPicker");
}

function getPaymentCategorySelectedButton() {
    return document.getElementById("paymentCategorySelected");
}

function getPaymentCategoryMenu() {
    return document.getElementById("paymentCategoryMenu");
}

function setPaymentCategoryValue(category) {
    const paymentCategoryInput = getPaymentCategoryInput();
    const selectedButton = getPaymentCategorySelectedButton();

    if (paymentCategoryInput) {
        paymentCategoryInput.value = category || "";
    }

    if (selectedButton) {
        const icon = category ? getCategoryIcon(category) : "🍔";
        const label = category ? planningT(getCategoryLabel(category)) : planningT("Choose category");

        selectedButton.querySelector(".payment-category-selected-icon").textContent = icon;
        selectedButton.querySelector(".payment-category-selected-label").textContent = label;
    }

    document.querySelectorAll(".payment-category-option").forEach(option => {
        option.classList.toggle("is-active", option.dataset.paymentCategory === category);
    });
}

function closePaymentCategoryMenu() {
    getPaymentCategoryPicker()?.classList.remove("is-open");
}

function bindPaymentCategoryPicker() {
    const picker = getPaymentCategoryPicker();
    const selectedButton = getPaymentCategorySelectedButton();

    if (!picker || !selectedButton) return;

    selectedButton.addEventListener("click", function (event) {
        event.stopPropagation();
        picker.classList.toggle("is-open");
    });

    document.querySelectorAll(".payment-category-option").forEach(option => {
        option.addEventListener("click", function () {
            const category = option.dataset.paymentCategory;

            setPaymentCategoryValue(category);
            closePaymentCategoryMenu();
        });
    });

    document.addEventListener("click", function (event) {
        if (!picker.contains(event.target)) {
            closePaymentCategoryMenu();
        }
    });

    setPaymentCategoryValue(getPaymentCategoryInput()?.value || "");
}


// ==================================================
// BLOCK 14.2 — PAYMENT ACCOUNT PICKER
// Planning logic note.
// Planning logic note.
// ==================================================

function getPaymentAccountPicker() {
    return document.getElementById("paymentAccountPicker");
}

function getPaymentAccountSelectedButton() {
    return document.getElementById("paymentAccountSelected");
}

function getPaymentAccountMenu() {
    return document.getElementById("paymentAccountMenu");
}

function findPlanningWalletByValue(value) {
    const wallets = Array.isArray(customWalletsCache) ? customWalletsCache : [];
    const selectedValue = String(value || "");

    return wallets.find(wallet => {
        const walletValue = typeof getWalletValue === "function"
            ? String(getWalletValue(wallet.id))
            : String(wallet.id);

        return walletValue === selectedValue;
    }) || null;
}

function setPaymentAccountValue(value) {
    const paymentAccountTypeInput = getPaymentAccountTypeInput();
    const selectedButton = getPaymentAccountSelectedButton();
    const selectedWallet = findPlanningWalletByValue(value);

    if (paymentAccountTypeInput) {
        paymentAccountTypeInput.value = value || "";
    }

    if (selectedButton) {
        const icon = selectedWallet ? safeText(selectedWallet.icon, "💳") : "💳";
        const label = selectedWallet
            ? safeText(selectedWallet.name, planningT("Wallet"))
            : planningT("Choose account");

        selectedButton.querySelector(".payment-account-selected-icon").textContent = icon;
        selectedButton.querySelector(".payment-account-selected-label").textContent = label;
    }

    document.querySelectorAll(".payment-account-option").forEach(option => {
        option.classList.toggle(
            "is-active",
            String(option.dataset.paymentAccount || "") === String(value || "")
        );
    });
}

function closePaymentAccountMenu() {
    getPaymentAccountPicker()?.classList.remove("is-open");
}

function bindPaymentAccountPickerOptions() {
    document.querySelectorAll(".payment-account-option").forEach(option => {
        option.addEventListener("click", function () {
            const value = option.dataset.paymentAccount || "";

            setPaymentAccountValue(value);
            closePaymentAccountMenu();
        });
    });
}

function bindPaymentAccountPicker() {
    const picker = getPaymentAccountPicker();
    const selectedButton = getPaymentAccountSelectedButton();

    if (!picker || !selectedButton) return;

    selectedButton.addEventListener("click", function (event) {
        event.stopPropagation();

        picker.classList.toggle("is-open");
    });

    document.addEventListener("click", function (event) {
        if (!picker.contains(event.target)) {
            closePaymentAccountMenu();
        }
    });

    setPaymentAccountValue(getPaymentAccountTypeInput()?.value || "");
}

// ==================================================
// BLOCK 14.3 — RECURRING PAYMENTS
// ==================================================

async function loadRecurringPayments() {
    const recurringPaymentList = getRecurringPaymentList();
    const email = typeof getLoggedInUser === "function"
        ? getLoggedInUser()
        : null;

    if (!recurringPaymentList) return;

    if (!email) {
        recurringPaymentList.innerHTML = "";
        planningRecurringCache = [];
        syncPlanningQuickAddPlacement();
        updatePlanningOverview();
        return;
    }

    let response;

    try {
        response = await fetch(`/recurring-payments?email=${encodeURIComponent(email)}`);
    } catch (error) {
        console.error("Failed to load recurring payments:", error);
    }

    if (!response || !response.ok) {
        recurringPaymentList.innerHTML = "";
        planningRecurringCache = [];
        syncPlanningQuickAddPlacement();
        updatePlanningOverview();
        return;
    }

    const recurringPayments = await response.json();

    planningRecurringCache = Array.isArray(recurringPayments)
        ? recurringPayments
        : [];

    console.log("PLANNING ALL RECURRING PAYMENTS:", planningRecurringCache);

    recurringPaymentList.innerHTML = "";

    if (planningRecurringCache.length === 0) {
        renderPlanningEmptyRow(recurringPaymentList, "No recurring payments yet");
        syncPlanningQuickAddPlacement();
        updatePlanningOverview();
        return;
    }

    planningRecurringCache.forEach(payment => {
        const category = normalizeCategory(payment.category);
        const accountType = payment.accountType != null ? String(payment.accountType) : "";
        const accountLabel = getPlanningWalletLabelByAccountType(accountType);
        const amountClass = payment.type === "EXPENSE" ? "expense-amount" : "income-amount";
        const amountPrefix = payment.type === "EXPENSE" ? "-" : "+";
        const nextDate = getNextPaymentDate(payment);
        const walletMissing = isRecurringPaymentWalletMissing(payment);

        const li = document.createElement("li");

        li.innerHTML = `
            <span class="planning-payment-icon">${getCategoryIcon(category)}</span>
        
            <div class="planning-payment-content">
                <div class="planning-payment-top">
                    <strong>${escapeHTML(safeText(payment.title, planningT("Recurring payment")))}</strong>
        
                    <b class="${amountClass}">
                        ${amountPrefix}${formatMoney(payment.amount)}
                    </b>
                </div>
        
                <div class="planning-payment-meta">
                    <span>${nextDate ? formatDisplayDate(formatDateForApi(nextDate)) : "No date"}</span>
                    <span>${escapeHTML(planningT(getCategoryLabel(category)))} · ${escapeHTML(accountLabel)}</span>
                </div>
        
                <div class="planning-payment-bottom">
                    <em>${getPaymentFrequencyLabel(payment.frequency)}</em>
        
                    <div class="planning-row-actions">
                        <button 
                            type="button" 
                            class="process-single-recurring-btn" 
                            title="${escapeHTML(planningT("Process payment"))}"
                        >
                            ${escapeHTML(planningT("Process"))}
                        </button>
                        <button type="button" class="edit-recurring-btn" title="${escapeHTML(planningT("Edit"))}">⋯</button>
                        <button type="button" class="delete-recurring-btn" title="${escapeHTML(planningT("Delete"))}">×</button>
                    </div>
                </div>
        
                ${walletMissing ? `
                    <p class="planning-recurring-wallet-warning">
                        ⚠️ The account was deleted. Choose a new account for this recurring payment.
                    </p>
                ` : ""}
            </div>
        `;

        li.querySelector(".edit-recurring-btn")?.addEventListener("click", () => {
            startEditRecurringPayment(
                payment.id,
                payment.title,
                payment.amount,
                payment.type,
                payment.frequency,
                payment.startDate,
                category,
                accountType
            );
        });

        li.querySelector(".process-single-recurring-btn")?.addEventListener("click", () => {
            processSingleRecurringPayment(payment);
        });

        li.querySelector(".delete-recurring-btn")?.addEventListener("click", () => {
            deleteRecurringPayment(payment.id);
        });

        recurringPaymentList.appendChild(li);
    });

    syncPlanningQuickAddPlacement();
    updatePlanningOverview();
}

async function deleteRecurringPayment(id) {
    const payment = planningRecurringCache.find(item => Number(item.id) === Number(id));

    const confirmDelete = await showPlanningConfirm({
        title: "Delete recurring payment?",
        message: "This payment will be removed from your payment calendar.",
        details: [
            {
                label: "Payment",
                value: payment?.title || "Recurring payment"
            },
            {
                label: "Amount",
                value: payment ? formatMoney(payment.amount) : "—"
            }
        ],
        note: "This action only deletes the planned recurring payment. Existing transactions will stay unchanged.",
        confirmText: "Delete",
        cancelText: "Cancel",
        iconHtml: getRecurringPaymentDialogIcon(payment?.category)
    });

    if (!confirmDelete) {
        return;
    }

    const response = await fetch(`/recurring-payments/${id}`, {
        method: "DELETE"
    });

    if (!response.ok) {
        await showPlanningMessage({
            type: "error",
            title: "Error",
            message: "Failed to delete recurring payment"
        });

        return;
    }

    await loadRecurringPayments();

    if (typeof refreshDashboardData === "function") {
        await refreshDashboardData();
    }

    await showPlanningMessage({
        type: "success",
        title: "Deleted",
        message: "Recurring payment was deleted successfully"
    });
}

function startEditRecurringPayment(id, title, amount, type, frequency, startDate, category, accountType) {
    openPlanningTab("recurringTab");

    editingRecurringPaymentId = id;

    if (getPaymentTitleInput()) {
        getPaymentTitleInput().value = title || "";
    }

    if (getPaymentAmountInput()) {
        getPaymentAmountInput().value = amount || "";
    }

    if (getPaymentFrequencyInput()) {
        getPaymentFrequencyInput().value = frequency || "MONTHLY";
    }

    if (getPaymentStartDateInput()) {
        getPaymentStartDateInput().value = startDate || getTodayDate();
    }

    setPaymentCategoryValue(category || "");

    setPaymentAccountValue(accountType || "");

    const submitButton = getRecurringPaymentForm()?.querySelector("button[type='submit']");

    if (submitButton) {
        submitButton.textContent = typeof t === "function"
            ? t("Update recurring payment")
            : "Update recurring payment";
    }

    getPaymentTitleInput()?.focus();
}

function resetRecurringFormState() {
    const recurringPaymentForm = getRecurringPaymentForm();

    editingRecurringPaymentId = null;
    recurringPaymentForm?.reset();

    setPaymentCategoryValue("");
    setPaymentAccountValue("");

    if (getPaymentFrequencyInput()) {
        getPaymentFrequencyInput().value = "MONTHLY";
    }

    if (getPaymentStartDateInput()) {
        getPaymentStartDateInput().value = getTodayDate();
    }

    const submitButton = recurringPaymentForm?.querySelector("button[type='submit']");

    if (submitButton) {
        const defaultText = planningT("Add recurring payment");

        submitButton.textContent = defaultText;
        submitButton.dataset.defaultText = defaultText;
    }
}

async function handleRecurringPaymentSubmit(event) {
    event.preventDefault();

    const email = requireLogin();

    if (!email) return;

    const paymentTitleInput = getPaymentTitleInput();
    const paymentAmountInput = getPaymentAmountInput();
    const paymentFrequencyInput = getPaymentFrequencyInput();
    const paymentAccountTypeInput = getPaymentAccountTypeInput();
    const paymentStartDateInput = getPaymentStartDateInput();

    const selectedPaymentCategory = getPaymentCategoryInput()?.value || "";
    const selectedAccountValue = paymentAccountTypeInput?.value || "";

    if (!paymentTitleInput?.value.trim()) {
        alert("Enter recurring payment name");
        return;
    }

    if (!isValidMoneyAmount(paymentAmountInput?.value)) {
        await showPlanningMessage({
            type: "error",
            title: "Error",
            message: "Amount must be from 0 to 100,000,000 €"
        });
        return;
    }

    if (!selectedPaymentCategory) {
        await showPlanningMessage({
            type: "error",
            title: "Error",
            message: "Choose expense category"
        });
        return;
    }

    if (!selectedAccountValue) {
        await showPlanningMessage({
            type: "error",
            title: "Error",
            message: "Choose account"
        });
        return;
    }

    if (!paymentStartDateInput?.value) {
        await showPlanningMessage({
            type: "error",
            title: "Error",
            message: "Choose the first payment date"
        });
        return;
    }

    const recurringPayment = {
        title: paymentTitleInput.value.trim(),
        amount: parseFloat(paymentAmountInput.value),
        type: "EXPENSE",
        frequency: paymentFrequencyInput?.value || "MONTHLY",
        category: selectedPaymentCategory,
        accountType: selectedAccountValue,
        startDate: paymentStartDateInput.value
    };


    const recurringPaymentForm = getRecurringPaymentForm();

    setSubmitLoading(
        recurringPaymentForm,
        true,
        editingRecurringPaymentId ? planningT("Updating...") : planningT("Adding...")
    );

    const response = editingRecurringPaymentId
        ? await fetch(`/recurring-payments/${editingRecurringPaymentId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(recurringPayment)
        })
        : await fetch(`/recurring-payments?email=${encodeURIComponent(email)}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(recurringPayment)
        });

    setSubmitLoading(recurringPaymentForm, false);

    if (!response.ok) {
        const errorMessage = await readResponseMessage(response);

        console.error("RECURRING PAYMENT SAVE ERROR:", {
            status: response.status,
            message: errorMessage,
            editingRecurringPaymentId,
            body: recurringPayment
        });

        await showPlanningMessage({
            type: "error",
            title: "Error",
            message: editingRecurringPaymentId
                ? `${planningT("Error while updating recurring payment")}: ${errorMessage || response.status}`
                : `${planningT("Error while adding recurring payment")}: ${errorMessage || response.status}`
        });

        return;
    }

    resetRecurringFormState();
    await loadRecurringPayments();

    if (typeof refreshDashboardData === "function") {
        await refreshDashboardData();
    }

    closePlanningModal();
}

async function processRecurringPayments() {
    const email = requireLogin();

    if (!email) return;

    const activeRecurringPayments = getActiveRecurringPaymentsForForecast();

    if (activeRecurringPayments.length === 0) {
        await showPlanningMessage({
            type: "info",
            title: "Done",
            message: "There are no active recurring payments to process."
        });
        return;
    }

    const confirmProcessing = await showPlanningConfirm({
        title: "Confirmation",
        message: "Process active recurring payments now?",
        details: [
            {
                label: "Payments to process",
                value: activeRecurringPayments.length
            },
            {
                label: "After processing, they will appear in the transaction history and change wallet balances.",
                value: ""
            }
        ],
        confirmText: "Process",
        cancelText: "Cancel"
    });

    if (!confirmProcessing) {
        return;
    }

    const response = await fetch(`/recurring-payments/process?email=${encodeURIComponent(email)}`, {
        method: "POST"
    });

    const message = await response.text();

    if (!response.ok) {
        await showPlanningMessage({
            type: "error",
            title: "Error",
            message: message || "Failed to process recurring payments"
        });
        return;
    }

    if (typeof refreshTransactionRelatedData === "function") {
        await refreshTransactionRelatedData();
    }

    await loadRecurringPayments();

    await showPlanningMessage({
        type: "success",
        title: "Done",
        message: "Recurring payments processed"
    });
}


async function processSingleRecurringPayment(payment) {
    const email = requireLogin();

    if (!email || !payment) return;

    const paymentTitle = safeText(payment.title, planningT("Recurring payment"));
    const paymentAmount = formatMoney(payment.amount);

    const confirmProcessing = await showPlanningConfirm({
        title: "Process payment",
        message: "Process this payment now?",
        iconHtml: getRecurringPaymentDialogIcon(payment.category),
        details: [
            {
                label: "Payment name",
                value: paymentTitle
            },
            {
                label: "Amount",
                value: paymentAmount
            }
        ],
        note: "After processing, the payment will appear in the transaction history and change the wallet balance.",
        confirmText: "Process",
        cancelText: "Cancel"
    });

    if (!confirmProcessing) {
        return;
    }

    const response = await fetch(`/recurring-payments/${payment.id}/process?email=${encodeURIComponent(email)}`, {
        method: "POST"
    });

    const message = await readResponseMessage(response);

    if (!response.ok) {
        const cleanMessage = response.status === 404
            ? "The server does not support processing a single recurring payment yet."
            : message || "Failed to process recurring payment";

        await showPlanningMessage({
            type: "error",
            title: "Error",
            message: cleanMessage
        });

        return;
    }

    await loadRecurringPayments();

    if (typeof loadPlanningTransactions === "function") {
        await loadPlanningTransactions();
    }

    if (typeof refreshPlanningWallets === "function") {
        await refreshPlanningWallets();
    }

    if (typeof refreshDashboardData === "function") {
        await refreshDashboardData();
    }

    updatePlanningOverview();

    await showPlanningMessage({
        type: "success",
        title: "Done",
        message: "Payment processed"
    });
}

// ==================================================
// BLOCK 15.1 — BUDGET CATEGORY PICKER
// Planning logic note.
// ==================================================

const planningBudgetCategories = [
    "FOOD",
    "TRANSPORT",
    "RENT",
    "SHOPPING",
    "HEALTH",
    "ENTERTAINMENT",
    "EDUCATION",
    "SUBSCRIPTION",
    "SALARY",
    "GIFT",
    "FREELANCE",
    "OTHER"
];

function renderBudgetCategoryCustomOptions() {
    return planningBudgetCategories
        .map(category => {
            return `
                <button
                    type="button"
                    class="budget-category-option"
                    data-budget-category="${category}"
                >
                    <span>${getCategoryIcon(category)}</span>
                    <strong>${planningT(getCategoryLabel(category))}</strong>
                </button>
            `;
        })
        .join("");
}

function getBudgetCategoryPicker() {
    return document.getElementById("budgetCategoryPicker");
}

function getBudgetCategorySelectedButton() {
    return document.getElementById("budgetCategorySelected");
}

function getBudgetCategoryMenu() {
    return document.getElementById("budgetCategoryMenu");
}

function setBudgetCategoryValue(category) {
    const budgetCategoryInput = getBudgetCategoryInput();
    const selectedButton = getBudgetCategorySelectedButton();

    if (budgetCategoryInput) {
        budgetCategoryInput.value = category || "";
    }

    if (selectedButton) {
        const icon = category ? getCategoryIcon(category) : "🍔";
        const label = category ? planningT(getCategoryLabel(category)) : planningT("Choose category");

        selectedButton.querySelector(".budget-category-selected-icon").textContent = icon;
        selectedButton.querySelector(".budget-category-selected-label").textContent = label;
    }

    document.querySelectorAll(".budget-category-option").forEach(option => {
        option.classList.toggle("is-active", option.dataset.budgetCategory === category);
    });
}

function closeBudgetCategoryMenu() {
    getBudgetCategoryPicker()?.classList.remove("is-open");
}

function bindBudgetCategoryPicker() {
    const picker = getBudgetCategoryPicker();
    const selectedButton = getBudgetCategorySelectedButton();

    if (!picker || !selectedButton) return;

    selectedButton.addEventListener("click", function (event) {
        event.stopPropagation();
        picker.classList.toggle("is-open");
    });

    document.querySelectorAll(".budget-category-option").forEach(option => {
        option.addEventListener("click", function () {
            const category = option.dataset.budgetCategory;

            setBudgetCategoryValue(category);
            closeBudgetCategoryMenu();
        });
    });

    document.addEventListener("click", function (event) {
        if (!picker.contains(event.target)) {
            closeBudgetCategoryMenu();
        }
    });

    setBudgetCategoryValue(getBudgetCategoryInput()?.value || "");
}

// ==================================================
// BLOCK 15.2 — BUDGET LIMITS
// ==================================================

async function loadBudgetLimits() {
    const budgetLimitList = getBudgetLimitList();
    const email = typeof getLoggedInUser === "function"
        ? getLoggedInUser()
        : null;

    if (!budgetLimitList) return;

    syncPlanningMonthInputs();
    await refreshPlanningWallets();
    await loadPlanningTransactions();

    if (!email) {
        budgetLimitList.innerHTML = "";
        planningBudgetsCache = [];
        updatePlanningOverview();
        return;
    }

    let response;

    try {
        response = await fetch(`/budget-limits?email=${encodeURIComponent(email)}`);
    } catch (error) {
        console.error("Failed to load budget limits:", error);
    }

    if (!response || !response.ok) {
        budgetLimitList.innerHTML = "";
        planningBudgetsCache = [];
        updatePlanningOverview();
        return;
    }

    const responseData = await response.json();

    planningAllBudgetsCache = Array.isArray(responseData) ? responseData : [];

    let budgetLimits = planningAllBudgetsCache.filter(budget => {
        return Number(budget.month) === Number(selectedPlanningMonth)
            && Number(budget.year) === Number(selectedPlanningYear);
    });


    budgetLimitList.innerHTML = "";
    planningBudgetsCache = [];

    if (budgetLimits.length === 0) {
        renderPlanningEmptyRow(
            budgetLimitList,
            "No budget limits for the selected month yet"
        );

        updatePlanningOverview();
        return;
    }

    for (const [index, budget] of budgetLimits.entries()) {
        const spent = getPlanningSpentByCategory(
            budget.category,
            budget.month,
            budget.year
        );

        const limitAmount = Number(budget.limitAmount || 0);
        const progress = limitAmount > 0
            ? clampPercent((Number(spent || 0) / limitAmount) * 100)
            : 0;

        const category = normalizeCategory(budget.category);
        const li = document.createElement("li");

        planningBudgetsCache.push({
            ...budget,
            spent
        });

        li.style.setProperty("--budget-color", planningBudgetColors[index % planningBudgetColors.length]);

        li.innerHTML = `
            <span class="planning-budget-dot">${getCategoryIcon(category)}</span>
        
            <div class="planning-budget-content">
                <div class="planning-budget-top">
                    <strong>${getCategoryLabel(category)}</strong>
        
                    <div class="planning-row-actions">
                        <button type="button" class="edit-budget-btn" title="Edit">⋯</button>
                        <button type="button" class="delete-budget-btn" title="Delete">×</button>
                    </div>
                </div>
        
                <div class="planning-budget-money-row">
                    <span>${planningT("Spent")} <b>${formatMoney(spent)}</b></span>
                    <span>${planningT("Limit")} <b>${formatMoney(limitAmount)}</b></span>
                </div>
        
                <div class="planning-budget-progress-row">
                    <div class="planning-budget-meter">
                        <i style="width:${progress}%"></i>
                    </div>
        
                    <em>${progress.toFixed(0)}%</em>
                </div>
            </div>
        `;

        li.querySelector(".edit-budget-btn")?.addEventListener("click", () => {
            startEditBudgetLimit(
                budget.id,
                category,
                budget.limitAmount,
                budget.month,
                budget.year
            );
        });

        li.querySelector(".delete-budget-btn")?.addEventListener("click", () => {
            deleteBudgetLimit(budget.id);
        });

        budgetLimitList.appendChild(li);
    }

    updatePlanningOverview();
}

async function deleteBudgetLimit(id) {
    const budget = planningBudgetsCache.find(item => Number(item.id) === Number(id));

    const category = normalizeCategory(budget?.category);
    const limitAmount = Number(budget?.limitAmount || 0);

    const confirmed = await showPlanningConfirm({
        title: "Delete budget limit?",
        message: "Do you really want to delete this budget limit?",
        details: [
            {
                label: "Category",
                value: planningT(getCategoryLabel(category))
            },
            {
                label: "Limit",
                value: formatMoney(limitAmount)
            }
        ],
        note: "This action cannot be undone.",
        confirmText: "Delete budget limit",
        cancelText: "Cancel",
        iconHtml: "🧾"
    });

    if (!confirmed) return;

    const response = await fetch(`/budget-limits/${id}`, {
        method: "DELETE"
    });

    if (!response.ok) {
        await showPlanningMessage({
            type: "error",
            title: "Error",
            message: "Failed to delete budget limit"
        });

        return;
    }

    await loadBudgetLimits();

    if (typeof loadSmartWarnings === "function") {
        await loadSmartWarnings();
    }

    if (typeof refreshDashboardData === "function") {
        await refreshDashboardData();
    }
}

function startEditBudgetLimit(id, category, limitAmount, month, year) {
    setPlanningMonth(month, year);
    openPlanningTab("budgetsTab");

    editingBudgetLimitId = id;

    setBudgetCategoryValue(category);

    if (getBudgetLimitAmountInput()) {
        getBudgetLimitAmountInput().value = limitAmount;
    }

    const submitButton = getBudgetLimitForm()?.querySelector("button[type='submit']");

    if (submitButton) {
        submitButton.textContent = typeof t === "function"
            ? t("Update budget limit")
            : "Update budget limit";
    }

    getBudgetLimitAmountInput()?.focus();
}

function resetBudgetFormState() {
    const budgetForm = getBudgetLimitForm();

    editingBudgetLimitId = null;
    budgetForm?.reset();

    setBudgetCategoryValue("");

    const budgetMonthInput = getBudgetMonthInput();
    const budgetYearInput = getBudgetYearInput();

    if (budgetMonthInput) {
        budgetMonthInput.value = selectedPlanningMonth;
    }

    if (budgetYearInput) {
        budgetYearInput.value = selectedPlanningYear;
    }

    const submitButton = budgetForm?.querySelector("button[type='submit']");

    if (submitButton) {
        submitButton.textContent = planningT("Add budget limit");
        delete submitButton.dataset.defaultText;
    }
}

async function handleBudgetLimitSubmit(event) {
    event.preventDefault();

    const email = requireLogin();

    if (!email) return;

    const selectedCategory = getBudgetCategoryInput()?.value;

    if (!selectedCategory) {
        alert("Choose budget category");
        return;
    }

    if (!isValidMoneyAmount(getBudgetLimitAmountInput().value)) {
        alert("Budget limit must be from 0 to 100,000,000 €");
        return;
    }

    const budgetLimit = {
        category: selectedCategory,
        limitAmount: parseFloat(getBudgetLimitAmountInput().value),
        month: Number(selectedPlanningMonth),
        year: Number(selectedPlanningYear)
    };

    const budgetLimitForm = getBudgetLimitForm();

    setSubmitLoading(
        budgetLimitForm,
        true,
        editingBudgetLimitId ? "Updating..." : "Adding..."
    );

    const response = editingBudgetLimitId
        ? await fetch(`/budget-limits/${editingBudgetLimitId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(budgetLimit)
        })
        : await fetch(`/budget-limits?email=${encodeURIComponent(email)}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(budgetLimit)
        });

    setSubmitLoading(budgetLimitForm, false);

    if (!response.ok) {
        alert(editingBudgetLimitId ? "Error while updating budget limit" : "Error while adding budget limit");
        return;
    }

    let savedBudgetLimit = budgetLimit;

    try {
        savedBudgetLimit = await response.json();
    } catch (error) {
        savedBudgetLimit = budgetLimit;
    }

    setPlanningMonth(
        savedBudgetLimit.month || budgetLimit.month,
        savedBudgetLimit.year || budgetLimit.year
    );

    resetBudgetFormState();
    syncPlanningMonthInputs();

    await loadBudgetLimits();

    if (typeof loadSmartWarnings === "function") {
        await loadSmartWarnings();
    }

    if (typeof refreshDashboardData === "function") {
        await refreshDashboardData();
    }

    closePlanningModal();
}
