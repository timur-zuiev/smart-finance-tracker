// ==================================================
// FAMILY.JS
// Family / Control page module for Smart Finance Tracker.
//
// family.html contains only:
// <section id="familyPage"></section>
//
// Responsibilities:
// 1. Render the Control page layout
// 2. Switch between the current user and connected participants
// 3. Load participant analytics, goals, budgets and recurring payments
// 4. Handle invites and goal assignment
// 5. Render KPI cards, charts, activity and detail tables
//
// Important:
// This file owns only the Family / Control page.
// User-created data such as names, emails, wallet names and goal names is not translated.
// ==================================================


// ==================================================
// BLOCK 1 — DOM GETTERS
// Returns important Family page DOM elements.
// ==================================================

function getFamilyPage() {
    return document.getElementById("familyPage");
}

function getMyChildrenList() {
    return document.getElementById("myChildrenList");
}

function getFamilyActivityList() {
    return document.getElementById("familyActivityList");
}

function getFamilyInviteForm() {
    return document.getElementById("familyInviteForm");
}

function getChildEmailInput() {
    return document.getElementById("childEmailInput");
}

// ==================================================
// BLOCK 1.1 — I18N HELPERS
// Translates Family page interface text.
// User-created data such as names, emails, wallets and goal names is not translated.
// ==================================================

function familyT(key) {
    if (typeof t === "function") {
        return t(key);
    }

    return key;
}

function applyFamilyLanguage() {
    if (typeof applyLanguage === "function") {
        applyLanguage(typeof getCurrentLanguage === "function" ? getCurrentLanguage() : "en");
    }
}

function getFamilyMonthShortName(monthIndex) {
    const months = [
        "Jan", "Feb", "Mar", "Apr",
        "May", "Jun", "Jul", "Aug",
        "Sep", "Oct", "Nov", "Dec"
    ];

    return familyT(months[monthIndex] || "");
}

function getFamilyMonthFullName(monthIndex) {
    const months = [
        "January", "February", "March", "April",
        "May", "June", "July", "August",
        "September", "October", "November", "December"
    ];

    return familyT(months[monthIndex] || "");
}

function renderFamilyEmptyState({
                                    icon = "📄",
                                    title = "No data",
                                    subtitle = ""
                                } = {}) {
    return `
        <div class="family-empty-state">
            <div class="family-empty-state-icon">${escapeHTML(icon)}</div>

            <div class="family-empty-state-content">
                <strong>${escapeHTML(familyT(title))}</strong>
                ${subtitle ? `<p>${escapeHTML(familyT(subtitle))}</p>` : ""}
            </div>
        </div>
    `;
}

// ==================================================
// BLOCK 1.2 — FAMILY MESSAGE DIALOG
// Shows translated custom messages instead of browser alert().
// ==================================================

function createFamilyMessageOverlay() {
    const oldOverlay = document.querySelector(".family-message-overlay");

    if (oldOverlay) {
        oldOverlay.remove();
    }

    const overlay = document.createElement("div");
    overlay.className = "family-message-overlay";

    document.body.appendChild(overlay);

    return overlay;
}

