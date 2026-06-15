// ==================================================
// STATE.JS
// Global application state for Smart Finance Tracker.
//
// This file stores shared references and runtime variables that are used
// across multiple page modules. It does not render UI and does not fetch data.
//
// Important:
// - Page-specific modules should prefer local DOM getters.
// - These globals are kept for compatibility with older modules.
// - New code should avoid adding more direct DOM constants here.
// ==================================================


// ==================================================
// BLOCK 1 — DOM REFERENCES
// Shared DOM references used by older modules.
// Many pages render their content dynamically, so some values can be null
// during the initial page load.
// ==================================================


// ==================================================
// BLOCK 1.1 — ACCOUNT / PROFILE / NAVBAR
// ==================================================

const loginForm = document.getElementById("loginForm");
const loginEmailInput = document.getElementById("loginEmail");
const loginPasswordInput = document.getElementById("loginPassword");

const userForm = document.getElementById("userForm");
const userNameInput = document.getElementById("userName");
const userEmailInput = document.getElementById("userEmail");
const userPasswordInput = document.getElementById("userPassword");

const authStatus = document.getElementById("authStatus");
const logoutBtn = document.getElementById("logoutBtn");

const navbarUserText = document.getElementById("navbarUserText");
const navbarAuthBtn = document.getElementById("navbarAuthBtn");
const navbarProfileTrigger = document.querySelector(".navbar-profile-trigger");
const navbarAvatar = document.querySelector(".navbar-avatar");
const navLinks = document.querySelectorAll(".nav-link");

const requestResetForm = document.getElementById("requestResetForm");
const resetEmailInput = document.getElementById("resetEmail");
const resetTokenResult = document.getElementById("resetTokenResult");

const resetPasswordForm = document.getElementById("resetPasswordForm");
const resetTokenInput = document.getElementById("resetTokenInput");
const newPasswordInput = document.getElementById("newPasswordInput");
const resetPasswordResult = document.getElementById("resetPasswordResult");

const accountMessageCard = document.getElementById("accountMessageCard");
const accountMessageText = document.getElementById("accountMessageText");

const registerCard = document.querySelector(".register-card");
const loginCard = document.querySelector(".login-card");

const profileAccountEmail = document.getElementById("profileAccountEmail");
const profileUserName = document.getElementById("profileUserName");
const profileUserEmail = document.getElementById("profileUserEmail");
const profileUserRole = document.getElementById("profileUserRole");


// ==================================================
// BLOCK 1.2 — TRANSACTIONS PAGE
// ==================================================

const form = document.getElementById("transactionForm");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const accountTypeInput = document.getElementById("accountType");
const dateInput = document.getElementById("date");
const descriptionInput = document.getElementById("description");
const transactionList = document.getElementById("transactionList");

const openTransactionFormBtn = document.getElementById("openTransactionFormBtn");
const closeTransactionFormBtn = document.getElementById("closeTransactionFormBtn");
const transactionFormPanel = document.getElementById("transactionFormPanel");

const transactionSortInput = document.getElementById("transactionSort");
const transactionsCountText = document.getElementById("transactionsCountText");
const transactionsPerPageSelect = document.getElementById("transactionsPerPageSelect");
const transactionsPagination = document.querySelector(".transactions-pagination");

const transactionsPeriodIncome = document.getElementById("transactionsPeriodIncome");
const transactionsPeriodExpense = document.getElementById("transactionsPeriodExpense");
const transactionsPeriodResult = document.getElementById("transactionsPeriodResult");

const transactionsIncomeChangeText = document.getElementById("transactionsIncomeChangeText");
const transactionsExpenseChangeText = document.getElementById("transactionsExpenseChangeText");
const transactionsResultChangeText = document.getElementById("transactionsResultChangeText");

const transactionsMainCardBalance = document.getElementById("transactionsMainCardBalance");
const transactionsCashWalletBalance = document.getElementById("transactionsCashWalletBalance");
const transactionsSavingsBalance = document.getElementById("transactionsSavingsBalance");
const transactionsPiggyBankBalance = document.getElementById("transactionsPiggyBankBalance");
const transactionsWalletsCard = document.querySelector("#transactionsPage .transactions-wallets-card");

const transactionFilter = document.getElementById("transactionFilter");
const categoryFilter = document.getElementById("categoryFilter");
const accountFilter = document.getElementById("accountFilter");
const searchDescriptionInput = document.getElementById("searchDescription");
const dateFromFilterInput = document.getElementById("dateFromFilter");
const dateToFilterInput = document.getElementById("dateToFilter");
const minAmountFilterInput = document.getElementById("minAmountFilter");
const maxAmountFilterInput = document.getElementById("maxAmountFilter");

const toggleTransactionFiltersBtn = document.getElementById("toggleTransactionFiltersBtn");
const clearTransactionFiltersBtn = document.getElementById("clearTransactionFiltersBtn");
const exportCsvBtn = document.getElementById("exportCsvBtn");
const exportPdfBtn = document.getElementById("exportPdfBtn");


// ==================================================
// BLOCK 1.3 — DASHBOARD PAGE
// ==================================================

const summaryDiv = document.getElementById("summary");

const categoryTotalBox = document.getElementById("categoryTotalBox");
const categoryAnalyticsList = document.getElementById("categoryAnalyticsList");

const topExpensesList = document.getElementById("topExpensesList");
const topExpensesPeriodBtn = document.getElementById("topExpensesPeriodBtn");
const topExpensesMonthMenu = document.getElementById("topExpensesMonthMenu");

const monthlySummaryBox = document.getElementById("monthlySummaryBox");
const moneyLeftBox = document.getElementById("moneyLeftBox");

const dailyBalanceList = document.getElementById("dailyBalanceList");
const smartWarningsList = document.getElementById("smartWarningsList");
const monthlyIncomeExpenseList = document.getElementById("monthlyIncomeExpenseList");

const monthlyIncomeExpenseChartCanvas = document.getElementById("monthlyIncomeExpenseChart");
const categoryChartCanvas = document.getElementById("categoryChartCanvas");
const dailyBalanceChartCanvas = document.getElementById("dailyBalanceChartCanvas");

const dailyBalancePeriodBtn = document.getElementById("dailyBalancePeriodBtn");
const dailyBalanceDateInput = document.getElementById("dailyBalanceDateInput");

const mainCardBalanceDashboard = document.getElementById("mainCardBalanceDashboard");
const cashWalletBalanceDashboard = document.getElementById("cashWalletBalanceDashboard");
const savingsBalanceDashboard = document.getElementById("savingsBalanceDashboard");
const piggyBankBalanceDashboard = document.getElementById("piggyBankBalanceDashboard");

const dashboardRecentTransactions = document.getElementById("dashboardRecentTransactions");


// ==================================================
// BLOCK 1.4 — WALLETS PAGE
// ==================================================

const walletsGrid = document.getElementById("walletsGrid");
const addWalletCardBtn = document.getElementById("addWalletCardBtn");

const walletsTotalBalance = document.getElementById("walletsTotalBalance");
const walletsAvailableBalance = document.getElementById("walletsAvailableBalance");

const walletsDonut = document.querySelector("#walletsPage .wallets-donut");
const walletsDonutTotal = document.getElementById("walletsDonutTotal");
const walletsDonutLegend = document.getElementById("walletsDonutLegend");

const walletsRecentOperations = document.getElementById("walletsRecentOperations");

const walletTransferFromHint = document.getElementById("walletTransferFromHint");
const walletTransferToHint = document.getElementById("walletTransferToHint");

const transferForm = document.getElementById("transferForm");
const transferFromAccountInput = document.getElementById("transferFromAccount");
const transferToAccountInput = document.getElementById("transferToAccount");
const transferAmountInput = document.getElementById("transferAmount");
const transferDateInput = document.getElementById("transferDate");
const transferDescriptionInput = document.getElementById("transferDescription");
const transferList = document.getElementById("transferList");