function showFamilyMessage({
                               type = "info",
                               title = "Done",
                               message = "",
                               buttonText = "Got it"
                           } = {}) {
    return new Promise(resolve => {
        const overlay = createFamilyMessageOverlay();

        const icon = type === "error"
            ? "!"
            : type === "success"
                ? "✓"
                : "i";

        overlay.innerHTML = `
            <div class="family-message-card family-message-${type}" role="dialog" aria-modal="true">
                <div class="family-message-icon">${icon}</div>

                <div class="family-message-content">
                    <h3>${escapeHTML(familyT(title))}</h3>
                    <p>${escapeHTML(familyT(message))}</p>
                </div>

                <div class="family-message-actions">
                    <button type="button" class="family-message-primary">
                        ${escapeHTML(familyT(buttonText))}
                    </button>
                </div>
            </div>
        `;

        const close = () => {
            overlay.remove();
            resolve();
        };

        overlay.querySelector(".family-message-primary")?.addEventListener("click", close);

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

function showFamilyConfirm({
                               title = "Are you sure?",
                               message = "This action cannot be undone.",
                               confirmText = "Confirm",
                               cancelText = "Cancel"
                           } = {}) {
    return new Promise(resolve => {
        const overlay = createFamilyMessageOverlay();

        overlay.innerHTML = `
            <div class="family-message-card family-message-confirm" role="dialog" aria-modal="true">
                <div class="family-message-icon">?</div>

                <div class="family-message-content">
                    <h3>${escapeHTML(familyT(title))}</h3>
                    <p>${escapeHTML(familyT(message))}</p>
                </div>

                <div class="family-message-actions family-confirm-actions">
                    <button type="button" class="family-message-secondary">
                        ${escapeHTML(familyT(cancelText))}
                    </button>

                    <button type="button" class="family-message-danger">
                        ${escapeHTML(familyT(confirmText))}
                    </button>
                </div>
            </div>
        `;

        const close = confirmed => {
            overlay.remove();
            resolve(Boolean(confirmed));
        };

        overlay.querySelector(".family-message-secondary")?.addEventListener("click", () => close(false));
        overlay.querySelector(".family-message-danger")?.addEventListener("click", () => close(true));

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
// BLOCK 2 — PAGE STRUCTURE
// Renders the complete Family page layout through JavaScript.
// ==================================================

function renderFamilyPageStructure() {
    const page = getFamilyPage();

    if (!page) {
        console.error("family.js: #familyPage not found");
        return;
    }

    const currentEmail = typeof getLoggedInUser === "function"
        ? getLoggedInUser()
        : "";

    const currentName = currentEmail
        ? currentEmail.split("@")[0]
        : familyT("You");

    page.innerHTML = `
        <!-- BLOCK 1 — FAMILY HEADER + KPI CARDS -->
        <div class="family-top-row">
            <div class="family-header-clean">
                <h1>${familyT("Control")}</h1>
                <p>${familyT("Analytics, goals, budgets and recurring payments for the selected participant.")}</p>
            </div>

            <div class="family-kpi-grid">
                <article class="family-kpi-card family-kpi-blue">
                    <span class="family-kpi-icon">💳</span>
                    <div>
                        <p>${familyT("Balance")}</p>
                        <strong id="familyKpiBalance">0,00 €</strong>
                        <em>${familyT("Selected participant")}</em>
                    </div>
                </article>

                <article class="family-kpi-card family-kpi-green">
                    <span class="family-kpi-icon">↘</span>
                    <div>
                        <p>${familyT("Income")}</p>
                        <strong id="familyKpiIncome">0,00 €</strong>
                        <em>${familyT("This month")}</em>
                    </div>
                </article>

                <article class="family-kpi-card family-kpi-red">
                    <span class="family-kpi-icon">↗</span>
                    <div>
                        <p>${familyT("Expenses")}</p>
                        <strong id="familyKpiExpense">0,00 €</strong>
                        <em>${familyT("This month")}</em>
                    </div>
                </article>
            </div>
        </div>

        <!-- BLOCK 3 — MAIN AREA -->
        <div class="family-main-grid">

            <!-- BLOCK 3.1 — PROFILE + INVITE -->
            <div class="family-left-stack">

                <section class="card family-profile-card">
                    <div class="card-header card-header-row family-profile-header">
                        <h2 id="familySelectedProfileTitle">${familyT("Participant profile")}</h2>

                        <div class="family-profile-switcher" id="familyProfileSwitcher" aria-label="${familyT("Participants")}">
                            <button type="button"
                                    class="family-profile-chip family-profile-child-icon is-active"
                                    data-family-profile-type="SELF"
                                    title="${familyT("Me")}">
                                <span>${familyT("Me")}</span>
                            </button>

                            <button type="button" class="family-profile-add-circle" id="familyAvatarAddBtn" title="${familyT("Add child")}">
                                <span>+</span>
                            </button>
                        </div>
                    </div>

                    <div class="family-profile-static">
                        <span class="family-selected-avatar" id="familySelectedAvatar">
                            ${escapeHTML(currentName.slice(0, 1).toUpperCase())}
                        </span>

                        <div class="family-profile-static-info">
                            <strong id="familySelectedName">${escapeHTML(currentName)}</strong>
                            <small id="familySelectedEmail">${escapeHTML(currentEmail || familyT("Email not found"))}</small>
                        </div>

                        <button
                            type="button"
                            id="familyRemoveParticipantBtn"
                            class="family-remove-participant-btn"
                            title="${familyT("Remove participant")}"
                            hidden
                        >
                            ${familyT("Remove")}
                        </button>

                        <span id="familySelectedParentStatus" class="family-parent-status family-parent-status-empty">
                            ${familyT("Checking...")}
                        </span>
                    </div>
                </section>

                <section class="card family-invite-card">
                    <div class="card-header family-invite-header">
                        <div>
                            <h2>${familyT("Invite participant")}</h2>
                            <p>${familyT("Add a new participant under your control")}</p>
                        </div>

                        <button type="button" class="family-inbox-btn" id="familyInboxBtn" title="${familyT("Invitations")}">
                            ✉
                            <span id="familyInboxBadge" class="family-inbox-badge"></span>
                        </button>
                    </div>

                    <div class="family-inbox-modal" id="familyInboxPanel">
                        <div class="family-inbox-modal-card">
                            <div class="family-inbox-modal-header">
                                <h2>${familyT("Invitations")}</h2>

                                <button type="button" class="family-inbox-close" id="familyInboxCloseBtn">
                                    ×
                                </button>
                            </div>

                            <div id="familyInboxList" class="family-inbox-list">
                                <p>${familyT("No new invitations")}</p>
                            </div>
                        </div>
                    </div>

                    <form id="familyInviteForm" class="family-invite-form">
                        <div class="family-invite-row">
                            <input type="email" id="childEmailInput" placeholder="${familyT("Participant email")}" required>
                            <button type="submit">${familyT("Invite")}</button>
                        </div>
                    </form>
                </section>

            </div>

            <!-- BLOCK 3.2 — GOALS -->
            <section class="card family-goals-card">
                <div class="card-header card-header-row">
                    <div>
                        <h2 id="familyGoalsTitle">${familyT("Participant goals")}</h2>
                        <p id="familyGoalsSubtitle">${familyT("Number, progress and upcoming goals")}</p>
                    </div>

                    <button type="button" class="dashboard-link-btn" id="assignFamilyGoalBtn">
                        ${familyT("+ Set goal")}
                    </button>
                </div>

                <div class="family-goals-summary">
                    <div class="family-goals-number">
                        <span id="familyGoalsSummaryCount">0</span>
                        <small>${familyT("active goals")}</small>
                    </div>

                    <div class="family-goals-preview" id="familyGoalsPreviewList"></div>
                </div>

                <button type="button" class="family-wide-link" id="familyViewChildGoalsBtn">
                    ${familyT("View all goals")} ›
                </button>

                <div class="family-goals-modal" id="familyGoalsModal">
                    <div class="family-goals-modal-card">
                        <div class="family-goals-modal-header">
                            <h2>${familyT("All goals")}</h2>

                            <button type="button" id="familyGoalsModalClose">
                                ×
                            </button>
                        </div>

                        <div id="familyGoalsModalList" class="family-goals-modal-list"></div>
                    </div>
                </div>

            </section>
        </div>

        <div class="family-add-goal-modal" id="familyAddGoalModal">
            <div class="family-add-goal-card">

                <div class="family-add-goal-header">
                    <div>
                        <h2>${familyT("Set goal")}</h2>
                        <p>${familyT("The goal will be added to the selected participant")}</p>
                    </div>

                    <button type="button" id="familyAddGoalClose">
                        ×
                    </button>
                </div>

                <form id="familyAddGoalForm" class="family-add-goal-form">

                    <label>
                        ${familyT("Goal name")}

                        <input
                                type="text"
                                id="familyGoalNameInput"
                                placeholder="${familyT("For example: New laptop")}"
                                required
                        >
                    </label>

                    <label>
                        ${familyT("Goal amount")}

                        <input
                                type="number"
                                id="familyGoalAmountInput"
                                placeholder="${familyT("For example: 1200")}"
                                min="1"
                                required
                        >
                    </label>

                    <label>
                        ${familyT("Goal icon")}

                        <select id="familyGoalIconInput" required>
                            <option value="🎯">🎯 ${familyT("Goal")}</option>
                            <option value="💻">💻 ${familyT("Laptop")}</option>
                            <option value="📱">📱 ${familyT("Phone")}</option>
                            <option value="🚗">🚗 ${familyT("Car")}</option>
                            <option value="🏠">🏠 ${familyT("House")}</option>
                            <option value="✈️">✈️ ${familyT("Travel")}</option>
                            <option value="🎮">🎮 ${familyT("Games")}</option>
                            <option value="🎓">🎓 ${familyT("Study")}</option>
                            <option value="💰">💰 ${familyT("Money")}</option>
                        </select>
                    </label>

                    <button type="submit">
                        ${familyT("Save goal")}
                    </button>

                </form>
            </div>
        </div>

        <div class="family-add-goal-modal" id="familyEditGoalModal">
            <div class="family-add-goal-card">

                <div class="family-add-goal-header">
                    <div>
                        <h2>${familyT("Edit goal")}</h2>
                        <p>${familyT("Update the goal name, amount or icon")}</p>
                    </div>

                    <button type="button" id="familyEditGoalClose">
                        ×
                    </button>
                </div>

                <form id="familyEditGoalForm" class="family-add-goal-form">

                    <input type="hidden" id="familyEditGoalIdInput">

                    <label>
                        ${familyT("Goal name")}
                        <input type="text" id="familyEditGoalNameInput" required>
                    </label>

                    <label>
                        ${familyT("Goal amount")}
                        <input type="number" id="familyEditGoalAmountInput" min="1" required>
                    </label>

                    <label>
                        ${familyT("Goal icon")}
                        <select id="familyEditGoalIconInput" required>
                            <option value="🎯">🎯 ${familyT("Goal")}</option>
                            <option value="💻">💻 ${familyT("Laptop")}</option>
                            <option value="📱">📱 ${familyT("Phone")}</option>
                            <option value="🚗">🚗 ${familyT("Car")}</option>
                            <option value="🏠">🏠 ${familyT("House")}</option>
                            <option value="✈️">✈️ ${familyT("Travel")}</option>
                            <option value="🎮">🎮 ${familyT("Games")}</option>
                            <option value="🎓">🎓 ${familyT("Study")}</option>
                            <option value="💰">💰 ${familyT("Money")}</option>
                        </select>
                    </label>

                    <button type="submit">
                        ${familyT("Save changes")}
                    </button>

                </form>
            </div>
        </div>

        <div class="family-delete-goal-modal" id="familyDeleteGoalModal">
            <div class="family-delete-goal-card">
                <div class="family-delete-goal-icon">!</div>

                <h2 id="familyDeleteGoalTitle">${familyT("Delete goal?")}</h2>

                <p id="familyDeleteGoalText">
                    ${familyT("Participant")}: —
                </p>

                <div class="family-delete-goal-actions">
                    <button type="button" id="familyDeleteGoalCancel">
                        ${familyT("Cancel")}
                    </button>

                    <button type="button" id="familyDeleteGoalConfirm">
                        ${familyT("Delete")}
                    </button>
                </div>
            </div>
        </div>

        <div class="family-add-money-modal" id="familyAddMoneyModal">
            <div class="family-add-money-card">
                <div class="family-add-money-icon">💶</div>

                <h2>${familyT("Add amount")}</h2>
                <p id="familyAddMoneyGoalName">${familyT("Goal")}: —</p>

                <input
                        type="number"
                        id="familyAddMoneyInput"
                        placeholder="${familyT("For example: 25")}"
                        min="1"
                >

                <div class="family-add-money-actions">
                    <button type="button" id="familyAddMoneyCancel">
                        ${familyT("Cancel")}
                    </button>

                    <button type="button" id="familyAddMoneyConfirm">
                        ${familyT("Add")}
                    </button>
                </div>
            </div>
        </div>

        <!-- BLOCK 4 — ANALYTICS -->
        <div class="family-analytics-grid">
            <section class="card family-income-expense-card">
                <div class="card-header card-header-row">
                    <div>
                        <h2>${familyT("Monthly activity")}</h2>
                        <p>${familyT("Daily income and expense movement")}</p>
                    </div>

                    <button
                        type="button"
                        class="dashboard-link-btn"
                        id="familyChartMonthBtn"
                    >
                        ${familyT("This month")}
                    </button>

                    <div class="family-month-modal" id="familyMonthModal">
                        <div class="family-month-card">
                            <div class="family-month-header">
                                <button type="button" id="familyMonthPrevYear">‹</button>
                                <strong id="familyMonthYearLabel">2026</strong>
                                <button type="button" id="familyMonthNextYear">›</button>
                            </div>

                            <div class="family-month-grid" id="familyMonthGrid"></div>

                            <div class="family-month-actions">
                                <button type="button" id="familyMonthCancelBtn">${familyT("Cancel")}</button>
                                <button type="button" id="familyMonthCurrentBtn">${familyT("This month")}</button>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="family-month-dynamics" id="familyMonthDynamics"></div>
            </section>

            <section class="card family-expenses-card">
                <div class="card-header card-header-row">
                    <div>
                        <h2>${familyT("Expenses by category")}</h2>
                        <p>${familyT("Expense structure")}</p>
                    </div>

                    <button type="button" class="dashboard-link-btn" id="familyCategoryMonthBtn">
                        ${familyT("This month")}
                    </button>
                </div>

                <div class="family-expense-layout">
                    <div class="family-donut">
                        <span>0,00 €</span>
                    </div>

                    <ul class="family-category-list"></ul>
                </div>

                <div class="family-expense-total-row">
                    <span>${familyT("Total expenses")}</span>
                    <strong id="familyCategoryTotal">0,00 €</strong>
                </div>
            </section>
        </div>

        <!-- BLOCK 5 — DETAILS -->
        <div class="family-details-grid">
            <section class="card family-activity-card">
                <div class="card-header card-header-row">
                    <h2>${familyT("Recent operations")}</h2>

                    <button type="button" class="dashboard-link-btn" id="familyAllActivityBtn">
                        ${familyT("All")}
                    </button>
                </div>

                <ul id="familyActivityList" class="transaction-list family-activity-list"></ul>

                <div class="family-activity-modal" id="familyActivityModal">
                    <div class="family-activity-modal-card">
                        <div class="family-activity-modal-header">
                            <div>
                                <h2>${familyT("All operations")}</h2>
                                <p>${familyT("Operation history of the selected participant")}</p>
                            </div>

                            <button type="button" id="familyActivityModalClose">
                                ×
                            </button>
                        </div>

                        <div class="family-activity-table">
                            <div class="family-activity-table-head">
                                <span>${familyT("Date")}</span>
                                <span>${familyT("Type")}</span>
                                <span>${familyT("Category")}</span>
                                <span>${familyT("Wallet")}</span>
                                <span>${familyT("Description")}</span>
                                <span>${familyT("Amount")}</span>
                            </div>

                            <div id="familyActivityModalList" class="family-activity-table-body"></div>
                        </div>
                    </div>
                </div>
            </section>

            <section class="card family-recurring-card">
                <div class="card-header card-header-row">
                    <h2>${familyT("Recurring payments")}</h2>

                    <button type="button" class="dashboard-link-btn" id="familyAllRecurringBtn">
                        ${familyT("All")}
                    </button>
                </div>

                <ul id="familyRecurringPaymentsList" class="transaction-list family-detail-list family-recurring-preview-list"></ul>

                <div class="family-recurring-modal" id="familyRecurringModal">
                    <div class="family-recurring-modal-card">
                        <div class="family-recurring-modal-header">
                            <div>
                                <h2>${familyT("All recurring payments")}</h2>
                                <p>${familyT("Recurring payments of the selected participant")}</p>
                            </div>

                            <button type="button" id="familyRecurringModalClose">
                                ×
                            </button>
                        </div>

                        <div class="family-recurring-table">
                            <div class="family-recurring-table-head">
                                <span>${familyT("Name")}</span>
                                <span>${familyT("Category")}</span>
                                <span>${familyT("Wallet")}</span>
                                <span>${familyT("Frequency")}</span>
                                <span>${familyT("Amount")}</span>
                            </div>

                            <div id="familyRecurringModalList" class="family-recurring-table-body"></div>
                        </div>
                    </div>
                </div>
            </section>

            <section class="card family-budget-card">
                <div class="card-header card-header-row">
                    <h2>${familyT("Budget by category")}</h2>

                    <button type="button" class="dashboard-link-btn" id="familyAllBudgetBtn">
                        ${familyT("All")}
                    </button>
                </div>

                <ul id="familyBudgetList" class="transaction-list family-budget-list"></ul>

                <div class="family-budget-modal" id="familyBudgetModal">
                    <div class="family-budget-modal-card">
                        <div class="family-budget-modal-header">
                            <div>
                                <h2>${familyT("All category budgets")}</h2>
                                <p>${familyT("Limits, spending and remaining amount for the selected participant")}</p>
                            </div>

                            <button type="button" id="familyBudgetModalClose">
                                ×
                            </button>
                        </div>

                        <div class="family-budget-table">
                            <div class="family-budget-table-head">
                                <span>${familyT("Category")}</span>
                                <span>${familyT("Spent")}</span>
                                <span>${familyT("Limit")}</span>
                                <span>${familyT("Remaining")}</span>
                                <span>${familyT("Progress")}</span>
                            </div>

                            <div id="familyBudgetModalList" class="family-budget-table-body"></div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    `;

    bindFamilyPageEvents();
    applyFamilyLanguage();
}


// ==================================================
// BLOCK 3 — PAGE EVENTS
// Connects buttons, forms and modal controls to Family page actions.
// ==================================================

function bindFamilyPageEvents() {
    document.getElementById("familyAvatarAddBtn")?.addEventListener("click", function () {
        focusFamilyInviteInput();
    });

    document.getElementById("familyInboxBtn")?.addEventListener("click", function () {
        document.getElementById("familyInboxPanel")?.classList.toggle("is-open");
    });

    document.getElementById("familyRemoveParticipantBtn")?.addEventListener("click", removeSelectedFamilyParticipant);

    document.querySelectorAll("[data-family-profile-type='SELF']").forEach(button => {
        button.addEventListener("click", function () {
            const email = getLoggedInUser() || "";

            setFamilyProfileActive(button);

            setFamilySelectedProfile({
                type: "SELF",
                name: email ? email.split("@")[0] : familyT("You"),
                email
            });

            loadSelfFamilyPanelFromCurrentUser();
        });
    });

    document.getElementById("assignFamilyGoalBtn")?.addEventListener("click", function () {
        openFamilyGoalModal();
    });

    document.getElementById("familyAddGoalClose")?.addEventListener("click", function () {
        closeFamilyGoalModal();
    });

    document.getElementById("familyAddGoalModal")?.addEventListener("click", function (event) {
        if (event.target.id === "familyAddGoalModal") {
            closeFamilyGoalModal();
        }
    });

    document.getElementById("familyAddGoalForm")?.addEventListener("submit", handleFamilyGoalSubmit);

    document.getElementById("familyDeleteGoalCancel")?.addEventListener("click", function () {
        closeDeleteGoalConfirmModal();
    });

    document.getElementById("familyDeleteGoalModal")?.addEventListener("click", function (event) {
        if (event.target.id === "familyDeleteGoalModal") {
            closeDeleteGoalConfirmModal();
        }
    });

    document.getElementById("familyDeleteGoalConfirm")?.addEventListener("click", async function () {

        if (!window.goalIdToDelete) return;

        await deleteFamilyGoal(window.goalIdToDelete);

        closeDeleteGoalConfirmModal();
    });

    document.getElementById("familyViewChildGoalsBtn")?.addEventListener("click", function () {
        document.getElementById("familyGoalsModal")?.classList.add("is-open");
    });

    document.getElementById("familyGoalsModalClose")?.addEventListener("click", function () {
        document.getElementById("familyGoalsModal")?.classList.remove("is-open");
    });

    getFamilyInviteForm()?.addEventListener("submit", handleFamilyInviteSubmit);

    document.getElementById("familyInboxCloseBtn")?.addEventListener("click", function () {
        document.getElementById("familyInboxPanel")?.classList.remove("is-open");
    });

    document.getElementById("familyEditGoalClose")?.addEventListener("click", function () {
        closeEditGoalModal();
    });

    document.getElementById("familyEditGoalModal")?.addEventListener("click", function (event) {
        if (event.target.id === "familyEditGoalModal") {
            closeEditGoalModal();
        }
    });

    document.getElementById("familyEditGoalForm")?.addEventListener("submit", handleFamilyEditGoalSubmit);

    document.getElementById("familyAddMoneyCancel")?.addEventListener("click", closeAddMoneyGoalModal);

    document.getElementById("familyAddMoneyConfirm")?.addEventListener("click", confirmAddMoneyToFamilyGoal);

    document.getElementById("familyAddMoneyModal")?.addEventListener("click", function (event) {
        if (event.target.id === "familyAddMoneyModal") {
            closeAddMoneyGoalModal();
        }
    });

    document.getElementById("familyAllActivityBtn")?.addEventListener("click", function () {
        openFamilyActivityModal();
    });

    document.getElementById("familyActivityModalClose")?.addEventListener("click", function () {
        closeFamilyActivityModal();
    });

    document.getElementById("familyActivityModal")?.addEventListener("click", function (event) {
        if (event.target.id === "familyActivityModal") {
            closeFamilyActivityModal();
        }
    });

    document.getElementById("familyAllRecurringBtn")?.addEventListener("click", function () {
        openFamilyRecurringModal();
    });

    document.getElementById("familyRecurringModalClose")?.addEventListener("click", function () {
        closeFamilyRecurringModal();
    });

    document.getElementById("familyRecurringModal")?.addEventListener("click", function (event) {
        if (event.target.id === "familyRecurringModal") {
            closeFamilyRecurringModal();
        }
    });

    document.getElementById("familyAllBudgetBtn")?.addEventListener("click", function () {
        openFamilyBudgetModal();
    });

    document.getElementById("familyBudgetModalClose")?.addEventListener("click", function () {
        closeFamilyBudgetModal();
    });

    document.getElementById("familyBudgetModal")?.addEventListener("click", function (event) {
        if (event.target.id === "familyBudgetModal") {
            closeFamilyBudgetModal();
        }
    });

    bindFamilyMonthPicker();
}


function focusFamilyInviteInput() {
    const input = getChildEmailInput();

    input?.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

    setTimeout(function () {
        input?.focus();
    }, 250);
}


// ==================================================
// BLOCK 4 — PROFILE HELPERS
// Builds profile labels, avatar text and participant state.
// ==================================================

function setFamilyProfileActive(activeButton) {
    document.querySelectorAll("#familyProfileSwitcher .family-profile-chip").forEach(button => {
        button.classList.toggle("is-active", button === activeButton);
    });
}

// ==================================================
// BLOCK 4.1 — SET SELECTED PROFILE
// Updates the selected profile card and reloads participant data.
// ==================================================

function setFamilySelectedProfile(profile) {
    const name = safeText(profile.name, familyT("Participant"));
    const email = safeText(profile.email, familyT("Email not found"));
    const type = profile.type || "SELF";

    window.familySelectedProfile = {
        ...profile,
        name,
        email,
        type
    };

    const avatar = document.getElementById("familySelectedAvatar");
    const nameElement = document.getElementById("familySelectedName");
    const emailElement = document.getElementById("familySelectedEmail");
    const parentStatusElement = document.getElementById("familySelectedParentStatus");
    const goalsTitle = document.getElementById("familyGoalsTitle");
    const goalsSubtitle = document.getElementById("familyGoalsSubtitle");
    const goalButton = document.getElementById("assignFamilyGoalBtn");
    const removeButton = document.getElementById("familyRemoveParticipantBtn");

    if (avatar) avatar.textContent = name.slice(0, 1).toUpperCase();
    if (nameElement) nameElement.textContent = name;
    if (emailElement) emailElement.textContent = email;

    if (parentStatusElement) {
        parentStatusElement.textContent = familyT("Loading...");
        parentStatusElement.className = "family-parent-status family-parent-status-empty";
    }

    if (goalsTitle) {
        goalsTitle.textContent = type === "CHILD"
            ? `${familyT("Goals for")} ${name}`
            : familyT("Goals assigned to you");
    }

    if (goalsSubtitle) {
        goalsSubtitle.textContent = "";
        goalsSubtitle.style.display = "none";
    }

    if (goalButton) {
        if (type === "CHILD") {
            goalButton.style.display = "";
            goalButton.textContent = familyT("+ Set goal");
        } else {
            goalButton.style.display = "none";
        }
    }

    if (removeButton) {
        removeButton.hidden = type !== "CHILD";
        removeButton.textContent = familyT("Remove");
        removeButton.title = familyT("Remove participant");
    }
}


// ==================================================
// BLOCK 5 — PARENT STATUS
// Shows whether the selected participant is connected to the current user.
// ==================================================

function renderFamilyParentStatus(parents = []) {
    const parentStatusElement = document.getElementById("familySelectedParentStatus");

    if (!parentStatusElement) return;

    if (!Array.isArray(parents) || parents.length === 0) {
        parentStatusElement.textContent = familyT("Not connected");
        parentStatusElement.className = "family-parent-status family-parent-status-empty";
        return;
    }

    const parentNames = parents
        .map(link => safeText(link.parent?.name || link.parent?.email, familyT("Parent")))
        .filter(Boolean);

    parentStatusElement.innerHTML = parentNames.length === 1
        ? `${familyT("Access")}: ✓ ${escapeHTML(parentNames[0])}`
        : `
        ${familyT("Access")}:
        ${parentNames.map(name => `✓ ${escapeHTML(name)}`).join(" · ")}
    `;
    parentStatusElement.className = "family-parent-status family-parent-status-active";
}


// ==================================================
// BLOCK 6 — DATA LOADING
// Loads children, wallets, transactions, goals, budgets and recurring payments.
// ==================================================
function getFamilyGoalsOnly(goals = []) {
    return (Array.isArray(goals) ? goals : []).filter(goal =>
        goal.source === "FAMILY"
    );
}

async function loadSelfProfile() {
    const email = getLoggedInUser();

    if (!email) return;

    const [parentsResponse, goalsResponse] = await Promise.all([
        fetch(`/family-links/my-parents?childEmail=${encodeURIComponent(email)}`),
        fetch(`/goals?email=${encodeURIComponent(email)}`)
    ]);

    const parents = parentsResponse.ok ? await parentsResponse.json() : [];
    const allGoals = goalsResponse.ok ? await goalsResponse.json() : [];
    const familyGoals = getFamilyGoalsOnly(allGoals);

    await loadSelfFamilyPanel(email, parents, familyGoals);
}


async function loadFamilyDashboardData() {
    const email = getLoggedInUser();

    if (!email) return;

    const currentName = email.split("@")[0];

    const [
        childrenResponse,
        parentsResponse,
        pendingResponse
    ] = await Promise.all([
        fetch(`/family-links/my-children?parentEmail=${encodeURIComponent(email)}`),
        fetch(`/family-links/my-parents?childEmail=${encodeURIComponent(email)}`),
        fetch(`/family-links/my-pending?childEmail=${encodeURIComponent(email)}`),
    ]);

    const children = childrenResponse.ok ? await childrenResponse.json() : [];
    const parents = parentsResponse.ok ? await parentsResponse.json() : [];
    const pendingInvites = pendingResponse.ok ? await pendingResponse.json() : [];

    setFamilySelectedProfile({
        type: "SELF",
        name: currentName,
        email,
        role: "self"
    });

    renderFamilyParentStatus(parents);
    renderFamilyProfileSwitcherChildren(children);
    renderFamilyConnectedChildrenList(children);

    await loadSelfProfile();

    renderFamilyInboxInvites(pendingInvites);
}

async function loadSelfFamilyPanelFromCurrentUser() {
    await loadSelfProfile();
}

async function loadSelfFamilyPanel(email, parents = [], ownGoals = []) {
    if (!email) return;

    const [
        transactionsResponse,
        recurringResponse,
        budgetResponse,
        walletsResponse
    ] = await Promise.all([
        fetch(`/transactions?email=${encodeURIComponent(email)}`),
        fetch(`/recurring-payments?email=${encodeURIComponent(email)}`),
        fetch(`/budget-limits?email=${encodeURIComponent(email)}`),
        fetch(`/wallets?email=${encodeURIComponent(email)}`)
    ]);

    const transactions = transactionsResponse.ok ? await transactionsResponse.json() : [];
    const recurringPayments = recurringResponse.ok ? await recurringResponse.json() : [];
    const budgetLimits = budgetResponse.ok ? await budgetResponse.json() : [];
    const wallets = walletsResponse.ok ? await walletsResponse.json() : [];

    window.familyCurrentTransactions = transactions;
    window.familyCurrentWallets = wallets;

    const summary = getFamilySummaryFromTransactions(
        transactions,
        wallets
    );

    renderFamilyParentStatus(parents);
    renderFamilyKpi(summary);
    renderFamilySelectedGoalsPreview(ownGoals);
    renderFamilyGoalsModal(ownGoals);
    renderFamilyCategories(getTransactionsCategoryTotals(transactions, wallets));
    renderFamilyActivityFromTransactions(transactions);
    renderFamilyRecurringPayments(recurringPayments);
    renderFamilyBudgetLimits(
        budgetLimits,
        transactions,
        wallets
    );
    renderFamilyIncomeExpenseChart(
        transactions,
        wallets
    );
}

async function loadFamilyPanelByEmail(email) {
    if (!email) return;

    const [
        transactionsResponse,
        recurringResponse,
        budgetResponse,
        goalsResponse,
        parentsResponse,
        walletsResponse
    ] = await Promise.all([
        fetch(`/transactions?email=${encodeURIComponent(email)}`),
        fetch(`/recurring-payments?email=${encodeURIComponent(email)}`),
        fetch(`/budget-limits?email=${encodeURIComponent(email)}`),
        fetch(`/goals?email=${encodeURIComponent(email)}`),
        fetch(`/family-links/my-parents?childEmail=${encodeURIComponent(email)}`),
        fetch(`/wallets?email=${encodeURIComponent(email)}`)
    ]);

    const parents = parentsResponse.ok
        ? await parentsResponse.json()
        : [];

    const transactions = transactionsResponse.ok ? await transactionsResponse.json() : [];
    const recurringPayments = recurringResponse.ok ? await recurringResponse.json() : [];
    const budgetLimits = budgetResponse.ok ? await budgetResponse.json() : [];

    const allGoals = goalsResponse.ok
        ? await goalsResponse.json()
        : [];

    const wallets = walletsResponse.ok
        ? await walletsResponse.json()
        : [];

    const goals = allGoals.filter(goal =>
        goal.source === "FAMILY"
    );

    window.familyCurrentTransactions = transactions;
    window.familyCurrentWallets = wallets;

    const summary = getFamilySummaryFromTransactions(
        transactions,
        wallets
    );

    /* FIRST update access status */
    renderFamilyParentStatus(parents);

    /* THEN render the remaining data */
    renderFamilyKpi(summary);
    renderFamilySelectedGoalsPreview(goals);
    renderFamilyGoalsModal(goals);
    renderFamilyCategories(
        getTransactionsCategoryTotals(transactions, wallets)
    );
    renderFamilyActivityFromTransactions(transactions);
    renderFamilyRecurringPayments(recurringPayments);
    renderFamilyBudgetLimits(
        budgetLimits,
        transactions,
        wallets
    );
    renderFamilyIncomeExpenseChart(
        transactions,
        wallets
    );
}


// ==================================================
// BLOCK 7 — CHILDREN
// Loads connected children and renders participant switcher buttons.
// ==================================================

async function loadMyChildren() {
    const parentEmail = getLoggedInUser();

    if (!parentEmail) return;

    const response = await fetch(`/family-links/my-children?parentEmail=${encodeURIComponent(parentEmail)}`);

    if (!response.ok) {
        const myChildrenList = getMyChildrenList();
        if (myChildrenList) myChildrenList.innerHTML = `<li>${familyT("Failed to load children")}</li>`;
        return;
    }

    const links = await response.json();

    renderFamilyProfileSwitcherChildren(links);
    renderFamilyConnectedChildrenList(links);
}

function renderFamilyProfileSwitcherChildren(links = []) {
    const switcher = document.getElementById("familyProfileSwitcher");
    const addButton = document.getElementById("familyAvatarAddBtn");

    if (!switcher || !addButton) return;

    switcher.querySelectorAll("[data-family-profile-type='CHILD']").forEach(button => {
        button.remove();
    });

    const safeLinks = Array.isArray(links) ? links : [];

    safeLinks.forEach(link => {
        const child = link.child;

        if (!child) return;

        const childName = safeText(child.name || child.email, familyT("Child"));
        const childEmail = safeText(child.email, "");

        const button = document.createElement("button");

        button.type = "button";
        button.className = "family-profile-chip family-profile-child-icon";
        button.dataset.familyProfileType = "CHILD";
        button.dataset.familyChildId = child.id;
        button.title = childName;

        button.innerHTML = `
            <span>${escapeHTML(childName.slice(0, 1).toUpperCase())}</span>
        `;

        button.addEventListener("click", function () {
            setFamilyProfileActive(button);

            setFamilySelectedProfile({
                type: "CHILD",
                id: child.id,
                linkId: link.id,
                name: childName,
                email: childEmail,
                role: "child"
            });

            loadFamilyPanelByEmail(childEmail);
        });

        switcher.insertBefore(button, addButton);
    });
}

function renderFamilyConnectedChildrenList(children = []) {
    const myChildrenList = getMyChildrenList();

    if (!myChildrenList) return;

    const safeChildren = Array.isArray(children) ? children : [];

    if (safeChildren.length === 0) {
        myChildrenList.innerHTML = `<li>${familyT("No connected children yet")}</li>`;
        return;
    }

    myChildrenList.innerHTML = "";

    safeChildren.forEach(link => {
        const child = link.child;

        if (!child) return;

        const childName = safeText(child.name || child.email, familyT("Child"));
        const childEmail = safeText(child.email, "");

        const li = document.createElement("li");

        li.innerHTML = `
            <div class="family-member-row">
                <span class="family-member-avatar">
                    ${escapeHTML(childName.slice(0, 1).toUpperCase())}
                </span>

                <div>
                    <strong>${escapeHTML(childName)}</strong>
                    <small>${escapeHTML(childEmail)}</small>
                </div>

                <button type="button" class="family-member-open-btn">
                    ${familyT("Open")}
                </button>
            </div>
        `;

        li.querySelector("button")?.addEventListener("click", function () {
            const profileButton = document.querySelector(`[data-family-child-id="${child.id}"]`);

            if (profileButton) {
                setFamilyProfileActive(profileButton);
            }

            setFamilySelectedProfile({
                type: "CHILD",
                id: child.id,
                linkId: link.id,
                name: childName,
                email: childEmail,
                role: "child"
            });

            loadFamilyPanelByEmail(childEmail);
        });

        myChildrenList.appendChild(li);
    });
}


async function removeSelectedFamilyParticipant() {
    const parentEmail = requireLogin();
    const selectedProfile = window.familySelectedProfile;

    if (!parentEmail || !isRemovableFamilyParticipant(selectedProfile)) {
        return;
    }

    const confirmed = await showFamilyConfirm({
        title: "Remove participant?",
        message: "This participant will be removed from your control list.",
        confirmText: "Remove participant",
        cancelText: "Cancel"
    });

    if (!confirmed) return;

    const removed = await requestRemoveFamilyParticipant(parentEmail, selectedProfile);

    if (!removed) {
        await showFamilyMessage({
            type: "error",
            title: "Error",
            message: "Failed to remove participant"
        });
        return;
    }

    await loadFamilyDashboardData();

    await showFamilyMessage({
        type: "success",
        title: "Done",
        message: "Participant removed"
    });
}

function isRemovableFamilyParticipant(profile) {
    return Boolean(profile && profile.type === "CHILD" && profile.email);
}

async function requestRemoveFamilyParticipant(parentEmail, profile) {
    const urls = getFamilyRemoveParticipantUrls(parentEmail, profile);

    for (const url of urls) {
        const response = await fetch(url, { method: "DELETE" });

        if (response.ok) {
            return true;
        }
    }

    return false;
}

function getFamilyRemoveParticipantUrls(parentEmail, profile) {
    const parent = encodeURIComponent(parentEmail);
    const child = encodeURIComponent(profile.email || "");
    const urls = [];

    if (profile.linkId) {
        urls.push(`/family-links/${profile.linkId}?parentEmail=${parent}`);
    }

    urls.push(`/family-links?parentEmail=${parent}&childEmail=${child}`);
    urls.push(`/family-links/remove?parentEmail=${parent}&childEmail=${child}`);

    return urls;
}


// ==================================================
// BLOCK 8 — INVITES
// Sends, loads and handles participant invitations.
// ==================================================

async function handleFamilyInviteSubmit(event) {
    event.preventDefault();

    const parentEmail = requireLogin();

    if (!parentEmail) return;

    const childEmailInput = getChildEmailInput();
    const childEmail = childEmailInput.value.trim();

    if (!childEmail) {
        await showFamilyMessage({ type: "error", title: "Error", message: "Enter the child's email" });
        return;
    }

    const response = await fetch("/family-links/invite", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            parentEmail,
            childEmail
        })
    });

    if (!response.ok) {
        await showFamilyMessage({ type: "error", title: "Error", message: "Failed to send invitation" });
        return;
    }

    childEmailInput.value = "";

    await loadFamilyDashboardData();

    await showFamilyMessage({ type: "success", title: "Done", message: "Invitation sent" });
}

async function loadPendingInvites() {
    const childEmail = getLoggedInUser();

    if (!childEmail) return;

    const response = await fetch(`/family-links/my-pending?childEmail=${encodeURIComponent(childEmail)}`);

    if (!response.ok) {
        renderFamilyInboxInvites([]);
        return;
    }

    const invites = await response.json();

    renderFamilyInboxInvites(invites);
}

function renderFamilyInboxInvites(pendingInvites = []) {
    const inboxList = document.getElementById("familyInboxList");
    const inboxBadge = document.getElementById("familyInboxBadge");

    if (!inboxList || !inboxBadge) return;

    const invites = Array.isArray(pendingInvites) ? pendingInvites : [];

    inboxList.innerHTML = "";

    if (invites.length === 0) {
        inboxBadge.textContent = "";
        inboxBadge.classList.remove("is-visible");

        inboxList.innerHTML = `
            <p>${familyT("No new invitations")}</p>
        `;
        return;
    }

    inboxBadge.textContent = String(invites.length);
    inboxBadge.classList.add("is-visible");

    invites.forEach(invite => {
        const parentName = safeText(invite.parent?.name || invite.parent?.email, familyT("User"));

        const item = document.createElement("div");
        item.className = "family-invite-message";

        item.innerHTML = `
            <div>
                <strong>${familyT("Control request")}</strong>
                <small>${escapeHTML(parentName)} ${familyT("wants to connect to your profile")}</small>
            </div>

            <div class="family-invite-actions">
                <button type="button" class="family-invite-accept">${familyT("Accept")}</button>
                <button type="button" class="family-invite-decline">${familyT("Decline")}</button>
            </div>
        `;

        item.querySelector(".family-invite-accept")?.addEventListener("click", async function () {
            const childEmail = getLoggedInUser();

            const acceptResponse = await fetch(
                `/family-links/${invite.id}/accept?childEmail=${encodeURIComponent(childEmail)}`,
                { method: "POST" }
            );

            if (!acceptResponse.ok) {
                await showFamilyMessage({ type: "error", title: "Error", message: "Failed to accept invitation" });
                return;
            }

            await loadPendingInvites();
            await loadMyChildren();
            await loadFamilyDashboardData();

            await showFamilyMessage({ type: "success", title: "Done", message: "Invitation accepted" });
        });

        item.querySelector(".family-invite-decline")?.addEventListener("click", function () {
            showFamilyMessage({ type: "info", title: "Done", message: "Declining is not connected to the backend yet" });
        });

        inboxList.appendChild(item);
    });
}


// ==================================================
// BLOCK 9 — KPI
// Calculates and renders balance, income and expense KPI cards.
// ==================================================

function getFamilySummaryFromTransactions(
    transactions = [],
    wallets = []
) {
    const list = Array.isArray(transactions) ? transactions : [];
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const activeWallets = (Array.isArray(wallets) ? wallets : [])
        .filter(wallet => !wallet.archived);

    const realBalance = activeWallets.reduce(
        (sum, wallet) =>
            sum + Number(wallet.balance || 0),
        0
    );


    const currentMonthTransactions = list.filter(transaction => {
        const date = new Date(transaction.date);

        return !Number.isNaN(date.getTime())
            && date.getMonth() === currentMonth
            && date.getFullYear() === currentYear;
    });

    const incomeCategories = [
        "GEHALT",
        "SALARY",
        "FREELANCE",
        "INCOME",
        "LOHN",
        "PAYMENT"
    ];

    const activeWalletKeys = new Set(
        activeWallets.flatMap(wallet => [
            String(wallet.name || "").trim(),
            `CUSTOM_WALLET_${wallet.id}`
        ])
    );

    const monthIncome = currentMonthTransactions
        .filter(transaction => {
            const walletName = String(
                transaction.accountType || ""
            ).trim();

            const walletExists =
                walletName === ""
                || activeWalletKeys.has(walletName);

            return transaction.type === "INCOME"
                && walletExists;
        })
        .reduce(
            (sum, transaction) =>
                sum + Number(transaction.amount || 0),
            0
        );

    const monthExpense = currentMonthTransactions
        .filter(transaction => {

            const normalizedCategory = normalizeCategory(transaction.category);

            const walletName = String(
                transaction.accountType || ""
            ).trim();

            const walletExists =
                walletName === ""
                || activeWalletKeys.has(walletName);

            return transaction.type === "EXPENSE"
                && walletExists
                && !incomeCategories.includes(normalizedCategory);
        })

        .reduce(
            (sum, transaction) =>
                sum + Number(transaction.amount || 0),
            0
        );

    return {
        balance: realBalance,
        totalIncome: monthIncome,
        totalExpense: monthExpense
    };
}

function renderFamilyKpi(summary = {}) {
    const balanceElement = document.getElementById("familyKpiBalance");
    const incomeElement = document.getElementById("familyKpiIncome");
    const expenseElement = document.getElementById("familyKpiExpense");

    if (balanceElement) balanceElement.textContent = formatMoney(summary.balance || 0);
    if (incomeElement) incomeElement.textContent = formatMoney(summary.totalIncome || 0);
    if (expenseElement) expenseElement.textContent = formatMoney(summary.totalExpense || 0);
}


// ==================================================
// BLOCK 10 — GOALS
// Creates, edits, funds and deletes participant goals.
// ==================================================
function openFamilyGoalModal() {
    document.getElementById("familyAddGoalModal")
        ?.classList.add("is-open");

    setTimeout(function () {
        document.getElementById("familyGoalNameInput")?.focus();
    }, 120);
}

function closeFamilyGoalModal() {
    document.getElementById("familyAddGoalModal")
        ?.classList.remove("is-open");

    document.getElementById("familyAddGoalForm")?.reset();
}

async function handleFamilyGoalSubmit(event) {
    event.preventDefault();

    const selectedEmail = document.getElementById("familySelectedEmail")
        ?.textContent
        ?.trim();

    if (!selectedEmail || selectedEmail === getLoggedInUser()) {
        await showFamilyMessage({ type: "error", title: "Error", message: "Select a participant first." });
        return;
    }

    const goalName = document.getElementById("familyGoalNameInput")
        ?.value
        ?.trim();

    const targetAmount = document.getElementById("familyGoalAmountInput")
        ?.value
        ?.trim();

    const goalIcon = document.getElementById("familyGoalIconInput")
        ?.value
        ?.trim() || "🎯";

    if (!goalName || !targetAmount) {
        await showFamilyMessage({ type: "error", title: "Error", message: "Fill in all fields" });
        return;
    }

    await createFamilyGoalForChild(
        selectedEmail,
        goalName,
        targetAmount,
        goalIcon
    );

    closeFamilyGoalModal();
}

async function createFamilyGoalForChild(childEmail, goalName, targetAmount, goalIcon = "🎯") {
    const response = await fetch(`/goals?email=${encodeURIComponent(childEmail)}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            name: goalName,
            targetAmount: Number(targetAmount),
            currentAmount: 0,
            monthlySaving: 0,
            icon: goalIcon,
            source: "FAMILY"
        })
    });

    if (!response.ok) {
        await showFamilyMessage({ type: "error", title: "Error", message: "Failed to create goal" });
        return;
    }

    await loadFamilyPanelByEmail(childEmail);
}

window.goalIdToDelete = null;
window.goalToEdit = null;

function openDeleteGoalConfirmModal(goalId, goalName) {
    window.goalIdToDelete = goalId;

    const participantName = document.getElementById("familySelectedName")
        ?.textContent
        ?.trim();

    const title = document.getElementById("familyDeleteGoalTitle");
    const text = document.getElementById("familyDeleteGoalText");

    if (title) {
        title.textContent = `${familyT("Delete goal")} "${goalName || familyT("Untitled")}"?`;
    }

    if (text) {
        text.textContent = `${familyT("Participant")}: ${participantName || familyT("not selected")}`;
    }

    document.getElementById("familyDeleteGoalModal")
        ?.classList.add("is-open");
}

function closeDeleteGoalConfirmModal() {
    window.goalIdToDelete = null;

    document.getElementById("familyDeleteGoalModal")
        ?.classList.remove("is-open");
}

function openEditGoalModal(goal) {
    document.getElementById("familyEditGoalIdInput").value = goal.id || "";
    document.getElementById("familyEditGoalNameInput").value = goal.name || "";
    document.getElementById("familyEditGoalAmountInput").value = goal.targetAmount || "";
    document.getElementById("familyEditGoalIconInput").value = goal.icon || "🎯";

    window.goalToEdit = goal;

    document.getElementById("familyEditGoalModal")
        ?.classList.add("is-open");
}

function closeEditGoalModal() {
    window.goalToEdit = null;

    document.getElementById("familyEditGoalModal")
        ?.classList.remove("is-open");

    document.getElementById("familyEditGoalForm")?.reset();
}

async function handleFamilyEditGoalSubmit(event) {
    event.preventDefault();

    const oldGoal = window.goalToEdit || {};

    const goalId = document.getElementById("familyEditGoalIdInput")?.value;
    const name = document.getElementById("familyEditGoalNameInput")?.value?.trim();
    const targetAmount = document.getElementById("familyEditGoalAmountInput")?.value;
    const icon = document.getElementById("familyEditGoalIconInput")?.value || "🎯";

    if (!goalId || !name || !targetAmount) {
        await showFamilyMessage({ type: "error", title: "Error", message: "Fill in all fields" });
        return;
    }

    await updateFamilyGoal(goalId, {
        ...oldGoal,
        name,
        targetAmount: Number(targetAmount),
        currentAmount: Number(oldGoal.currentAmount || 0),
        monthlySaving: Number(oldGoal.monthlySaving || 0),
        icon,
        source: "FAMILY"
    });

    closeEditGoalModal();
}

async function updateFamilyGoal(goalId, goalData) {
    const response = await fetch(`/goals/${goalId}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(goalData)
    });

    if (!response.ok) {
        await showFamilyMessage({ type: "error", title: "Error", message: "Failed to edit goal" });
        return;
    }

    const selectedEmail = document.getElementById("familySelectedEmail")
        ?.textContent
        ?.trim();

    if (!selectedEmail) return;

    await loadFamilyPanelByEmail(selectedEmail);
}

window.goalToAddMoney = null;

function openAddMoneyGoalModal(goal) {
    window.goalToAddMoney = goal;

    const goalName = document.getElementById("familyAddMoneyGoalName");
    const input = document.getElementById("familyAddMoneyInput");

    if (goalName) {
        goalName.textContent = `${familyT("Goal")}: ${goal.name || familyT("Untitled")}`;
    }

    if (input) {
        input.value = "";
    }

    document.getElementById("familyAddMoneyModal")
        ?.classList.add("is-open");

    setTimeout(function () {
        input?.focus();
    }, 120);
}

function closeAddMoneyGoalModal() {
    window.goalToAddMoney = null;

    document.getElementById("familyAddMoneyModal")
        ?.classList.remove("is-open");

    const input = document.getElementById("familyAddMoneyInput");

    if (input) {
        input.value = "";
    }
}

async function confirmAddMoneyToFamilyGoal() {
    const goal = window.goalToAddMoney;
    const input = document.getElementById("familyAddMoneyInput");

    if (!goal || !input) return;

    const amountToAdd = Number(String(input.value).replace(",", "."));

    if (!amountToAdd || amountToAdd <= 0) {
        await showFamilyMessage({ type: "error", title: "Error", message: "Enter a valid amount" });
        return;
    }

    const newCurrentAmount = Number(goal.currentAmount || 0) + amountToAdd;

    await updateFamilyGoal(goal.id, {
        ...goal,
        currentAmount: newCurrentAmount,
        source: "FAMILY"
    });

    closeAddMoneyGoalModal();
}


async function deleteFamilyGoal(goalId) {
    if (!goalId) return;

    const response = await fetch(`/goals/${goalId}`, {
        method: "DELETE"
    });

    if (!response.ok) {
        await showFamilyMessage({ type: "error", title: "Error", message: "Failed to delete goal" });
        return;
    }

    const selectedEmail = document.getElementById("familySelectedEmail")
        ?.textContent
        ?.trim();

    if (!selectedEmail) return;

    await loadFamilyPanelByEmail(selectedEmail);
}

// ==================================================
// BLOCK 10.1 — GOALS PREVIEW
// Renders compact goal previews for the selected participant.
// ==================================================

function renderFamilySelectedGoalsPreview(goals = []) {
    const goalsPreviewList = document.getElementById("familyGoalsPreviewList");
    const goalsSummaryCount = document.getElementById("familyGoalsSummaryCount");

    if (!goalsPreviewList) return;

    const safeGoals = Array.isArray(goals) ? goals : [];
    const canManageGoal = isChildProfileSelected();

    if (goalsSummaryCount) {
        goalsSummaryCount.textContent = String(safeGoals.length);

        const goalsNumberBox = goalsSummaryCount.closest(".family-goals-number");

        if (goalsNumberBox) {
            goalsNumberBox.classList.toggle("has-goals", safeGoals.length > 0);
            goalsNumberBox.classList.toggle("is-empty", safeGoals.length === 0);
        }
    }

    goalsPreviewList.innerHTML = "";

    if (safeGoals.length === 0) {
        const emptyGoalText = canManageGoal
            ? familyT("Add the first goal for the selected participant")
            : familyT("No goals have been assigned to you yet");

        goalsPreviewList.innerHTML = `
            <div class="family-goals-empty-state">
                <span class="family-goals-empty-icon">🎯</span>

                <div>
                    <strong>${familyT("No goals yet")}</strong>
                    <p>${emptyGoalText}</p>
                </div>
            </div>
        `;

        return;
    }

    safeGoals.slice(0, 4).forEach(goal => {
        const current = Number(goal.currentAmount || 0);
        const target = Number(goal.targetAmount || 0);
        const progress = target > 0 ? Math.min((current / target) * 100, 100) : 0;

        const goalRow = document.createElement("div");
        goalRow.className = "family-goal-row";

        goalRow.innerHTML = `
            <span class="family-goal-icon">
                ${escapeHTML(goal.icon || "🎯")}
            </span>

            <div class="family-goal-content">
                <div class="family-goal-topline">
                    <strong>${escapeHTML(safeText(goal.name, familyT("Financial goal")))}</strong>

                    <div class="family-goal-actions">
                        ${canManageGoal ? `
                            <button type="button" class="family-goal-edit-small-btn" data-goal-id="${goal.id}">
                                ✎
                            </button>

                            <button type="button" class="family-goal-delete-btn" data-goal-id="${goal.id}">
                                ×
                            </button>
                        ` : `
                            <button type="button" class="family-goal-add-money-btn" data-goal-id="${goal.id}">
                                +
                            </button>
                        `}
                    </div>
                </div>

                <div class="family-goal-progress-line">
                    <div class="family-goal-progress">
                        <i style="width:${progress}%"></i>
                    </div>

                    <b>${progress.toFixed(0)}%</b>
                </div>

                <p class="family-goal-collected">
                    ${formatMoney(current)} ${familyT("of")} ${formatMoney(target)}
                </p>
            </div>
        `;

        goalsPreviewList.appendChild(goalRow);

        if (canManageGoal) {
            goalRow.querySelector(".family-goal-edit-small-btn")?.addEventListener("click", function () {
                openEditGoalModal(goal);
            });

            goalRow.querySelector(".family-goal-delete-btn")?.addEventListener("click", function () {
                openDeleteGoalConfirmModal(goal.id, goal.name);
            });
        } else {
            goalRow.querySelector(".family-goal-add-money-btn")?.addEventListener("click", function () {
                openAddMoneyGoalModal(goal);
            });
        }
    });
}


function isChildProfileSelected() {
    const activeButton = document.querySelector("#familyProfileSwitcher .family-profile-chip.is-active");

    return activeButton?.dataset.familyProfileType === "CHILD";
}

// ==================================================
// BLOCK 10.2 — ALL GOALS MODAL
// Renders the full goals list inside the modal window.
// ==================================================

function renderFamilyGoalsModal(goals = []) {
    const modalList = document.getElementById("familyGoalsModalList");

    if (!modalList) return;

    const safeGoals = Array.isArray(goals) ? goals : [];
    const canManageGoal = isChildProfileSelected();

    modalList.innerHTML = "";

    if (safeGoals.length === 0) {
        modalList.innerHTML = `
            <p>${familyT("No goals yet")}</p>
        `;
        return;
    }

    safeGoals.forEach(goal => {
        const current = Number(goal.currentAmount || 0);
        const target = Number(goal.targetAmount || 0);
        const progress = target > 0 ? Math.min((current / target) * 100, 100) : 0;

        const item = document.createElement("div");
        item.className = "family-modal-goal-item";

        item.innerHTML = `
            <div class="family-modal-goal-content">
                <span class="family-modal-goal-icon">
                    ${escapeHTML(goal.icon || "🎯")}
                </span>

                <div class="family-modal-goal-body">
                    <div class="family-modal-goal-top">
                        <strong>${escapeHTML(safeText(goal.name, familyT("Goal")))}</strong>

                        <div class="family-modal-goal-actions">
                            ${canManageGoal ? `
                                <button type="button" class="family-goal-edit-btn" data-goal-id="${goal.id}">
                                    ${familyT("Edit")}
                                </button>

                                <button type="button" class="family-modal-goal-delete-btn" data-goal-id="${goal.id}">
                                    ${familyT("Delete")}
                                </button>
                            ` : `
                                <button type="button" class="family-goal-add-money-btn" data-goal-id="${goal.id}">
                                    +
                                </button>
                            `}
                        </div>
                    </div>

                    <div class="family-modal-goal-progress-line">
                        <div class="family-modal-goal-progress">
                            <i style="width:${progress}%"></i>
                        </div>

                        <b>${progress.toFixed(0)}%</b>
                    </div>

                    <small>
                        ${formatMoney(current)} ${familyT("of")} ${formatMoney(target)}
                    </small>
                </div>
            </div>
        `;

        modalList.appendChild(item);

        if (canManageGoal) {
            item.querySelector(".family-goal-edit-btn")?.addEventListener("click", function () {
                openEditGoalModal(goal);
            });

            item.querySelector(".family-modal-goal-delete-btn")?.addEventListener("click", function () {
                openDeleteGoalConfirmModal(goal.id, goal.name);
            });
        } else {
            item.querySelector(".family-goal-add-money-btn")?.addEventListener("click", function () {
                openAddMoneyGoalModal(goal);
            });
        }
    });
}

// ==================================================
// BLOCK 11 — CATEGORIES
// Normalizes transaction categories and prepares category labels.
// ==================================================

// ==================================================
// BLOCK 11.1 — CATEGORY TOTALS
// Calculates and renders category expense totals.
// ==================================================

function getTransactionsCategoryTotals(
    transactions = [],
    wallets = []
) {
    const totals = new Map();

    const currentMonth = Number(window.familySelectedMonth ?? new Date().getMonth());
    const currentYear = Number(window.familySelectedYear ?? new Date().getFullYear());

    const list = Array.isArray(transactions)
        ? transactions
        : [];

    const activeWallets = (Array.isArray(wallets) ? wallets : [])
        .filter(wallet => !wallet.archived);

    const activeWalletKeys = new Set(
        activeWallets.flatMap(wallet => [
            String(wallet.name || "").trim(),
            `CUSTOM_WALLET_${wallet.id}`
        ])
    );
    // --------------------------------------------------
    // Builds a stable list of category totals for the selected month.
    // --------------------------------------------------

    const incomeCategories = [
        "GEHALT",
        "SALARY",
        "FREELANCE",
        "INCOME",
        "LOHN",
        "PAYMENT"
    ];

    list
        .filter(transaction => {
            const date = new Date(transaction.date);

            const normalizedCategory = normalizeCategory(transaction.category);

            const walletName = String(
                transaction.accountType || ""
            ).trim();

            const walletExists =
                walletName === ""
                || activeWalletKeys.has(walletName);

            return transaction.type === "EXPENSE"
                && walletExists
                && !incomeCategories.includes(normalizedCategory)
                && !Number.isNaN(date.getTime())
                && date.getMonth() === currentMonth
                && date.getFullYear() === currentYear;
        })

        .forEach(transaction => {
            const category = normalizeCategory(transaction.category);

            const currentValue = totals.get(category) || 0;

            totals.set(
                category,
                currentValue + Number(transaction.amount || 0)
            );
        });

    return Array.from(totals.entries())
        .map(([category, totalExpense]) => ({
            category,
            totalExpense
        }))
        .sort((first, second) =>
            second.totalExpense - first.totalExpense
        );
}



let familyCategoryChart = null;

window.familySelectedMonth = new Date().getMonth();
window.familySelectedYear = new Date().getFullYear();

window.familyCurrentTransactions = [];
window.familyCurrentWallets = [];

function renderFamilyCategories(categories = []) {
    const list = document.querySelector("#familyPage .family-category-list");
    const donut = document.querySelector("#familyPage .family-donut");
    const totalAmount = document.getElementById("familyCategoryTotal");

    if (!list || !donut) return;

    const safeCategories = Array.isArray(categories) ? categories : [];
    const total = safeCategories.reduce(
        (sum, item) => sum + Number(item.totalExpense || 0),
        0
    );

    if (totalAmount) {
        totalAmount.textContent = formatMoney(total);
    }

    list.innerHTML = "";

    if (total <= 0 || safeCategories.length === 0) {
        renderFamilyEmptyCategories(list, donut);
        return;
    }

    const colors = [
        "#2568ff", "#00a96b", "#8b5cf6", "#f59e0b",
        "#ff3158", "#64748b", "#14b8a6", "#f97316",
        "#a855f7", "#06b6d4", "#84cc16", "#ec4899",
        "#6366f1", "#22c55e", "#eab308", "#ef4444"
    ];

    /* ==================================================
   BLOCK 11.2 — FAMILY DONUT CHART.JS
   Renders the expenses chart with Chart.js.
================================================== */

    const visibleCategories = safeCategories;

    const labels = visibleCategories.map(item => {
        return getFamilyCategoryLabel(
            normalizeCategory(item.category)
        );
    });

    const realData = visibleCategories.map(item => {
        return Number(item.totalExpense || 0);
    });

    const visibleData = realData.map(amount => {
        return Math.max(
            Math.sqrt(Math.max(amount, 0)),
            4
        );
    });

    donut.classList.remove("is-empty");

    donut.innerHTML = `
        <canvas id="familyCategoryChartCanvas"></canvas>
    `;

    const canvas = document.getElementById("familyCategoryChartCanvas");

    if (familyCategoryChart) {
        familyCategoryChart.destroy();
        familyCategoryChart = null;
    }

    familyCategoryChart = new Chart(canvas, {
        type: "doughnut",

        data: {
            labels,

            datasets: [
                {
                    data: visibleData,

                    backgroundColor: labels.map((_, index) => {
                        return colors[index % colors.length];
                    }),

                    borderColor: "transparent",
                    borderWidth: 0,

                    borderRadius: 5,
                    spacing: 0,

                    hoverOffset: 8,
                    hoverBorderWidth: 0,

                    radius: "92%"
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

                        let tooltipElement = document.getElementById("familyDonutTooltip");

                        if (!tooltipElement) {
                            tooltipElement = document.createElement("div");
                            tooltipElement.id = "familyDonutTooltip";
                            tooltipElement.className = "family-donut-tooltip";
                            document.body.appendChild(tooltipElement);
                        }

                        if (!tooltip || tooltip.opacity === 0) {
                            tooltipElement.classList.remove("is-visible");
                            return;
                        }

                        const dataPoint = tooltip.dataPoints?.[0];

                        if (!dataPoint) {
                            tooltipElement.classList.remove("is-visible");
                            return;
                        }

                        const title = dataPoint.label || familyT("Category");
                        const amount = realData[dataPoint.dataIndex] || 0;

                        tooltipElement.innerHTML = `
                            <strong>${escapeHTML(title)}</strong>
                            <span>${familyT("Spent")}: ${formatMoney(amount)}</span>
                        `;

                        const rect = chart.canvas.getBoundingClientRect();

                        tooltipElement.style.left = `${rect.left + tooltip.caretX + 18}px`;
                        tooltipElement.style.top = `${rect.top + tooltip.caretY - 74}px`;

                        tooltipElement.classList.add("is-visible");
                    }
                }
            }
        }
    });

    visibleCategories.forEach((item, index) => {
        const amount = Number(item.totalExpense || 0);
        const category = normalizeCategory(item.category);

        const li = document.createElement("li");

        li.innerHTML = `
            <i style="background:${colors[index % colors.length]}"></i>
            <strong>${getFamilyCategoryLabel(category)}</strong>
            <span>${formatMoney(amount)}</span>
        `;

        list.appendChild(li);
    });
}

function bindFamilyDonutTooltip() {
    let tooltip = document.getElementById("familyDonutTooltip");

    if (!tooltip) {
        tooltip = document.createElement("div");
        tooltip.id = "familyDonutTooltip";
        tooltip.className = "family-donut-tooltip";
        document.body.appendChild(tooltip);
    }

    document.querySelectorAll("#familyPage .family-donut-segment").forEach(segment => {
        segment.addEventListener("mousemove", function (event) {
            const title = segment.dataset.tooltipTitle || familyT("Category");
            const value = segment.dataset.tooltipValue || "0,00 €";

            tooltip.innerHTML = `
                <strong>${title}</strong>
                <span>${familyT("Spent")}: ${value}</span>
            `;

            tooltip.classList.add("is-visible");

            tooltip.style.left = `${event.clientX + 18}px`;
            tooltip.style.top = `${event.clientY - 74}px`;
        });

        segment.addEventListener("mouseleave", function () {
            tooltip.classList.remove("is-visible");
        });
    });
}

function renderFamilyEmptyCategories(list, donut) {
    donut?.classList.add("is-empty");

    if (donut) {
        donut.innerHTML = `
            <svg class="family-donut-svg" viewBox="0 0 100 100">
                <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="none"
                    stroke="#dbe7f7"
                    stroke-width="12"
                ></circle>
            </svg>
        `;
    }

    list.innerHTML = `
        <li>
            <i style="background:#94a3b8"></i>
            <strong>${familyT("No expenses yet")}</strong>
            <span>${formatMoney(0)}</span>
        </li>
    `;
}


// ==================================================
// BLOCK 12 — ACTIVITY
// Renders recent operations and the full activity modal.
// ==================================================

function renderFamilyActivityFromTransactions(transactions = []) {
    const listElement = getFamilyActivityList();

    if (!listElement) return;

    const list = Array.isArray(transactions) ? transactions : [];

    const sorted = [...list].sort((a, b) => {
        const dateDiff = new Date(b.date || 0) - new Date(a.date || 0);

        if (dateDiff !== 0) {
            return dateDiff;
        }

        return Number(b.id || 0) - Number(a.id || 0);
    });

    listElement.innerHTML = "";

    if (sorted.length === 0) {
        listElement.innerHTML = `
            <li class="family-activity-empty">
                ${renderFamilyEmptyState({
            icon: "🧾",
            title: "No operations yet",
            subtitle: "When you add operations, they will appear here."
        })}
            </li>
        `;
        return;
    }

    sorted.slice(0, 5).forEach(transaction => {
        const typeLabel = transaction.type === "EXPENSE" ? familyT("Expense") : familyT("Income");
        const sign = transaction.type === "EXPENSE" ? "-" : "+";
        const category = normalizeCategory(transaction.category);
        const categoryLabel = getFamilyCategoryLabel(category);
        const walletLabel = getFamilyWalletLabel(transaction.accountType);

        const li = document.createElement("li");

        li.innerHTML = `
            <div class="family-activity-preview-row">
                <span class="family-detail-icon">
                    ${getCategoryIcon(category)}
                </span>
        
                <b class="family-activity-preview-amount ${transaction.type === "EXPENSE" ? "expense-amount" : "income-amount"}">
                    ${sign}${formatMoney(transaction.amount)}
                </b>
        
                <strong class="family-activity-preview-category">
                    ${escapeHTML(categoryLabel)}
                </strong>
        
                <span class="family-activity-preview-wallet">
                    ${escapeHTML(walletLabel)}
                </span>
            </div>
        `;

        listElement.appendChild(li);
    });

    renderFamilyActivityModalList(sorted);
}


// ==================================================
// BLOCK 13 — RECURRING PAYMENTS
// Renders recurring payment previews and the full recurring payments modal.
// ==================================================

function openFamilyActivityModal() {
    const modal = document.getElementById("familyActivityModal");

    renderFamilyActivityModalList(window.familyCurrentTransactions || []);

    modal?.classList.add("is-open");
}

function closeFamilyActivityModal() {
    document.getElementById("familyActivityModal")
        ?.classList.remove("is-open");
}

function getFamilyWalletLabel(accountType) {
    const value = String(accountType || "").trim();

    if (!value) return familyT("Wallet");

    const wallets = Array.isArray(window.familyCurrentWallets)
        ? window.familyCurrentWallets
        : [];

    const customWalletMatch = value.match(/^CUSTOM_WALLET_(\d+)$/);

    if (customWalletMatch) {
        const walletId = Number(customWalletMatch[1]);

        const wallet = wallets.find(item => {
            return Number(item.id) === walletId;
        });

        return wallet?.name || familyT("Wallet");
    }

    const labels = {
        CASH: "Cash",
        CARD: "Card",
        BANK_CARD: "Bank card",
        MAIN_CARD: "Main card"
    };

    return labels[value] ? familyT(labels[value]) : value;
}

function renderFamilyActivityModalList(transactions = []) {
    const listElement = document.getElementById("familyActivityModalList");

    if (!listElement) return;

    const list = Array.isArray(transactions) ? transactions : [];

    const sorted = [...list].sort((a, b) => {
        const dateDiff = new Date(b.date || 0) - new Date(a.date || 0);

        if (dateDiff !== 0) {
            return dateDiff;
        }

        return Number(b.id || 0) - Number(a.id || 0);
    });

    listElement.innerHTML = "";

    if (sorted.length === 0) {
        listElement.innerHTML = `
            <div class="family-activity-table-empty">
                ${familyT("No operations yet")}
            </div>
        `;
        return;
    }

    sorted.forEach(transaction => {
        const category = normalizeCategory(transaction.category);
        const typeLabel = transaction.type === "EXPENSE" ? familyT("Expense") : familyT("Income");
        const typeClass = transaction.type === "EXPENSE" ? "is-expense" : "is-income";
        const sign = transaction.type === "EXPENSE" ? "-" : "+";
        const categoryLabel = getFamilyCategoryLabel(category);
        const walletLabel = getFamilyWalletLabel(transaction.accountType);
        const description = safeText(transaction.description, "-");

        const row = document.createElement("div");

        row.className = "family-activity-table-row";

        row.innerHTML = `
            <span>${formatDisplayDate(transaction.date)}</span>

            <span>
                <b class="family-activity-type ${typeClass}">
                    ${typeLabel}
                </b>
            </span>

            <span>
                <b class="family-activity-pill">
                    ${getCategoryIcon(category)} ${escapeHTML(categoryLabel)}
                </b>
            </span>

            <span>
                <b class="family-activity-pill">
                    ${escapeHTML(walletLabel)}
                </b>
            </span>

            <span>${escapeHTML(description)}</span>

            <strong class="${transaction.type === "EXPENSE" ? "expense-amount" : "income-amount"}">
                ${sign}${formatMoney(transaction.amount)}
            </strong>
        `;

        listElement.appendChild(row);
    });
}


function renderFamilyRecurringPayments(recurringPayments = []) {
    const listElement = document.getElementById("familyRecurringPaymentsList");

    if (!listElement) return;

    const list = Array.isArray(recurringPayments) ? recurringPayments : [];

    window.familyCurrentRecurringPayments = list;

    listElement.innerHTML = "";

    if (list.length === 0) {
        listElement.innerHTML = `
            <li class="family-recurring-empty">
                ${renderFamilyEmptyState({
            icon: "🔁",
            title: "No recurring payments yet",
            subtitle: "When you add recurring payments, they will appear here."
        })}
            </li>
        `;

        renderFamilyRecurringModalList([]);
        return;
    }

    list.forEach(payment => {
        const category = normalizeCategory(payment.category);
        const categoryLabel = getFamilyCategoryLabel(category);
        const walletLabel = getFamilyWalletLabel(payment.accountType);
        const amountClass = payment.type === "EXPENSE" ? "expense-amount" : "income-amount";
        const sign = payment.type === "EXPENSE" ? "-" : "+";
        const frequencyLabel = getFamilyFrequencyLabel(payment.frequency);

        const li = document.createElement("li");

        li.innerHTML = `
            <div class="family-recurring-preview-row">
                <span class="family-recurring-preview-icon">
                    ${getCategoryIcon(category)}
                </span>

                <div class="family-recurring-preview-main">
                    <strong>${escapeHTML(safeText(payment.title, "Recurring payment"))}</strong>
                    <small>${escapeHTML(frequencyLabel)}</small>
                </div>

                <span class="family-recurring-preview-wallet">
                    ${escapeHTML(walletLabel)}
                </span>

                <b class="family-recurring-preview-amount ${amountClass}">
                    ${sign}${formatMoney(payment.amount)}
                </b>
            </div>
        `;

        listElement.appendChild(li);
    });

    renderFamilyRecurringModalList(list);
}


// ==================================================
// BLOCK 14 — BUDGET
// Renders budget previews and the full budget modal.
// ==================================================
function openFamilyRecurringModal() {
    renderFamilyRecurringModalList(window.familyCurrentRecurringPayments || []);

    document.getElementById("familyRecurringModal")
        ?.classList.add("is-open");
}

function closeFamilyRecurringModal() {
    document.getElementById("familyRecurringModal")
        ?.classList.remove("is-open");
}

function renderFamilyRecurringModalList(recurringPayments = []) {
    const listElement = document.getElementById("familyRecurringModalList");

    if (!listElement) return;

    const list = Array.isArray(recurringPayments) ? recurringPayments : [];

    listElement.innerHTML = "";

    if (list.length === 0) {
        listElement.innerHTML = `
            <div class="family-recurring-table-empty">
                ${familyT("No recurring payments yet")}
            </div>
        `;
        return;
    }

    list.forEach(payment => {
        const category = normalizeCategory(payment.category);
        const categoryLabel = getFamilyCategoryLabel(category);
        const walletLabel = getFamilyWalletLabel(payment.accountType);
        const frequencyLabel = getFamilyFrequencyLabel(payment.frequency);
        const amountClass = payment.type === "EXPENSE" ? "expense-amount" : "income-amount";
        const sign = payment.type === "EXPENSE" ? "-" : "+";

        const row = document.createElement("div");

        row.className = "family-recurring-table-row";

        row.innerHTML = `
            <span>
                <strong>${escapeHTML(safeText(payment.title, "Recurring payment"))}</strong>
            </span>

            <span>
                <b class="family-recurring-pill">
                    ${getCategoryIcon(category)} ${escapeHTML(categoryLabel)}
                </b>
            </span>

            <span>
                <b class="family-recurring-pill">
                    ${escapeHTML(walletLabel)}
                </b>
            </span>

            <span>${escapeHTML(frequencyLabel)}</span>

            <strong class="${amountClass}">
                ${sign}${formatMoney(payment.amount)}
            </strong>
        `;

        listElement.appendChild(row);
    });
}


function renderFamilyBudgetLimits(
    budgetLimits = [],
    transactions = [],
    wallets = []
) {
    const listElement = document.getElementById("familyBudgetList");

    if (!listElement) return;

    const list = Array.isArray(budgetLimits) ? budgetLimits : [];
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    const currentBudgetLimits = list
        .filter(budget => {
            return Number(budget.month) === Number(currentMonth)
                && Number(budget.year) === Number(currentYear);
        })
        .map(budget => {
            const category = normalizeCategory(budget.category);
            const limit = Number(budget.limitAmount || 0);
            const spent = getFamilySpentByCategory(
                transactions,
                category,
                wallets
            );

            const percent = limit > 0
                ? Math.min((spent / limit) * 100, 100)
                : 0;

            const left = Math.max(limit - spent, 0);

            return {
                ...budget,
                category,
                limit,
                spent,
                percent,
                left
            };
        });

    window.familyCurrentBudgetLimits = currentBudgetLimits;

    listElement.innerHTML = "";

    if (currentBudgetLimits.length === 0) {
        listElement.innerHTML = `
            <li class="family-budget-empty">
                ${renderFamilyEmptyState({
            icon: "📊",
            title: "No budget limits yet",
            subtitle: "When you add budget limits, they will appear here."
        })}
            </li>
        `;

        renderFamilyBudgetModalList([]);
        return;
    }

    currentBudgetLimits.forEach(budget => {
        const li = document.createElement("li");

        li.innerHTML = `
            <div class="family-budget-row">
                <div class="family-budget-row-top">
                    <span>${getCategoryIcon(budget.category)}</span>

                    <strong>${getCategoryLabel(budget.category)}</strong>

                    <b>${formatMoney(budget.spent)} / ${formatMoney(budget.limit)}</b>
                </div>

                <div class="family-budget-progress">
                    <i style="width:${budget.percent}%"></i>
                </div>
            </div>
        `;

        listElement.appendChild(li);
    });

    renderFamilyBudgetModalList(currentBudgetLimits);
}

function openFamilyBudgetModal() {
    renderFamilyBudgetModalList(window.familyCurrentBudgetLimits || []);

    document.getElementById("familyBudgetModal")
        ?.classList.add("is-open");
}

function closeFamilyBudgetModal() {
    document.getElementById("familyBudgetModal")
        ?.classList.remove("is-open");
}

function renderFamilyBudgetModalList(budgetLimits = []) {
    const listElement = document.getElementById("familyBudgetModalList");

    if (!listElement) return;

    const list = Array.isArray(budgetLimits) ? budgetLimits : [];

    listElement.innerHTML = "";

    if (list.length === 0) {
        listElement.innerHTML = `
            <div class="family-budget-table-empty">
                ${familyT("No budget limits yet")}
            </div>
        `;
        return;
    }

    list.forEach(budget => {
        const row = document.createElement("div");

        row.className = "family-budget-table-row";

        row.innerHTML = `
            <span>
                <b class="family-budget-pill">
                    ${getCategoryIcon(budget.category)} ${escapeHTML(getCategoryLabel(budget.category))}
                </b>
            </span>

            <strong class="expense-amount">
                ${formatMoney(budget.spent)}
            </strong>

            <span>
                ${formatMoney(budget.limit)}
            </span>

            <span>
                ${formatMoney(budget.left)}
            </span>

            <div class="family-budget-table-progress">
                <div class="family-budget-progress">
                    <i style="width:${budget.percent}%"></i>
                </div>

                <b>${budget.percent.toFixed(0)}%</b>
            </div>
        `;

        listElement.appendChild(row);
    });
}

function getFamilySpentByCategory(
    transactions = [],
    category,
    wallets = []
) {
    const normalizedCategory = normalizeCategory(category);
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const activeWallets = (Array.isArray(wallets) ? wallets : [])
        .filter(wallet => !wallet.archived);

    const activeWalletKeys = new Set(
        activeWallets.flatMap(wallet => [
            String(wallet.name || "").trim(),
            `CUSTOM_WALLET_${wallet.id}`
        ])
    );

    return (Array.isArray(transactions) ? transactions : [])
        .filter(transaction => {
            const date = new Date(transaction.date);

            const walletName = String(
                transaction.accountType || ""
            ).trim();

            const walletExists =
                walletName === ""
                || activeWalletKeys.has(walletName);

            return transaction.type === "EXPENSE"
                && walletExists
                && normalizeCategory(transaction.category) === normalizedCategory
                && !Number.isNaN(date.getTime())
                && date.getMonth() === currentMonth
                && date.getFullYear() === currentYear;
        })
        .reduce((sum, transaction) => sum + Number(transaction.amount || 0), 0);
}


// ==================================================
// BLOCK 15 — CHART
// Renders monthly activity dynamics and month selection controls.
// ==================================================
window.familyActivityMode = window.familyActivityMode || "EXPENSE";

function renderFamilyIncomeExpenseChart(
    transactions = [],
    wallets = []
) {
    const container = document.getElementById("familyMonthDynamics");

    if (!container) return;

    const mode = window.familyActivityMode || "EXPENSE";
    const list = Array.isArray(transactions) ? transactions : [];

    const activeWallets = (Array.isArray(wallets) ? wallets : [])
        .filter(wallet => !wallet.archived);

    const activeWalletKeys = new Set(
        activeWallets.flatMap(wallet => [
            String(wallet.name || "").trim(),
            `CUSTOM_WALLET_${wallet.id}`
        ])
    );

    const currentMonth = Number(window.familySelectedMonth ?? new Date().getMonth());
    const currentYear = Number(window.familySelectedYear ?? new Date().getFullYear());

    const daysInMonth = new Date(
        currentYear,
        currentMonth + 1,
        0
    ).getDate();

    const days = Array.from({ length: daysInMonth }, (_, index) => ({
        day: index + 1,
        amount: 0
    }));

    list.forEach(transaction => {
        if (transaction.type !== mode) return;

        const date = new Date(transaction.date);

        if (
            Number.isNaN(date.getTime()) ||
            date.getMonth() !== currentMonth ||
            date.getFullYear() !== currentYear
        ) {
            return;
        }

        const walletName = String(transaction.accountType || "").trim();

        const walletExists =
            walletName === "" ||
            activeWalletKeys.has(walletName);

        if (!walletExists) return;

        const dayIndex = date.getDate() - 1;

        if (!days[dayIndex]) return;

        days[dayIndex].amount += Number(transaction.amount || 0);
    });

    const maxAmount = Math.max(
        ...days.map(day => day.amount),
        1
    );

    const totalAmount = days.reduce(
        (sum, day) => sum + day.amount,
        0
    );

    const modeLabel = mode === "EXPENSE" ? familyT("Expenses") : familyT("Income");
    const amountClass = mode === "EXPENSE" ? "is-expense" : "is-income";

    container.innerHTML = `
        <div class="family-activity-panel">

            <div class="family-activity-toolbar">
                <div class="family-activity-tabs">
                    <button type="button"
                        class="family-activity-tab ${mode === "EXPENSE" ? "is-active" : ""}"
                        data-activity-mode="EXPENSE">
                    ${familyT("Expenses")}
                </button>
                
                <button type="button"
                        class="family-activity-tab ${mode === "INCOME" ? "is-active" : ""}"
                        data-activity-mode="INCOME">
                    ${familyT("Income")}
                </button>
                </div>

                <strong class="family-activity-total ${amountClass}">
                    ${formatMoney(totalAmount)}
                </strong>
            </div>

            <div class="family-activity-bars">
                ${days.map(day => {
        const height = day.amount > 0
            ? Math.max((day.amount / maxAmount) * 100, 12)
            : 5;

        return `
                        <div class="family-activity-day">
                            <div
                                class="family-activity-bar ${day.amount > 0 ? amountClass : "is-empty"}"
                                style="height:${height}%"
                            >
                                <span class="family-activity-tooltip">
                                    ${day.day} ${getFamilyMonthFullName(currentMonth)}<br>
                                    ${modeLabel}: ${formatMoney(day.amount)}
                                </span>
                            </div>
                        </div>
                    `;
    }).join("")}
            </div>

            <div class="family-activity-days">
                <span>1</span>
                <span>5</span>
                <span>10</span>
                <span>15</span>
                <span>20</span>
                <span>25</span>
                <span>${daysInMonth}</span>
            </div>

        </div>
    `;

    container.querySelectorAll(".family-activity-tab").forEach(button => {
        button.addEventListener("click", function () {
            window.familyActivityMode = this.dataset.activityMode || "EXPENSE";

            renderFamilyIncomeExpenseChart(
                transactions,
                wallets
            );
        });
    });
}

function bindFamilyMonthPicker() {
    const modal = document.getElementById("familyMonthModal");
    const yearLabel = document.getElementById("familyMonthYearLabel");
    const monthGrid = document.getElementById("familyMonthGrid");

    const activityButton = document.getElementById("familyChartMonthBtn");
    const categoryButton = document.getElementById("familyCategoryMonthBtn");

    const prevYearBtn = document.getElementById("familyMonthPrevYear");
    const nextYearBtn = document.getElementById("familyMonthNextYear");
    const cancelBtn = document.getElementById("familyMonthCancelBtn");
    const currentBtn = document.getElementById("familyMonthCurrentBtn");

    if (!modal || !yearLabel || !monthGrid || !activityButton || !categoryButton) return;

    let openedYear = Number(window.familySelectedYear);

    updateFamilyMonthButtonsText();
    renderFamilyMonthGrid(openedYear);

    const openModal = function () {
        openedYear = Number(window.familySelectedYear);
        renderFamilyMonthGrid(openedYear);
        modal.classList.add("is-open");
    };

    const closeModal = function () {
        modal.classList.remove("is-open");
    };

    activityButton.addEventListener("click", openModal);
    categoryButton.addEventListener("click", openModal);

    prevYearBtn?.addEventListener("click", function () {
        openedYear -= 1;
        renderFamilyMonthGrid(openedYear);
    });

    nextYearBtn?.addEventListener("click", function () {
        openedYear += 1;
        renderFamilyMonthGrid(openedYear);
    });

    cancelBtn?.addEventListener("click", closeModal);

    currentBtn?.addEventListener("click", function () {
        const now = new Date();

        window.familySelectedMonth = now.getMonth();
        window.familySelectedYear = now.getFullYear();

        closeModal();
        updateFamilyMonthButtonsText();
        refreshFamilyAnalyticsBySelectedMonth();
    });

    modal.addEventListener("click", function (event) {
        if (event.target === modal) {
            closeModal();
        }
    });

    function renderFamilyMonthGrid(year) {
        yearLabel.textContent = String(year);
        monthGrid.innerHTML = "";

        Array.from({ length: 12 }).forEach((_, index) => {
            const button = document.createElement("button");

            button.type = "button";
            button.textContent = getFamilyMonthShortName(index);

            button.className = "family-month-option";

            if (
                index === Number(window.familySelectedMonth)
                && year === Number(window.familySelectedYear)
            ) {
                button.classList.add("is-active");
            }

            button.addEventListener("click", function () {
                window.familySelectedMonth = index;
                window.familySelectedYear = year;

                closeModal();
                updateFamilyMonthButtonsText();
                refreshFamilyAnalyticsBySelectedMonth();
            });

            monthGrid.appendChild(button);
        });
    }
}



function updateFamilyMonthButtonsText() {
    const activityButton = document.getElementById("familyChartMonthBtn");
    const categoryButton = document.getElementById("familyCategoryMonthBtn");

    const text = getFamilySelectedMonthLabel();

    if (activityButton) activityButton.textContent = text;
    if (categoryButton) categoryButton.textContent = text;
}

function getFamilySelectedMonthLabel() {
    const now = new Date();

    const selectedMonth = Number(window.familySelectedMonth);
    const selectedYear = Number(window.familySelectedYear);

    if (
        selectedMonth === now.getMonth()
        && selectedYear === now.getFullYear()
    ) {
        return familyT("This month");
    }

    return `${getFamilyMonthFullName(selectedMonth)} ${selectedYear}`;
}

function refreshFamilyAnalyticsBySelectedMonth() {
    const transactions = Array.isArray(window.familyCurrentTransactions)
        ? window.familyCurrentTransactions
        : [];

    const wallets = Array.isArray(window.familyCurrentWallets)
        ? window.familyCurrentWallets
        : [];

    renderFamilyCategories(
        getTransactionsCategoryTotals(transactions, wallets)
    );

    renderFamilyIncomeExpenseChart(
        transactions,
        wallets
    );
}

function getFamilyFrequencyLabel(frequency) {
    const value = String(frequency || "").toUpperCase();

    const labels = {
        DAILY: familyT("daily"),
        WEEKLY: familyT("weekly"),
        MONTHLY: familyT("monthly"),
        YEARLY: familyT("yearly")
    };

    return labels[value] || familyT("monthly");
}

function getRussianMonthName(monthIndex) {
    return getFamilyMonthFullName(monthIndex);
}

function getFamilyCategoryLabel(category) {
    const rawCategory = String(category || "").trim();

    const normalized = normalizeCategory(rawCategory);

    const categoryKey = String(normalized || rawCategory)
        .trim()
        .toUpperCase()
        .replaceAll("Ä", "AE")
        .replaceAll("Ö", "OE")
        .replaceAll("Ü", "UE")
        .replaceAll("ß", "SS");

    const labels = {
        LEBENSMITTEL: "Food",
        FOOD: "Food",

        TRANSPORT: "Transport",

        GESUNDHEIT: "Health",
        HEALTH: "Health",

        EINKAEUFE: "Shopping",
        EINKÄUFE: "Shopping",
        SHOPPING: "Shopping",

        WOHNEN: "Housing",
        RENT: "Housing",

        UNTERHALTUNG: "Entertainment",
        ENTERTAINMENT: "Entertainment",

        BILDUNG: "Education",
        EDUCATION: "Education",

        ABOS: "Subscriptions",
        ABO: "Subscriptions",
        SUBSCRIPTIONS: "Subscriptions",
        SUBSCRIPTION: "Subscriptions",

        GESCHENKE: "Gifts",
        GESCHENK: "Gifts",
        GIFTS: "Gifts",
        GIFT: "Gifts",

        SONSTIGES: "Other",
        SONSTIGE: "Other",
        OTHER: "Other"
    };

    return familyT(labels[categoryKey] || labels[normalized] || getCategoryLabel(normalized));
}