// ==================================================
// BLOCK 1.5 — PLANNING / GOALS PAGE
// ==================================================

const goalForm = document.getElementById("goalForm");
const goalNameInput = document.getElementById("goalName");
const targetAmountInput = document.getElementById("targetAmount");
const currentAmountInput = document.getElementById("currentAmount");
const monthlySavingInput = document.getElementById("monthlySaving");
const goalList = document.getElementById("goalList");

const recurringPaymentForm = document.getElementById("recurringPaymentForm");
const paymentTitleInput = document.getElementById("paymentTitle");
const paymentAmountInput = document.getElementById("paymentAmount");
const paymentTypeInput = document.getElementById("paymentType");
const paymentFrequencyInput = document.getElementById("paymentFrequency");
const paymentStartDateInput = document.getElementById("paymentStartDate");
const paymentCategoryInput = document.getElementById("paymentCategory");
const paymentAccountTypeInput = document.getElementById("paymentAccountType");
const recurringPaymentList = document.getElementById("recurringPaymentList");
const processRecurringBtn = document.getElementById("processRecurringBtn");

const budgetLimitForm = document.getElementById("budgetLimitForm");
const budgetCategoryInput = document.getElementById("budgetCategory");
const budgetLimitAmountInput = document.getElementById("budgetLimitAmount");
const budgetMonthInput = document.getElementById("budgetMonth");
const budgetYearInput = document.getElementById("budgetYear");
const budgetLimitList = document.getElementById("budgetLimitList");
const planningMonthInput = document.getElementById("planningMonthInput");

const planningTabButtons = document.querySelectorAll(".planning-tab-btn");
const planningTabContents = document.querySelectorAll(".planning-tab-content");


// ==================================================
// BLOCK 1.6 — FAMILY PAGE
// ==================================================

const familyInviteForm = document.getElementById("familyInviteForm");
const childEmailInput = document.getElementById("childEmailInput");
const myChildrenList = document.getElementById("myChildrenList");
const pendingInvitesList = document.getElementById("pendingInvitesList");
const childDashboardBox = document.getElementById("childDashboardBox");


// ==================================================
// BLOCK 2 — EDITING STATE
// Current edit identifiers for forms that support edit mode.
// null means that the form is in create mode.
// ==================================================

let editingTransactionId = null;
let editingGoalId = null;
let editingRecurringPaymentId = null;
let editingBudgetLimitId = null;


// ==================================================
// BLOCK 3 — CHART INSTANCES
// Chart.js instances are stored here so page modules can destroy and redraw
// charts safely without creating duplicates.
// ==================================================

let monthlyIncomeExpenseChart = null;
let categoryChart = null;
let dailyBalanceChart = null;
let walletsDistributionChart = null;


// ==================================================
// BLOCK 4 — BALANCE / WALLET STATE
// Shared wallet balances used by dashboard, transactions, wallets and planning.
// ==================================================

let staticWalletBalance = 0;
let currentAccountBalances = {};
let customWalletsCache = [];


// ==================================================
// BLOCK 5 — PLANNING STATE
// Shared planning data caches and selected planning period.
// ==================================================

let planningGoalsCache = [];
let planningBudgetsCache = [];
let planningRecurringCache = [];

let selectedPlanningMonth = new Date().getMonth() + 1;
let selectedPlanningYear = new Date().getFullYear();


// ==================================================
// BLOCK 6 — DASHBOARD STATE
// Selected month for dashboard analytics and date range ending point.
// ==================================================

let selectedDashboardMonth = new Date().getMonth() + 1;
let selectedDashboardYear = new Date().getFullYear();

let selectedDailyBalanceEndDate = new Date().toISOString().split("T")[0];


// ==================================================
// BLOCK 7 — TRANSACTIONS STATE
// Pagination state for the transactions table.
// ==================================================

let currentTransactionsPage = 1;
let transactionsPerPage = Number(transactionsPerPageSelect?.value || 10);
