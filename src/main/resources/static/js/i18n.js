// ==================================================
// I18N.JS — CLEAN STRUCTURE
// Global translation system for Smart Finance Tracker.
//
// Responsibilities:
// 1. Store the available interface languages.
// 2. Store the translation dictionary.
// 3. Provide t(key) for safe text translation.
// 4. Translate collected text nodes and UI attributes.
// 5. Support the new English-first UI while keeping Russian legacy keys compatible.
// ==================================================


// ==================================================
// BLOCK 1 — LANGUAGE CONFIGURATION
// ==================================================

const SFT_LANGUAGES = [
    { code: "en", label: "English (EN)", htmlLang: "en" },
    { code: "ru", label: "Russian (RU)", htmlLang: "ru" },
    { code: "de", label: "Deutsch (DE)", htmlLang: "de" },
    { code: "uk", label: "Ukrainian (UK)", htmlLang: "uk" }
];

const SFT_LANGUAGE_ALIASES = {
    en: "en",
    ru: "ru",
    de: "de",
    uk: "uk",
    ua: "uk",

    english: "en",
    russian: "ru",
    deutsch: "de",
    german: "de",
    ukrainian: "uk",

    "English (EN)": "en",

    "Russian (RU)": "ru",
    "Русский (RU)": "ru",
    "Русский": "ru",
    "Russisch (RU)": "ru",

    "Deutsch (DE)": "de",
    "Deutsch": "de",
    "German (DE)": "de",

    "Ukrainian (UK)": "uk",
    "Українська (UK)": "uk",
    "Українська": "uk",
    "Ukrainisch (UK)": "uk"
};


// ==================================================
// BLOCK 2 — TRANSLATION DICTIONARY
// English keys are the source UI language.
// Each entry keeps Russian, German and Ukrainian translations.
//
// Structure:
// 2.1  Main navigation and global page names
// 2.2  Shared auth / user status texts
// 2.3  Dashboard page translations
// 2.4  Shared date, month and weekday texts
// 2.5  Wallets page translations
// 2.6  Planning page translations
// 2.7  Profile page translations
// 2.8  Auth page translations
// 2.9  Family page translations
// 2.10 Transaction form and shared finance options
// 2.11 Transactions page translations
// ==================================================

const SFT_I18N = {
    // ==================================================
    // BLOCK 2.1 — MAIN NAVIGATION AND GLOBAL PAGE NAMES
    // Used by navbar.js and common page headers:
    // Dashboard, Transactions, Wallets, Planning, Family, Profile.
    // ==================================================

    "Dashboard": {
        "en": "Dashboard",
        "ru": "Панель",
        "de": "Übersicht",
        "uk": "Панель"
    },
    "Transactions": {
        "en": "Transactions",
        "ru": "Транзакции",
        "de": "Transaktionen",
        "uk": "Транзакції"
    },
    "Wallets": {
        "en": "Wallets",
        "ru": "Кошельки",
        "de": "Konten",
        "uk": "Гаманці"
    },
    "Planning": {
        "en": "Planning",
        "ru": "Планирование",
        "de": "Planung",
        "uk": "Планування"
    },
    "Family": {
        "en": "Family",
        "ru": "Семья",
        "de": "Familie",
        "uk": "Сім'я"
    },
    "Profile": {
        "en": "Profile",
        "ru": "Профиль",
        "de": "Profil",
        "uk": "Профіль"
    },
    // ==================================================
    // BLOCK 2.2 — SHARED AUTH / USER STATUS TEXTS
    // Used across navbar, profile and protected pages:
    // welcome text, guest/user labels, login/logout, common buttons.
    // ==================================================

    "Welcome": {
        "en": "Welcome",
        "ru": "Добро пожаловать",
        "de": "Willkommen",
        "uk": "Ласкаво просимо"
    },
    "Welcome.": {
        "en": "Welcome.",
        "ru": "Добро пожаловать.",
        "de": "Willkommen.",
        "uk": "Ласкаво просимо."
    },
    "Guest": {
        "en": "Guest",
        "ru": "Гость",
        "de": "Gast",
        "uk": "Гість"
    },
    "User": {
        "en": "User",
        "ru": "Пользователь",
        "de": "Benutzer",
        "uk": "Користувач"
    },
    "Log in": {
        "en": "Log in",
        "ru": "Войти",
        "de": "Anmelden",
        "uk": "Увійти"
    },
    "Log out": {
        "en": "Log out",
        "ru": "Выйти",
        "de": "Abmelden",
        "uk": "Вийти"
    },
    "↪ Log out": {
        "en": "↪ Log out",
        "ru": "↪ Выйти",
        "de": "↪ Abmelden",
        "uk": "↪ Вийти"
    },
    "↪ Log in": {
        "en": "↪ Log in",
        "ru": "↪ Войти",
        "de": "↪ Anmelden",
        "uk": "↪ Увійти"
    },
    "Edit": {
        "en": "Edit",
        "ru": "Изменить",
        "de": "Ändern",
        "uk": "Змінити"
    },
    "✎ Edit": {
        "en": "✎ Edit",
        "ru": "✎ Изменить",
        "de": "✎ Ändern",
        "uk": "✎ Змінити"
    },
    "Save": {
        "en": "Save",
        "ru": "Сохранить",
        "de": "Speichern",
        "uk": "Зберегти"
    },
    "Cancel": {
        "en": "Cancel",
        "ru": "Отмена",
        "de": "Abbrechen",
        "uk": "Скасувати"
    },
    "Delete": {
        "en": "Delete",
        "ru": "Удалить",
        "de": "Löschen",
        "uk": "Видалити"
    },
    "All": {
        "en": "All",
        "ru": "Все",
        "de": "Alle",
        "uk": "Усе"
    },
    "Other": {
        "en": "Other",
        "ru": "Другое",
        "de": "Sonstiges",
        "uk": "Інше"
    },
    "Yes": {
        "en": "Yes",
        "ru": "Да",
        "de": "Ja",
        "uk": "Так"
    },
    "No": {
        "en": "No",
        "ru": "Нет",
        "de": "Nein",
        "uk": "Ні"
    },
    "New operation": {
        "en": "New operation",
        "ru": "Новая операция",
        "de": "Neue Buchung",
        "uk": "Нова операція"
    },
    // ==================================================
    // BLOCK 2.3 — DASHBOARD PAGE TRANSLATIONS
    // Used mainly by dashboard.html / dashboard.js:
    // KPI cards, charts, wallet preview, recent operations and summaries.
    // ==================================================

    "Total money": {
        "en": "Total money",
        "ru": "Всего денег",
        "de": "Gesamtgeld",
        "uk": "Усього грошей"
    },
    "Current amount across all wallets": {
        "en": "Current amount across all wallets",
        "ru": "Актуальная сумма на всех кошельках",
        "de": "Aktuelle Summe auf allen Konten",
        "uk": "Актуальна сума на всіх гаманцях"
    },
    "All income for the month": {
        "en": "All income for the month",
        "ru": "Все поступления за месяц",
        "de": "Alle Einnahmen im Monat",
        "uk": "Усі надходження за місяць"
    },
    "All expenses for the month": {
        "en": "All expenses for the month",
        "ru": "Все траты за месяц",
        "de": "Alle Ausgaben im Monat",
        "uk": "Усі витрати за місяць"
    },
    "After expenses and payments": {
        "en": "After expenses and payments",
        "ru": "После расходов и платежей",
        "de": "Nach Ausgaben und Zahlungen",
        "uk": "Після витрат і платежів"
    },
    "My wallets": {
        "en": "My wallets",
        "ru": "Мои кошельки",
        "de": "Meine Konten",
        "uk": "Мої гаманці"
    },
    "All wallets →": {
        "en": "All wallets →",
        "ru": "Все кошельки →",
        "de": "Alle Konten →",
        "uk": "Усі гаманці →"
    },
    "Income and expenses": {
        "en": "Income and expenses",
        "ru": "Доходы и расходы",
        "de": "Einnahmen und Ausgaben",
        "uk": "Доходи і витрати"
    },
    "Balance for 30 days": {
        "en": "Balance for 30 days",
        "ru": "Баланс за 30 дней",
        "de": "Saldo der letzten 30 Tage",
        "uk": "Баланс за 30 днів"
    },
    "30 days": {
        "en": "30 days",
        "ru": "30 дней",
        "de": "30 Tage",
        "uk": "30 днів"
    },
    "Recent operations": {
        "en": "Recent operations",
        "ru": "Последние операции",
        "de": "Letzte Buchungen",
        "uk": "Останні операції"
    },
    "All operations →": {
        "en": "All operations →",
        "ru": "Все операции →",
        "de": "Alle Buchungen →",
        "uk": "Усі операції →"
    },
    "Expenses by category": {
        "en": "Expenses by category",
        "ru": "Расходы по категориям",
        "de": "Ausgaben nach Kategorien",
        "uk": "Витрати за категоріями"
    },
    "Total expenses": {
        "en": "Total expenses",
        "ru": "Итого расходов",
        "de": "Ausgaben gesamt",
        "uk": "Разом витрат"
    },
    "Top expenses": {
        "en": "Top expenses",
        "ru": "Топ расходов",
        "de": "Top-Ausgaben",
        "uk": "Топ витрат"
    },
    "Month⌄": {
        "en": "Month⌄",
        "ru": "Месяц⌄",
        "de": "Monat⌄",
        "uk": "Місяць⌄"
    },
    "Monthly summary": {
        "en": "Monthly summary",
        "ru": "Сводка за месяц",
        "de": "Monatsübersicht",
        "uk": "Підсумок за місяць"
    },
    "Monthly income": {
        "en": "Monthly income",
        "ru": "Доход за месяц",
        "de": "Monatseinnahmen",
        "uk": "Дохід за місяць"
    },
    "Monthly expenses": {
        "en": "Monthly expenses",
        "ru": "Расход за месяц",
        "de": "Monatsausgaben",
        "uk": "Витрати за місяць"
    },
    "Available to spend": {
        "en": "Available to spend",
        "ru": "Можно потратить",
        "de": "Verfügbar zum Ausgeben",
        "uk": "Можна витратити"
    },
    "Free balance": {
        "en": "Free balance",
        "ru": "Свободный остаток",
        "de": "Freier Restbetrag",
        "uk": "Вільний залишок"
    },
    "No recent operations yet": {
        "en": "No recent operations yet",
        "ru": "Пока нет последних операций",
        "de": "Noch keine letzten Buchungen",
        "uk": "Поки що немає останніх операцій"
    },
    "No expenses yet": {
        "en": "No expenses yet",
        "ru": "Пока нет расходов",
        "de": "Noch keine Ausgaben",
        "uk": "Поки що немає витрат"
    },
    "No data yet": {
        "en": "No data yet",
        "ru": "Пока нет данных",
        "de": "Noch keine Daten",
        "uk": "Поки що немає даних"
    },
    "Balance": {
        "en": "Balance",
        "ru": "Баланс",
        "de": "Saldo",
        "uk": "Баланс"
    },
    "Balance for the day": {
        "en": "Balance for the day",
        "ru": "Баланс на день",
        "de": "Saldo an diesem Tag",
        "uk": "Баланс на день"
    },
    "Income": {
        "en": "Income",
        "ru": "Доход",
        "de": "Einnahme",
        "uk": "Дохід"
    },
    "Expense": {
        "en": "Expense",
        "ru": "Расход",
        "de": "Ausgabe",
        "uk": "Витрата"
    },
    "Transfer": {
        "en": "Transfer",
        "ru": "Перевод",
        "de": "Überweisung",
        "uk": "Переказ"
    },
    "Add": {
        "en": "Add",
        "ru": "Добавить",
        "de": "Hinzufügen",
        "uk": "Додати"
    },
    "Withdraw": {
        "en": "Withdraw",
        "ru": "Снять",
        "de": "Abbuchen",
        "uk": "Зняти"
    },
    "Create": {
        "en": "Create",
        "ru": "Создать",
        "de": "Erstellen",
        "uk": "Створити"
    },
    "No wallets yet": {
        "en": "No wallets yet",
        "ru": "Пока нет кошельков",
        "de": "Noch keine Konten",
        "uk": "Поки немає гаманців"
    },
    "Wallet": {
        "en": "Wallet",
        "ru": "Кошелёк",
        "de": "Konto",
        "uk": "Гаманець"
    },
    "Today": {
        "en": "Today",
        "ru": "Сегодня",
        "de": "Heute",
        "uk": "Сьогодні"
    },
    "Reset": {
        "en": "Reset",
        "ru": "Сбросить",
        "de": "Zurücksetzen",
        "uk": "Скинути"
    },

    "Income this month": {
        "en": "Income this month",
        "ru": "Доход за месяц",
        "de": "Einnahmen in diesem Monat",
        "uk": "Дохід за місяць"
    },
    "Expenses this month": {
        "en": "Expenses this month",
        "ru": "Расход за месяц",
        "de": "Ausgaben in diesem Monat",
        "uk": "Витрати за місяць"
    },
    "After recurring payments": {
        "en": "After recurring payments",
        "ru": "После регулярных платежей",
        "de": "Nach regelmäßigen Zahlungen",
        "uk": "Після регулярних платежів"
    },
    "Spent": {
        "en": "Spent",
        "ru": "Потрачено",
        "de": "Ausgegeben",
        "uk": "Витрачено"
    },
    // ==================================================
    // BLOCK 2.4 — SHARED DATE, MONTH AND WEEKDAY TEXTS
    // Used by dashboard, planning, transactions and charts.
    // ==================================================

    "January": {
        "en": "January",
        "ru": "Январь",
        "de": "Januar",
        "uk": "Січень"
    },
    "February": {
        "en": "February",
        "ru": "Февраль",
        "de": "Februar",
        "uk": "Лютий"
    },
    "March": {
        "en": "March",
        "ru": "Март",
        "de": "März",
        "uk": "Березень"
    },
    "April": {
        "en": "April",
        "ru": "Апрель",
        "de": "April",
        "uk": "Квітень"
    },
    "May": {
        "en": "May",
        "ru": "Май",
        "de": "Mai",
        "uk": "Тра"
    },
    "June": {
        "en": "June",
        "ru": "Июнь",
        "de": "Juni",
        "uk": "Червень"
    },
    "July": {
        "en": "July",
        "ru": "Июль",
        "de": "Juli",
        "uk": "Липень"
    },
    "August": {
        "en": "August",
        "ru": "Август",
        "de": "August",
        "uk": "Серпень"
    },
    "September": {
        "en": "September",
        "ru": "Сентябрь",
        "de": "September",
        "uk": "Вересень"
    },
    "October": {
        "en": "October",
        "ru": "Октябрь",
        "de": "Oktober",
        "uk": "Жовтень"
    },
    "November": {
        "en": "November",
        "ru": "Ноябрь",
        "de": "November",
        "uk": "Листопад"
    },
    "December": {
        "en": "December",
        "ru": "Декабрь",
        "de": "Dezember",
        "uk": "Грудень"
    },
    "Mon": {
        "en": "Mon",
        "ru": "Пн",
        "de": "Mo",
        "uk": "Пн"
    },
    "Tue": {
        "en": "Tue",
        "ru": "Вт",
        "de": "Di",
        "uk": "Вт"
    },
    "Wed": {
        "en": "Wed",
        "ru": "Ср",
        "de": "Mi",
        "uk": "Ср"
    },
    "Thu": {
        "en": "Thu",
        "ru": "Чт",
        "de": "Do",
        "uk": "Чт"
    },
    "Fri": {
        "en": "Fri",
        "ru": "Пт",
        "de": "Fr",
        "uk": "Пт"
    },
    "Sat": {
        "en": "Sat",
        "ru": "Сб",
        "de": "Sa",
        "uk": "Сб"
    },
    "Sun": {
        "en": "Sun",
        "ru": "Вс",
        "de": "So",
        "uk": "Нд"
    },
    // ==================================================
    // BLOCK 2.5 — WALLETS PAGE TRANSLATIONS
    // Used mainly by wallets.html / wallets.js:
    // wallet cards, balance distribution, wallet modals, transfers and wallet errors.
    // ==================================================

    "Manage your wallets and track your balances.": {
        "en": "Manage your wallets and track your balances.",
        "ru": "Управляйте своими кошельками и следите за балансами.",
        "de": "Verwalten Sie Ihre Konten und behalten Sie Ihre Salden im Blick.",
        "uk": "Керуйте своїми гаманцями та стежте за балансами."
    },
    "Total balance": {
        "en": "Total balance",
        "ru": "Общий баланс",
        "de": "Gesamtsaldo",
        "uk": "Загальний баланс"
    },
    "Active wallets": {
        "en": "Active wallets",
        "ru": "Активные кошельки",
        "de": "Aktive Konten",
        "uk": "Активні гаманці"
    },
    "Largest wallet": {
        "en": "Largest wallet",
        "ru": "Самый большой кошелёк",
        "de": "Größtes Konto",
        "uk": "Найбільший гаманець"
    },
    "No data": {
        "en": "No data",
        "ru": "Нет данных",
        "de": "Keine Daten",
        "uk": "Немає даних"
    },
    "Add wallet": {
        "en": "Add wallet",
        "ru": "Добавить кошелёк",
        "de": "Konto hinzufügen",
        "uk": "Додати гаманець"
    },
    "Create a card, cash wallet or account": {
        "en": "Create a card, cash wallet or account",
        "ru": "Создайте карту, наличные или счёт",
        "de": "Erstellen Sie eine Karte, ein Bargeldkonto oder ein Bankkonto",
        "uk": "Створіть карту, готівку або рахунок"
    },
    "Balance distribution": {
        "en": "Balance distribution",
        "ru": "Распределение баланса",
        "de": "Saldoverteilung",
        "uk": "Розподіл балансу"
    },
    "Total": {
        "en": "Total",
        "ru": "Всего",
        "de": "Gesamt",
        "uk": "Усього"
    },
    "All operations": {
        "en": "All operations",
        "ru": "Все операции",
        "de": "Alle Buchungen",
        "uk": "Усі операції"
    },
    "No operations yet": {
        "en": "No operations yet",
        "ru": "Пока нет операций",
        "de": "Noch keine Buchungen",
        "uk": "Поки що немає операцій"
    },
    "No budget limits yet": {
        "en": "No budget limits yet",
        "ru": "Пока нет лимитов бюджета",
        "de": "Noch keine Budgetlimits",
        "uk": "Поки що немає бюджетних лімітів"
    },
    "When you add budget limits, they will appear here.": {
        "en": "When you add budget limits, they will appear here.",
        "ru": "Когда вы добавите лимиты бюджета, они появятся здесь.",
        "de": "Wenn Sie Budgetlimits hinzufügen, erscheinen sie hier.",
        "uk": "Коли ви додасте бюджетні ліміти, вони з’являться тут."
    },
    "When you add recurring payments, they will appear here.": {
        "en": "When you add recurring payments, they will appear here.",
        "ru": "Когда вы добавите регулярные платежи, они появятся здесь.",
        "de": "Wenn Sie regelmäßige Zahlungen hinzufügen, erscheinen sie hier.",
        "uk": "Коли ви додасте регулярні платежі, вони з’являться тут."
    },
    "When you add operations, they will appear here.": {
        "en": "When you add operations, they will appear here.",
        "ru": "Когда вы добавите операции, они появятся здесь.",
        "de": "Wenn Sie Buchungen hinzufügen, erscheinen sie hier.",
        "uk": "Коли ви додасте операції, вони з’являться тут."
    },
    "Show all operations →": {
        "en": "Show all operations →",
        "ru": "Показать все операции →",
        "de": "Alle Buchungen anzeigen →",
        "uk": "Показати всі операції →"
    },
    "of total balance": {
        "en": "of total balance",
        "ru": "от общего баланса",
        "de": "des Gesamtsaldos",
        "uk": "від загального балансу"
    },
    "− Withdraw": {
        "en": "− Withdraw",
        "ru": "− Снять",
        "de": "− Abbuchen",
        "uk": "− Зняти"
    },
    "↔ Transfer": {
        "en": "↔ Transfer",
        "ru": "↔ Перевести",
        "de": "↔ Überweisen",
        "uk": "↔ Переказати"
    },
    "When you add income, expense or transfer, recent operations will appear here.": {
        "en": "When you add income, expense or transfer, recent operations will appear here.",
        "ru": "Когда вы добавите доход, расход или перевод, последние операции появятся здесь.",
        "de": "Wenn Sie Einnahmen, Ausgaben oder Überweisungen hinzufügen, erscheinen die letzten Buchungen hier.",
        "uk": "Коли ви додасте дохід, витрату або переказ, останні операції з’являться тут."
    },
    "Operation": {
        "en": "Operation",
        "ru": "Операция",
        "de": "Buchung",
        "uk": "Операція"
    },
    "Transfer between wallets": {
        "en": "Transfer between wallets",
        "ru": "Перевод между кошельками",
        "de": "Überweisung zwischen Konten",
        "uk": "Переказ між гаманцями"
    },
    "You need at least two wallets for a transfer": {
        "en": "You need at least two wallets for a transfer",
        "ru": "Для перевода нужно минимум два кошелька",
        "de": "Für eine Überweisung benötigen Sie mindestens zwei Konten",
        "uk": "Для переказу потрібно щонайменше два гаманці"
    },
    "Failed to prepare wallets for transfer": {
        "en": "Failed to prepare wallets for transfer",
        "ru": "Не удалось подготовить кошельки для перевода",
        "de": "Konten für die Überweisung konnten nicht vorbereitet werden",
        "uk": "Не вдалося підготувати гаманці для переказу"
    },
    "Choose the sender wallet, recipient wallet and transfer amount.": {
        "en": "Choose the sender wallet, recipient wallet and transfer amount.",
        "ru": "Выберите кошелёк отправителя, получателя и сумму перевода.",
        "de": "Wählen Sie Absenderkonto, Empfängerkonto und Überweisungsbetrag.",
        "uk": "Виберіть гаманець відправника, отримувача та суму переказу."
    },
    "From wallet": {
        "en": "From wallet",
        "ru": "С кошелька",
        "de": "Von Konto",
        "uk": "З гаманця"
    },
    "To wallet": {
        "en": "To wallet",
        "ru": "На кошелёк",
        "de": "Auf Konto",
        "uk": "На гаманець"
    },
    "Available": {
        "en": "Available",
        "ru": "Доступно",
        "de": "Verfügbar",
        "uk": "Доступно"
    },
    "Transfer amount": {
        "en": "Transfer amount",
        "ru": "Сумма перевода",
        "de": "Überweisungsbetrag",
        "uk": "Сума переказу"
    },
    "Comment": {
        "en": "Comment",
        "ru": "Комментарий",
        "de": "Kommentar",
        "uk": "Коментар"
    },
    "Example: Transfer between wallets": {
        "en": "Example: Transfer between wallets",
        "ru": "Например: Перевод между кошельками",
        "de": "Zum Beispiel: Überweisung zwischen Konten",
        "uk": "Наприклад: Переказ між гаманцями"
    },
    "Choose the wallet to transfer money from": {
        "en": "Choose the wallet to transfer money from",
        "ru": "Выберите кошелёк, с которого нужно перевести деньги",
        "de": "Wählen Sie das Konto, von dem Geld überwiesen werden soll",
        "uk": "Виберіть гаманець, з якого потрібно переказати гроші"
    },
    "Choose the wallet to transfer money to": {
        "en": "Choose the wallet to transfer money to",
        "ru": "Выберите кошелёк, на который нужно перевести деньги",
        "de": "Wählen Sie das Konto, auf das Geld überwiesen werden soll",
        "uk": "Виберіть гаманець, на який потрібно переказати гроші"
    },
    "You cannot transfer money to the same wallet": {
        "en": "You cannot transfer money to the same wallet",
        "ru": "Нельзя перевести деньги на тот же самый кошелёк",
        "de": "Sie können kein Geld auf dasselbe Konto überweisen",
        "uk": "Не можна переказати гроші на той самий гаманець"
    },
    "Enter a valid transfer amount": {
        "en": "Enter a valid transfer amount",
        "ru": "Введите корректную сумму перевода",
        "de": "Geben Sie einen gültigen Überweisungsbetrag ein",
        "uk": "Введіть коректну суму переказу"
    },
    "There is not enough money in this wallet": {
        "en": "There is not enough money in this wallet",
        "ru": "На этом кошельке недостаточно денег",
        "de": "Auf diesem Konto ist nicht genug Geld",
        "uk": "На цьому гаманці недостатньо грошей"
    },
    "Edit wallet": {
        "en": "Edit wallet",
        "ru": "Изменить кошелёк",
        "de": "Konto bearbeiten",
        "uk": "Змінити гаманець"
    },
    "Create wallet": {
        "en": "Create wallet",
        "ru": "Создать кошелёк",
        "de": "Konto erstellen",
        "uk": "Створити гаманець"
    },
    "You can change the name, balance, icon and card color.": {
        "en": "You can change the name, balance, icon and card color.",
        "ru": "Можно изменить название, баланс, иконку и цвет карточки.",
        "de": "Sie können Name, Saldo, Icon und Kartenfarbe ändern.",
        "uk": "Можна змінити назву, баланс, іконку та колір картки."
    },
    "Wallet name": {
        "en": "Wallet name",
        "ru": "Название кошелька",
        "de": "Kontoname",
        "uk": "Назва гаманця"
    },
    "Example: Card, Cash, Bank": {
        "en": "Example: Card, Cash, Bank",
        "ru": "Например: Карта, Наличные, Банк",
        "de": "Zum Beispiel: Karte, Bargeld, Bank",
        "uk": "Наприклад: Картка, Готівка, Банк"
    },
    "Card color": {
        "en": "Card color",
        "ru": "Цвет карточки",
        "de": "Kartenfarbe",
        "uk": "Колір картки"
    },
    "New wallet": {
        "en": "New wallet",
        "ru": "Новый кошелёк",
        "de": "Neues Konto",
        "uk": "Новий гаманець"
    },
    "Enter wallet name": {
        "en": "Enter wallet name",
        "ru": "Введите название кошелька",
        "de": "Geben Sie den Kontonamen ein",
        "uk": "Введіть назву гаманця"
    },
    "Balance must be from 0 to 100,000,000 €": {
        "en": "Balance must be from 0 to 100,000,000 €",
        "ru": "Баланс должен быть от 0 до 100.000.000 €",
        "de": "Der Saldo muss zwischen 0 und 100.000.000 € liegen",
        "uk": "Баланс має бути від 0 до 100.000.000 €"
    },
    "Failed to create wallet": {
        "en": "Failed to create wallet",
        "ru": "Не удалось создать кошелёк",
        "de": "Konto konnte nicht erstellt werden",
        "uk": "Не вдалося створити гаманець"
    },
    "Failed to load wallet": {
        "en": "Failed to load wallet",
        "ru": "Не удалось загрузить кошелёк",
        "de": "Konto konnte nicht geladen werden",
        "uk": "Не вдалося завантажити гаманець"
    },
    "Failed to update wallet": {
        "en": "Failed to update wallet",
        "ru": "Не удалось обновить кошелёк",
        "de": "Konto konnte nicht aktualisiert werden",
        "uk": "Не вдалося оновити гаманець"
    },
    "Delete this wallet?": {
        "en": "Delete this wallet?",
        "ru": "Удалить этот кошелёк?",
        "de": "Dieses Konto löschen?",
        "uk": "Видалити цей гаманець?"
    },
    "Icon": {
        "en": "Icon",
        "ru": "Иконка",
        "de": "Icon",
        "uk": "Іконка"
    },
    "Confirm deletion": {
        "en": "Confirm deletion",
        "ru": "Подтвердите удаление",
        "de": "Löschen bestätigen",
        "uk": "Підтвердіть видалення"
    },
    "Do you really want to delete this wallet?": {
        "en": "Do you really want to delete this wallet?",
        "ru": "Вы действительно хотите удалить этот кошелёк?",
        "de": "Möchten Sie dieses Konto wirklich löschen?",
        "uk": "Ви дійсно хочете видалити цей гаманець?"
    },
    "This action cannot be undone.": {
        "en": "This action cannot be undone.",
        "ru": "Это действие нельзя будет отменить.",
        "de": "Diese Aktion kann nicht rückgängig gemacht werden.",
        "uk": "Цю дію не можна буде скасувати."
    },
    "Delete wallet": {
        "en": "Delete wallet",
        "ru": "Удалить кошелёк",
        "de": "Konto löschen",
        "uk": "Видалити гаманець"
    },
    "Failed to delete wallet": {
        "en": "Failed to delete wallet",
        "ru": "Не удалось удалить кошелёк",
        "de": "Konto konnte nicht gelöscht werden",
        "uk": "Не вдалося видалити гаманець"
    },
    "Failed to find wallets for transfer": {
        "en": "Failed to find wallets for transfer",
        "ru": "Не удалось найти кошельки для перевода",
        "de": "Konten für die Überweisung konnten nicht gefunden werden",
        "uk": "Не вдалося знайти гаманці для переказу"
    },
    "Invalid transfer amount": {
        "en": "Invalid transfer amount",
        "ru": "Некорректная сумма перевода",
        "de": "Ungültiger Überweisungsbetrag",
        "uk": "Некоректна сума переказу"
    },
    "Not enough money in the wallet": {
        "en": "Not enough money in the wallet",
        "ru": "На кошельке недостаточно денег",
        "de": "Nicht genug Geld auf dem Konto",
        "uk": "На гаманці недостатньо грошей"
    },
    "Failed to complete transfer": {
        "en": "Failed to complete transfer",
        "ru": "Не удалось выполнить перевод",
        "de": "Überweisung konnte nicht ausgeführt werden",
        "uk": "Не вдалося виконати переказ"
    },
    "Error during transfer between wallets": {
        "en": "Error during transfer between wallets",
        "ru": "Ошибка при переводе между кошельками",
        "de": "Fehler bei der Überweisung zwischen Konten",
        "uk": "Помилка під час переказу між гаманцями"
    },
    // ==================================================
    // BLOCK 2.6 — PLANNING PAGE TRANSLATIONS
    // Used mainly by planning.html / planning.js:
    // budgets, goals, recurring payments, calendar, forecast and planning modals.
    // ==================================================

    "Plan your budget, set goals and control your finances": {
        "en": "Plan your budget, set goals and control your finances",
        "ru": "Планируйте бюджет, ставьте цели и контролируйте финансы",
        "de": "Planen Sie Ihr Budget, setzen Sie Ziele und kontrollieren Sie Ihre Finanzen",
        "uk": "Плануйте бюджет, ставте цілі та контролюйте фінанси"
    },
    "Total money now": {
        "en": "Total money now",
        "ru": "Всего денег сейчас",
        "de": "Gesamtgeld aktuell",
        "uk": "Усього грошей зараз"
    },
    "Available now": {
        "en": "Available now",
        "ru": "Доступно сейчас",
        "de": "Aktuell verfügbar",
        "uk": "Доступно зараз"
    },
    "Recurring payments": {
        "en": "Recurring payments",
        "ru": "Регулярные платежи",
        "de": "Regelmäßige Zahlungen",
        "uk": "Регулярні платежі"
    },
    "Monthly obligations": {
        "en": "Monthly obligations",
        "ru": "Обязательства месяца",
        "de": "Monatliche Verpflichtungen",
        "uk": "Зобов’язання за місяць"
    },
    "Remaining forecast": {
        "en": "Remaining forecast",
        "ru": "Прогноз остатка",
        "de": "Restbetrag-Prognose",
        "uk": "Прогноз залишку"
    },
    "If the plan stays the same": {
        "en": "If the plan stays the same",
        "ru": "Если план сохранится",
        "de": "Wenn der Plan gleich bleibt",
        "uk": "Якщо план не зміниться"
    },
    "Plan completed": {
        "en": "Plan completed",
        "ru": "План выполнен",
        "de": "Plan erfüllt",
        "uk": "План виконано"
    },
    "Budget and goals": {
        "en": "Budget and goals",
        "ru": "Бюджет и цели",
        "de": "Budget und Ziele",
        "uk": "Бюджет і цілі"
    },
    "Keep going": {
        "en": "Keep going",
        "ru": "Продолжайте в том же духе",
        "de": "Machen Sie weiter so",
        "uk": "Продовжуйте в тому ж дусі"
    },
    "Remaining: 100% to plan": {
        "en": "Remaining: 100% to plan",
        "ru": "Осталось: 100% до плана",
        "de": "Verbleibend: 100% bis zum Plan",
        "uk": "Залишилося: 100% до плану"
    },
    "My financial goals": {
        "en": "My financial goals",
        "ru": "Мои финансовые цели",
        "de": "Meine finanziellen Ziele",
        "uk": "Мої фінансові цілі"
    },
    "All goals": {
        "en": "All goals",
        "ru": "Все цели",
        "de": "Alle Ziele",
        "uk": "Усі цілі"
    },
    "+ Add": {
        "en": "+ Add",
        "ru": "+ Добавить",
        "de": "+ Hinzufügen",
        "uk": "+ Додати"
    },
    "Add new goal": {
        "en": "Add new goal",
        "ru": "Добавить новую цель",
        "de": "Neues Ziel hinzufügen",
        "uk": "Додати нову ціль"
    },
    "Plan and achieve more": {
        "en": "Plan and achieve more",
        "ru": "Планируйте и достигайте большего",
        "de": "Planen Sie und erreichen Sie mehr",
        "uk": "Плануйте та досягайте більшого"
    },
    "Budget by category": {
        "en": "Budget by category",
        "ru": "Бюджет по категориям",
        "de": "Budget nach Kategorien",
        "uk": "Бюджет за категоріями"
    },
    "All categories": {
        "en": "All categories",
        "ru": "Все категории",
        "de": "Alle Kategorien",
        "uk": "Усі категорії"
    },
    "Payment calendar": {
        "en": "Payment calendar",
        "ru": "Календарь платежей",
        "de": "Zahlungskalender",
        "uk": "Календар платежів"
    },
    "All payments": {
        "en": "All payments",
        "ru": "Все платежи",
        "de": "Alle Zahlungen",
        "uk": "Усі платежі"
    },
    "Monthly result": {
        "en": "Monthly result",
        "ru": "Итог месяца",
        "de": "Monatsergebnis",
        "uk": "Підсумок місяця"
    },
    "Next payment": {
        "en": "Next payment",
        "ru": "Следующий платёж",
        "de": "Nächste Zahlung",
        "uk": "Наступний платіж"
    },
    "no payments": {
        "en": "no payments",
        "ru": "нет платежей",
        "de": "keine Zahlungen",
        "uk": "немає платежів"
    },
    "Until month end": {
        "en": "Until month end",
        "ru": "До конца месяца",
        "de": "Bis Monatsende",
        "uk": "До кінця місяця"
    },
    "Remaining after payments": {
        "en": "Remaining after payments",
        "ru": "Остаток после платежей",
        "de": "Rest nach Zahlungen",
        "uk": "Залишок після платежів"
    },
    "Quick add": {
        "en": "Quick add",
        "ru": "Быстрое добавление",
        "de": "Schnell hinzufügen",
        "uk": "Швидке додавання"
    },
    "Click to open the form": {
        "en": "Click to open the form",
        "ru": "Нажми — откроется форма",
        "de": "Klicken — Formular öffnet sich",
        "uk": "Натисни — відкриється форма"
    },
    "Budget": {
        "en": "Budget",
        "ru": "Бюджет",
        "de": "Budget",
        "uk": "Бюджет"
    },
    "Category limit": {
        "en": "Category limit",
        "ru": "Лимит по категории",
        "de": "Limit pro Kategorie",
        "uk": "Ліміт за категорією"
    },
    "Goal": {
        "en": "Goal",
        "ru": "Цель",
        "de": "Ziel",
        "uk": "Ціль"
    },
    "Savings and progress": {
        "en": "Savings and progress",
        "ru": "Накопление и прогресс",
        "de": "Sparen und Fortschritt",
        "uk": "Накопичення та прогрес"
    },
    "Recurring payment": {
        "en": "Recurring payment",
        "ru": "Регулярный платёж",
        "de": "Regelmäßige Zahlung",
        "uk": "Регулярний платіж"
    },
    "Subscriptions and payments": {
        "en": "Subscriptions and payments",
        "ru": "Подписки и платежи",
        "de": "Abos und Zahlungen",
        "uk": "Підписки та платежі"
    },
    "List": {
        "en": "List",
        "ru": "Список",
        "de": "Liste",
        "uk": "Список"
    },
    "View planning data": {
        "en": "View planning data",
        "ru": "Просмотр данных планирования",
        "de": "Planungsdaten anzeigen",
        "uk": "Перегляд даних планування"
    },
    "Close list": {
        "en": "Close list",
        "ru": "Закрыть список",
        "de": "Liste schließen",
        "uk": "Закрити список"
    },
    "Choose the record type and fill in the required fields.": {
        "en": "Choose the record type and fill in the required fields.",
        "ru": "Выберите тип записи и заполните нужные поля.",
        "de": "Wählen Sie den Eintragstyp und füllen Sie die nötigen Felder aus.",
        "uk": "Виберіть тип запису та заповніть потрібні поля."
    },
    "Close form": {
        "en": "Close form",
        "ru": "Закрыть форму",
        "de": "Formular schließen",
        "uk": "Закрити форму"
    },
    "Budgets": {
        "en": "Budgets",
        "ru": "Бюджеты",
        "de": "Budgets",
        "uk": "Бюджети"
    },
    "Goals": {
        "en": "Goals",
        "ru": "Цели",
        "de": "Ziele",
        "uk": "Цілі"
    },
    "Recurring": {
        "en": "Recurring",
        "ru": "Регулярные",
        "de": "Regelmäßige",
        "uk": "Регулярні"
    },
    "Budget category": {
        "en": "Budget category",
        "ru": "Категория бюджета",
        "de": "Budgetkategorie",
        "uk": "Категорія бюджету"
    },
    "Choose category": {
        "en": "Choose category",
        "ru": "Выберите категорию",
        "de": "Kategorie wählen",
        "uk": "Виберіть категорію"
    },
    "Amount limit": {
        "en": "Amount limit",
        "ru": "Лимит суммы",
        "de": "Betragslimit",
        "uk": "Ліміт суми"
    },
    "Add budget limit": {
        "en": "Add budget limit",
        "ru": "Добавить лимит бюджета",
        "de": "Budgetlimit hinzufügen",
        "uk": "Додати бюджетний ліміт"
    },
    "Goal name": {
        "en": "Goal name",
        "ru": "Название цели",
        "de": "Zielname",
        "uk": "Назва цілі"
    },
    "Goal icon": {
        "en": "Goal icon",
        "ru": "Иконка цели",
        "de": "Ziel-Icon",
        "uk": "Іконка цілі"
    },
    "Money": {
        "en": "Money",
        "ru": "Деньги",
        "de": "Geld",
        "uk": "Гроші"
    },
    "Target amount": {
        "en": "Target amount",
        "ru": "Целевая сумма",
        "de": "Zielbetrag",
        "uk": "Цільова сума"
    },
    "Already saved": {
        "en": "Already saved",
        "ru": "Уже накоплено",
        "de": "Bereits gespart",
        "uk": "Уже накопичено"
    },
    "How much has already been saved for the goal": {
        "en": "How much has already been saved for the goal",
        "ru": "Сколько уже собрано на цель",
        "de": "Wie viel wurde bereits für das Ziel gespart",
        "uk": "Скільки вже зібрано на ціль"
    },
    "Add goal": {
        "en": "Add goal",
        "ru": "Добавить цель",
        "de": "Ziel hinzufügen",
        "uk": "Додати ціль"
    },
    "Payment name": {
        "en": "Payment name",
        "ru": "Название платежа",
        "de": "Zahlungsname",
        "uk": "Назва платежу"
    },
    "Name": {
        "en": "Name",
        "ru": "Название",
        "de": "Name",
        "uk": "Назва"
    },
    "Payment amount": {
        "en": "Payment amount",
        "ru": "Сумма платежа",
        "de": "Zahlungsbetrag",
        "uk": "Сума платежу"
    },
    "Expense category": {
        "en": "Expense category",
        "ru": "Категория расхода",
        "de": "Ausgabenkategorie",
        "uk": "Категорія витрат"
    },
    "Debit account": {
        "en": "Debit account",
        "ru": "Счёт списания",
        "de": "Abbuchungskonto",
        "uk": "Рахунок списання"
    },
    "Choose account": {
        "en": "Choose account",
        "ru": "Выберите счёт",
        "de": "Konto wählen",
        "uk": "Виберіть рахунок"
    },
    "Repeats": {
        "en": "Repeats",
        "ru": "Повторяется",
        "de": "Wiederholt sich",
        "uk": "Повторюється"
    },
    "Daily": {
        "en": "Daily",
        "ru": "Ежедневно",
        "de": "Täglich",
        "uk": "Щодня"
    },
    "Weekly": {
        "en": "Weekly",
        "ru": "Еженедельно",
        "de": "Wöchentlich",
        "uk": "Щотижня"
    },
    "Monthly": {
        "en": "Monthly",
        "ru": "Ежемесячно",
        "de": "Monatlich",
        "uk": "Щомісяця"
    },
    "First payment date": {
        "en": "First payment date",
        "ru": "Дата первого платежа",
        "de": "Datum der ersten Zahlung",
        "uk": "Дата першого платежу"
    },
    "Add recurring payment": {
        "en": "Add recurring payment",
        "ru": "Добавить регулярный платёж",
        "de": "Regelmäßige Zahlung hinzufügen",
        "uk": "Додати регулярний платіж"
    },
    "Process": {
        "en": "Process",
        "ru": "Обработать",
        "de": "Verarbeiten",
        "uk": "Обробити"
    },
    "Process payment": {
        "en": "Process payment",
        "ru": "Обработать платёж",
        "de": "Zahlung verarbeiten",
        "uk": "Обробити платіж"
    },
    "Confirmation": {
        "en": "Confirmation",
        "ru": "Подтверждение",
        "de": "Bestätigung",
        "uk": "Підтвердження"
    },
    "Done": {
        "en": "Done",
        "ru": "Готово",
        "de": "Fertig",
        "uk": "Готово"
    },
    "Error": {
        "en": "Error",
        "ru": "Ошибка",
        "de": "Fehler",
        "uk": "Помилка"
    },
    "Got it": {
        "en": "Got it",
        "ru": "Понятно",
        "de": "Verstanden",
        "uk": "Зрозуміло"
    },
    "Continue": {
        "en": "Continue",
        "ru": "Продолжить",
        "de": "Fortfahren",
        "uk": "Продовжити"
    },
    "Payment processed": {
        "en": "Payment processed",
        "ru": "Платёж обработан",
        "de": "Zahlung verarbeitet",
        "uk": "Платіж оброблено"
    },
    "Recurring payments processed": {
        "en": "Recurring payments processed",
        "ru": "Регулярные платежи обработаны",
        "de": "Regelmäßige Zahlungen verarbeitet",
        "uk": "Регулярні платежі оброблено"
    },

    "Recurring payment processed successfully.": {
        "en": "Recurring payment processed successfully.",
        "ru": "Регулярный платёж успешно обработан.",
        "de": "Regelmäßige Zahlung wurde erfolgreich verarbeitet.",
        "uk": "Регулярний платіж успішно оброблено."
    },
    "Recurring payments processed successfully.": {
        "en": "Recurring payments processed successfully.",
        "ru": "Регулярные платежи успешно обработаны.",
        "de": "Regelmäßige Zahlungen wurden erfolgreich verarbeitet.",
        "uk": "Регулярні платежі успішно оброблено."
    },
    "There are no active recurring payments to process.": {
        "en": "There are no active recurring payments to process.",
        "ru": "Нет активных регулярных платежей для обработки.",
        "de": "Es gibt keine aktiven regelmäßigen Zahlungen zur Verarbeitung.",
        "uk": "Немає активних регулярних платежів для обробки."
    },
    "Process active recurring payments now?": {
        "en": "Process active recurring payments now?",
        "ru": "Обработать активные регулярные платежи сейчас?",
        "de": "Aktive regelmäßige Zahlungen jetzt verarbeiten?",
        "uk": "Обробити активні регулярні платежі зараз?"
    },
    "Payments to process": {
        "en": "Payments to process",
        "ru": "Будет обработано платежей",
        "de": "Zu verarbeitende Zahlungen",
        "uk": "Буде оброблено платежів"
    },
    "After processing, they will appear in the transaction history and change wallet balances.": {
        "en": "After processing, they will appear in the transaction history and change wallet balances.",
        "ru": "После обработки они появятся в истории операций и изменят баланс кошельков.",
        "de": "Nach der Verarbeitung erscheinen sie in der Transaktionshistorie und ändern die Kontostände.",
        "uk": "Після обробки вони з’являться в історії операцій і змінять баланс гаманців."
    },
    "Process this payment now?": {
        "en": "Process this payment now?",
        "ru": "Обработать платёж сейчас?",
        "de": "Diese Zahlung jetzt verarbeiten?",
        "uk": "Обробити платіж зараз?"
    },
    "Amount": {
        "en": "Amount",
        "ru": "Сумма",
        "de": "Betrag",
        "uk": "Сума"
    },
    "After processing, the payment will appear in the transaction history and change the wallet balance.": {
        "en": "After processing, the payment will appear in the transaction history and change the wallet balance.",
        "ru": "После обработки платёж появится в истории операций и изменит баланс кошелька.",
        "de": "Nach der Verarbeitung erscheint die Zahlung in der Transaktionshistorie und ändert den Kontostand.",
        "uk": "Після обробки платіж з’явиться в історії операцій і змінить баланс гаманця."
    },
    "Failed to process recurring payments": {
        "en": "Failed to process recurring payments",
        "ru": "Не удалось обработать регулярные платежи",
        "de": "Regelmäßige Zahlungen konnten nicht verarbeitet werden",
        "uk": "Не вдалося обробити регулярні платежі"
    },
    "Failed to process recurring payment": {
        "en": "Failed to process recurring payment",
        "ru": "Не удалось обработать регулярный платёж",
        "de": "Regelmäßige Zahlung konnte nicht verarbeitet werden",
        "uk": "Не вдалося обробити регулярний платіж"
    },
    "Choose an expense category": {
        "en": "Choose an expense category",
        "ru": "Выберите категорию расхода",
        "de": "Wählen Sie eine Ausgabenkategorie",
        "uk": "Виберіть категорію витрат"
    },
    "Choose the first payment date": {
        "en": "Choose the first payment date",
        "ru": "Выберите дату первого платежа",
        "de": "Wählen Sie das Datum der ersten Zahlung",
        "uk": "Виберіть дату першого платежу"
    },
    "Updating...": {
        "en": "Updating...",
        "ru": "Обновляем...",
        "de": "Wird aktualisiert...",
        "uk": "Оновлюємо..."
    },
    "Adding...": {
        "en": "Adding...",
        "ru": "Добавляем...",
        "de": "Wird hinzugefügt...",
        "uk": "Додаємо..."
    },
    "Error while updating recurring payment": {
        "en": "Error while updating recurring payment",
        "ru": "Ошибка при обновлении регулярного платежа",
        "de": "Fehler beim Aktualisieren der regelmäßigen Zahlung",
        "uk": "Помилка під час оновлення регулярного платежу"
    },
    "Error while adding recurring payment": {
        "en": "Error while adding recurring payment",
        "ru": "Ошибка при добавлении регулярного платежа",
        "de": "Fehler beim Hinzufügen der regelmäßigen Zahlung",
        "uk": "Помилка під час додавання регулярного платежу"
    },
    "Add budget": {
        "en": "Add budget",
        "ru": "Добавить бюджет",
        "de": "Budget hinzufügen",
        "uk": "Додати бюджет"
    },
    "All budget categories": {
        "en": "All budget categories",
        "ru": "Все категории бюджета",
        "de": "Alle Budgetkategorien",
        "uk": "Усі категорії бюджету"
    },
    "Limits and expenses for": {
        "en": "Limits and expenses for",
        "ru": "Лимиты и расходы за",
        "de": "Limits und Ausgaben für",
        "uk": "Ліміти та витрати за"
    },
    "All recurring payments": {
        "en": "All recurring payments",
        "ru": "Все регулярные платежи",
        "de": "Alle regelmäßigen Zahlungen",
        "uk": "Усі регулярні платежі"
    },
    "Subscriptions, obligations and recurring payments": {
        "en": "Subscriptions, obligations and recurring payments",
        "ru": "Подписки, обязательства и повторяющиеся платежи",
        "de": "Abos, Verpflichtungen und wiederkehrende Zahlungen",
        "uk": "Підписки, зобов’язання та повторювані платежі"
    },
    "+ Add goal": {
        "en": "+ Add goal",
        "ru": "+ Добавить цель",
        "de": "+ Ziel hinzufügen",
        "uk": "+ Додати ціль"
    },
    "+ Add budget": {
        "en": "+ Add budget",
        "ru": "+ Добавить бюджет",
        "de": "+ Budget hinzufügen",
        "uk": "+ Додати бюджет"
    },
    "+ Add payment": {
        "en": "+ Add payment",
        "ru": "+ Добавить платёж",
        "de": "+ Zahlung hinzufügen",
        "uk": "+ Додати платіж"
    },
    "Your savings and progress for each goal": {
        "en": "Your savings and progress for each goal",
        "ru": "Ваши накопления и прогресс по каждой цели",
        "de": "Ihre Ersparnisse und Fortschritte für jedes Ziel",
        "uk": "Ваші накопичення та прогрес за кожною ціллю"
    },
    "No budgets for the selected month yet": {
        "en": "No budgets for the selected month yet",
        "ru": "Пока нет бюджетов за выбранный месяц",
        "de": "Noch keine Budgets für den ausgewählten Monat",
        "uk": "Поки немає бюджетів для вибраного місяця"
    },
    "No budget limits for the selected month yet": {
        "en": "No budget limits for the selected month yet",
        "ru": "Пока нет лимитов бюджета на выбранный месяц",
        "de": "Noch keine Budgetlimits für den ausgewählten Monat",
        "uk": "Поки немає бюджетних лімітів для вибраного місяця"
    },
    "Add data using the quick actions below.": {
        "en": "Add data using the quick actions below.",
        "ru": "Добавьте данные через быстрые действия ниже.",
        "de": "Fügen Sie Daten über die Schnellaktionen unten hinzu.",
        "uk": "Додайте дані за допомогою швидких дій нижче."
    },
    "Add a record and it will appear here.": {
        "en": "Add a record and it will appear here.",
        "ru": "Добавьте запись, и она появится здесь.",
        "de": "Fügen Sie einen Eintrag hinzu, und er erscheint hier.",
        "uk": "Додайте запис, і він з’явиться тут."
    },
    "day": {
        "en": "day",
        "ru": "день",
        "de": "Tag",
        "uk": "день"
    },
    "days": {
        "en": "days",
        "ru": "дня",
        "de": "Tage",
        "uk": "дні"
    },
    "daily": {
        "en": "daily",
        "ru": "ежедневно",
        "de": "täglich",
        "uk": "щодня"
    },
    "weekly": {
        "en": "weekly",
        "ru": "еженедельно",
        "de": "wöchentlich",
        "uk": "щотижня"
    },
    "monthly": {
        "en": "monthly",
        "ru": "ежемесячно",
        "de": "monatlich",
        "uk": "щомісяця"
    },
    "regularly": {
        "en": "regularly",
        "ru": "регулярно",
        "de": "regelmäßig",
        "uk": "регулярно"
    },
    // ==================================================
    // BLOCK 2.7 — PROFILE PAGE TRANSLATIONS
    // Used mainly by profile.html / profile.js:
    // account status, personal data, security, language, privacy and settings.
    // ==================================================

    "Manage your account, security and access": {
        "en": "Manage your account, security and access",
        "ru": "Управление аккаунтом, безопасностью и доступом",
        "de": "Konto, Sicherheit und Zugriff verwalten",
        "uk": "Керування акаунтом, безпекою та доступом"
    },
    "Account status": {
        "en": "Account status",
        "ru": "Статус аккаунта",
        "de": "Kontostatus",
        "uk": "Статус акаунта"
    },
    "Logged in as:": {
        "en": "Logged in as:",
        "ru": "Вы вошли как:",
        "de": "Angemeldet als:",
        "uk": "Ви увійшли як:"
    },
    "You are not logged in": {
        "en": "You are not logged in",
        "ru": "Вы не вошли в систему",
        "de": "Sie sind nicht angemeldet",
        "uk": "Ви не увійшли в систему"
    },
    "Not logged in": {
        "en": "Not logged in",
        "ru": "Вход не выполнен",
        "de": "Nicht angemeldet",
        "uk": "Вхід не виконано"
    },
    "Account inactive": {
        "en": "Account inactive",
        "ru": "Аккаунт не активен",
        "de": "Konto nicht aktiv",
        "uk": "Акаунт неактивний"
    },
    "✓ Account active": {
        "en": "✓ Account active",
        "ru": "✓ Аккаунт активен",
        "de": "✓ Konto aktiv",
        "uk": "✓ Акаунт активний"
    },
    "♙ My profile": {
        "en": "♙ My profile",
        "ru": "♙ Мой профиль",
        "de": "♙ Mein Profil",
        "uk": "♙ Мій профіль"
    },
    "◷ Last login:": {
        "en": "◷ Last login:",
        "ru": "◷ Последний вход:",
        "de": "◷ Letzter Login:",
        "uk": "◷ Останній вхід:"
    },
    "◷ Last login: no data": {
        "en": "◷ Last login: no data",
        "ru": "◷ Последний вход: нет данных",
        "de": "◷ Letzter Login: keine Daten",
        "uk": "◷ Останній вхід: немає даних"
    },
    "⌖ Local session": {
        "en": "⌖ Local session",
        "ru": "⌖ Локальная сессия",
        "de": "⌖ Lokale Sitzung",
        "uk": "⌖ Локальна сесія"
    },
    "Account message": {
        "en": "Account message",
        "ru": "Сообщение аккаунта",
        "de": "Kontonachricht",
        "uk": "Повідомлення акаунта"
    },
    "Account messages and profile settings are shown here.": {
        "en": "Account messages and profile settings are shown here.",
        "ru": "Здесь отображаются сообщения аккаунта и настройки профиля.",
        "de": "Hier werden Kontonachrichten und Profileinstellungen angezeigt.",
        "uk": "Тут відображаються повідомлення акаунта та налаштування профілю."
    },
    "Personal data": {
        "en": "Personal data",
        "ru": "Личные данные",
        "de": "Persönliche Daten",
        "uk": "Особисті дані"
    },
    "Email": {
        "en": "Email",
        "ru": "Email",
        "de": "E-Mail",
        "uk": "Email"
    },
    "No email": {
        "en": "No email",
        "ru": "Нет email",
        "de": "Keine E-Mail",
        "uk": "Немає email"
    },
    "Role": {
        "en": "Role",
        "ru": "Роль",
        "de": "Rolle",
        "uk": "Роль"
    },
    "Language": {
        "en": "Language",
        "ru": "Язык",
        "de": "Sprache",
        "uk": "Мова"
    },
    "Russian (RU)": {
        "en": "Russian (RU)",
        "ru": "Русский (RU)",
        "de": "Russisch (RU)",
        "uk": "Російська (RU)"
    },
    "Security": {
        "en": "Security",
        "ru": "Безопасность",
        "de": "Sicherheit",
        "uk": "Безпека"
    },
    "Change password": {
        "en": "Change password",
        "ru": "Сменить пароль",
        "de": "Passwort ändern",
        "uk": "Змінити пароль"
    },
    "Update your password to protect your account": {
        "en": "Update your password to protect your account",
        "ru": "Обновите пароль для защиты аккаунта",
        "de": "Aktualisieren Sie Ihr Passwort, um Ihr Konto zu schützen",
        "uk": "Оновіть пароль для захисту акаунта"
    },
    "Enter a new password for your account.": {
        "en": "Enter a new password for your account.",
        "ru": "Введите новый пароль для вашего аккаунта.",
        "de": "Geben Sie ein neues Passwort für Ihr Konto ein.",
        "uk": "Введіть новий пароль для вашого акаунта."
    },
    "Repeat password": {
        "en": "Repeat password",
        "ru": "Повторите пароль",
        "de": "Passwort wiederholen",
        "uk": "Повторіть пароль"
    },
    "The password will be updated for the current account.": {
        "en": "The password will be updated for the current account.",
        "ru": "Пароль будет обновлён для текущего аккаунта.",
        "de": "Das Passwort wird für das aktuelle Konto aktualisiert.",
        "uk": "Пароль буде оновлено для поточного акаунта."
    },
    "Save password": {
        "en": "Save password",
        "ru": "Сохранить пароль",
        "de": "Passwort speichern",
        "uk": "Зберегти пароль"
    },
    "Password updated": {
        "en": "Password updated",
        "ru": "Пароль обновлён",
        "de": "Passwort aktualisiert",
        "uk": "Пароль оновлено"
    },
    "New password saved.": {
        "en": "New password saved.",
        "ru": "Новый пароль сохранён.",
        "de": "Das neue Passwort wurde gespeichert.",
        "uk": "Новий пароль збережено."
    },
    "Password must contain at least 4 characters": {
        "en": "Password must contain at least 4 characters",
        "ru": "Пароль должен содержать минимум 4 символа",
        "de": "Das Passwort muss mindestens 4 Zeichen enthalten",
        "uk": "Пароль має містити щонайменше 4 символи"
    },
    "Passwords do not match": {
        "en": "Passwords do not match",
        "ru": "Пароли не совпадают",
        "de": "Die Passwörter stimmen nicht überein",
        "uk": "Паролі не збігаються"
    },
    "Failed to update password": {
        "en": "Failed to update password",
        "ru": "Не удалось обновить пароль",
        "de": "Passwort konnte nicht aktualisiert werden",
        "uk": "Не вдалося оновити пароль"
    },
    "User not found": {
        "en": "User not found",
        "ru": "Пользователь не найден",
        "de": "Benutzer wurde nicht gefunden",
        "uk": "Користувача не знайдено"
    },
    "Edit data": {
        "en": "Edit data",
        "ru": "Изменить данные",
        "de": "Daten ändern",
        "uk": "Змінити дані"
    },
    "Enter a new value and save changes.": {
        "en": "Enter a new value and save changes.",
        "ru": "Введите новое значение и сохраните изменения.",
        "de": "Geben Sie einen neuen Wert ein und speichern Sie die Änderungen.",
        "uk": "Введіть нове значення та збережіть зміни."
    },
    "New value": {
        "en": "New value",
        "ru": "Новое значение",
        "de": "Neuer Wert",
        "uk": "Нове значення"
    },
    "Enter a valid email": {
        "en": "Enter a valid email",
        "ru": "Введите корректный email",
        "de": "Geben Sie eine gültige E-Mail-Adresse ein",
        "uk": "Введіть коректний email"
    },
    "Failed to change email": {
        "en": "Failed to change email",
        "ru": "Не удалось изменить email",
        "de": "E-Mail konnte nicht geändert werden",
        "uk": "Не вдалося змінити email"
    },
    "Password reset": {
        "en": "Password reset",
        "ru": "Сброс пароля",
        "de": "Passwort zurücksetzen",
        "uk": "Скидання пароля"
    },
    "Add money to goal": {
        "en": "Add money to goal",
        "ru": "Пополнить цель",
        "de": "Ziel aufladen",
        "uk": "Поповнити ціль"
    },
    "Top-up amount": {
        "en": "Top-up amount",
        "ru": "Сумма пополнения",
        "de": "Aufladebetrag",
        "uk": "Сума поповнення"
    },
    "The amount must be between 0 and 100,000,000 €": {
        "en": "The amount must be between 0 and 100,000,000 €",
        "ru": "Сумма должна быть от 0 до 100.000.000 €",
        "de": "Der Betrag muss zwischen 0 und 100.000.000 € liegen",
        "uk": "Сума має бути від 0 до 100.000.000 €"
    },
    "Failed to add money to the goal": {
        "en": "Failed to add money to the goal",
        "ru": "Не удалось пополнить цель",
        "de": "Ziel konnte nicht aufgeladen werden",
        "uk": "Не вдалося поповнити ціль"
    },
    "Close": {
        "en": "Close",
        "ru": "Закрыть",
        "de": "Schließen",
        "uk": "Закрити"
    },
    "Reset your password if you forgot it": {
        "en": "Reset your password if you forgot it",
        "ru": "Сбросьте пароль, если забыли его",
        "de": "Setzen Sie Ihr Passwort zurück, wenn Sie es vergessen haben",
        "uk": "Скиньте пароль, якщо забули його"
    },
    "The server does not support processing a single recurring payment yet.": {
        "en": "The server does not support processing a single recurring payment yet.",
        "ru": "Сервер пока не поддерживает обработку одного регулярного платежа.",
        "de": "Der Server unterstützt die Verarbeitung einer einzelnen regelmäßigen Zahlung noch nicht.",
        "uk": "Сервер поки не підтримує обробку одного регулярного платежу."
    },
    "Session management": {
        "en": "Session management",
        "ru": "Управление сессиями",
        "de": "Sitzungen verwalten",
        "uk": "Керування сесіями"
    },
    "View and end active sessions": {
        "en": "View and end active sessions",
        "ru": "Просмотр и завершение активных сессий",
        "de": "Aktive Sitzungen anzeigen und beenden",
        "uk": "Перегляд і завершення активних сесій"
    },
    "Interface settings": {
        "en": "Interface settings",
        "ru": "Настройки интерфейса",
        "de": "Oberflächeneinstellungen",
        "uk": "Налаштування інтерфейсу"
    },
    "Theme": {
        "en": "Theme",
        "ru": "Тема",
        "de": "Design",
        "uk": "Тема"
    },
    "Choose the interface theme": {
        "en": "Choose the interface theme",
        "ru": "Выберите тему интерфейса",
        "de": "Wählen Sie das Design der Oberfläche",
        "uk": "Виберіть тему інтерфейсу"
    },
    "Light": {
        "en": "Light",
        "ru": "Светлая",
        "de": "Hell",
        "uk": "Світла"
    },
    "Dark": {
        "en": "Dark",
        "ru": "Тёмная",
        "de": "Dunkel",
        "uk": "Темна"
    },
    "System": {
        "en": "System",
        "ru": "Система",
        "de": "System",
        "uk": "Система"
    },
    "Notifications": {
        "en": "Notifications",
        "ru": "Уведомления",
        "de": "Benachrichtigungen",
        "uk": "Сповіщення"
    },
    "Receive notifications about important events": {
        "en": "Receive notifications about important events",
        "ru": "Получать уведомления о важных событиях",
        "de": "Benachrichtigungen über wichtige Ereignisse erhalten",
        "uk": "Отримувати сповіщення про важливі події"
    },
    "Interface language": {
        "en": "Interface language",
        "ru": "Язык интерфейса",
        "de": "Oberflächensprache",
        "uk": "Мова інтерфейсу"
    },
    "Choose display language": {
        "en": "Choose display language",
        "ru": "Выберите язык отображения",
        "de": "Anzeigesprache wählen",
        "uk": "Виберіть мову відображення"
    },
    "Selected language": {
        "en": "Selected language",
        "ru": "Выбран язык",
        "de": "Ausgewählte Sprache",
        "uk": "Вибрана мова"
    },
    "Privacy": {
        "en": "Privacy",
        "ru": "Приватность",
        "de": "Datenschutz",
        "uk": "Приватність"
    },
    "Data privacy": {
        "en": "Data privacy",
        "ru": "Конфиденциальность данных",
        "de": "Datenschutz der Daten",
        "uk": "Конфіденційність даних"
    },
    "Your data is used only for the service": {
        "en": "Your data is used only for the service",
        "ru": "Ваши данные используются только для работы сервиса",
        "de": "Ihre Daten werden nur für den Dienst verwendet",
        "uk": "Ваші дані використовуються лише для роботи сервісу"
    },
    "Protected": {
        "en": "Protected",
        "ru": "Защищено",
        "de": "Geschützt",
        "uk": "Захищено"
    },
    "Show balances": {
        "en": "Show balances",
        "ru": "Показывать балансы",
        "de": "Salden anzeigen",
        "uk": "Показувати баланси"
    },
    "Show amounts on the dashboard and in lists": {
        "en": "Show amounts on the dashboard and in lists",
        "ru": "Отображать суммы на панели и в списках",
        "de": "Beträge im Dashboard und in Listen anzeigen",
        "uk": "Показувати суми на панелі та в списках"
    },
    "Two-factor authentication": {
        "en": "Two-factor authentication",
        "ru": "Двухфакторная аутентификация",
        "de": "Zwei-Faktor-Authentifizierung",
        "uk": "Двофакторна автентифікація"
    },
    "Additional protection for your account": {
        "en": "Additional protection for your account",
        "ru": "Дополнительная защита вашего аккаунта",
        "de": "Zusätzlicher Schutz für Ihr Konto",
        "uk": "Додатковий захист вашого акаунта"
    },
    "Disabled": {
        "en": "Disabled",
        "ru": "Отключено",
        "de": "Deaktiviert",
        "uk": "Вимкнено"
    },
    "Enabled": {
        "en": "Enabled",
        "ru": "Включено",
        "de": "Aktiviert",
        "uk": "Увімкнено"
    },
    // ==================================================
    // BLOCK 2.8 — AUTH PAGE TRANSLATIONS
    // Used mainly by auth.html / app-auth.js:
    // login, registration, password reset, auth validation and auth messages.
    // ==================================================

    "Registration": {
        "en": "Registration",
        "ru": "Регистрация",
        "de": "Registrierung",
        "uk": "Реєстрація"
    },
    "Password": {
        "en": "Password",
        "ru": "Пароль",
        "de": "Passwort",
        "uk": "Пароль"
    },
    "Register": {
        "en": "Register",
        "ru": "Зарегистрироваться",
        "de": "Registrieren",
        "uk": "Зареєструватися"
    },
    "Forgot password": {
        "en": "Forgot password",
        "ru": "Забыли пароль",
        "de": "Passwort vergessen",
        "uk": "Забули пароль"
    },
    "Your email": {
        "en": "Your email",
        "ru": "Ваш email",
        "de": "Ihre E-Mail",
        "uk": "Ваш email"
    },
    "Request reset token": {
        "en": "Request reset token",
        "ru": "Запросить токен сброса",
        "de": "Reset-Token anfordern",
        "uk": "Запитати токен скидання"
    },
    "Reset token": {
        "en": "Reset token",
        "ru": "Токен сброса",
        "de": "Reset-Token",
        "uk": "Токен скидання"
    },
    "Reset token is required": {
        "en": "Reset token is required",
        "ru": "Токен сброса обязателен",
        "de": "Reset-Token ist erforderlich",
        "uk": "Токен скидання обов’язковий"
    },
    "New password": {
        "en": "New password",
        "ru": "Новый пароль",
        "de": "Neues Passwort",
        "uk": "Новий пароль"
    },
    "New password is required": {
        "en": "New password is required",
        "ru": "Новый пароль обязателен",
        "de": "Neues Passwort ist erforderlich",
        "uk": "Новий пароль обов’язковий"
    },
    "Reset password": {
        "en": "Reset password",
        "ru": "Сбросить пароль",
        "de": "Passwort zurücksetzen",
        "uk": "Скинути пароль"
    },
    "Email is required": {
        "en": "Email is required",
        "ru": "Email обязателен",
        "de": "E-Mail ist erforderlich",
        "uk": "Email обов'язковий"
    },
    "Failed to request reset token": {
        "en": "Failed to request reset token",
        "ru": "Не удалось запросить токен сброса",
        "de": "Reset-Token konnte nicht angefordert werden",
        "uk": "Не вдалося запитати токен скидання"
    },
    "Failed to reset password": {
        "en": "Failed to reset password",
        "ru": "Не удалось сбросить пароль",
        "de": "Passwort konnte nicht zurückgesetzt werden",
        "uk": "Не вдалося скинути пароль"
    },
    "Reset token was created successfully": {
        "en": "Reset token was created successfully",
        "ru": "Токен сброса успешно создан",
        "de": "Reset-Token wurde erfolgreich erstellt",
        "uk": "Токен скидання успішно створено"
    },
    "Fill in all registration fields": {
        "en": "Fill in all registration fields",
        "ru": "Заполните все поля регистрации",
        "de": "Füllen Sie alle Registrierungsfelder aus",
        "uk": "Заповніть усі поля реєстрації"
    },
    "User registered successfully": {
        "en": "User registered successfully",
        "ru": "Пользователь успешно зарегистрирован",
        "de": "Benutzer wurde erfolgreich registriert",
        "uk": "Користувача успішно зареєстровано"
    },
    "Error while registering user": {
        "en": "Error while registering user",
        "ru": "Ошибка при регистрации пользователя",
        "de": "Fehler bei der Registrierung des Benutzers",
        "uk": "Помилка під час реєстрації користувача"
    },
    "Enter email and password": {
        "en": "Enter email and password",
        "ru": "Введите email и пароль",
        "de": "Geben Sie E-Mail und Passwort ein",
        "uk": "Введіть email і пароль"
    },
    "Login error": {
        "en": "Login error",
        "ru": "Ошибка входа",
        "de": "Anmeldefehler",
        "uk": "Помилка входу"
    },
    "Login successful": {
        "en": "Login successful",
        "ru": "Вход выполнен успешно",
        "de": "Anmeldung erfolgreich",
        "uk": "Вхід виконано успішно"
    },
    "You logged out": {
        "en": "You logged out",
        "ru": "Вы вышли из аккаунта",
        "de": "Sie haben sich abgemeldet",
        "uk": "Ви вийшли з акаунта"
    },
    "Log in first": {
        "en": "Log in first",
        "ru": "Сначала войдите в аккаунт",
        "de": "Melden Sie sich zuerst an",
        "uk": "Спочатку увійдіть в акаунт"
    },
    "You have successfully logged out": {
        "en": "You have successfully logged out",
        "ru": "Вы успешно вышли из аккаунта",
        "de": "Sie haben sich erfolgreich abgemeldet",
        "uk": "Ви успішно вийшли з акаунта"
    },
    "New value for field": {
        "en": "New value for field",
        "ru": "Новое значение для поля",
        "de": "Neuer Wert für Feld",
        "uk": "Нове значення для поля"
    },
    "Field not changed": {
        "en": "Field not changed",
        "ru": "Поле не изменено",
        "de": "Feld nicht geändert",
        "uk": "Поле не змінено"
    },
    "The value cannot be empty.": {
        "en": "The value cannot be empty.",
        "ru": "Значение не может быть пустым.",
        "de": "Der Wert darf nicht leer sein.",
        "uk": "Значення не може бути порожнім."
    },
    "Profile updated": {
        "en": "Profile updated",
        "ru": "Профиль обновлён",
        "de": "Profil aktualisiert",
        "uk": "Профіль оновлено"
    },
    "Active session": {
        "en": "Active session",
        "ru": "Активная сессия",
        "de": "Aktive Sitzung",
        "uk": "Активна сесія"
    },
    "Type: local browser session via localStorage": {
        "en": "Type: local browser session via localStorage",
        "ru": "Тип: локальная browser-сессия через localStorage",
        "de": "Typ: lokale Browser-Sitzung über localStorage",
        "uk": "Тип: локальна browser-сесія через localStorage"
    },
    "Interface theme": {
        "en": "Interface theme",
        "ru": "Тема интерфейса",
        "de": "Oberflächendesign",
        "uk": "Тема інтерфейсу"
    },
    "Selected theme": {
        "en": "Selected theme",
        "ru": "Выбрана тема",
        "de": "Ausgewähltes Design",
        "uk": "Вибрана тема"
    },
    "Notifications enabled.": {
        "en": "Notifications enabled.",
        "ru": "Уведомления включены.",
        "de": "Benachrichtigungen aktiviert.",
        "uk": "Сповіщення увімкнено."
    },
    "Notifications disabled.": {
        "en": "Notifications disabled.",
        "ru": "Уведомления выключены.",
        "de": "Benachrichtigungen deaktiviert.",
        "uk": "Сповіщення вимкнено."
    },
    "Balance display": {
        "en": "Balance display",
        "ru": "Показ балансов",
        "de": "Saldenanzeige",
        "uk": "Показ балансів"
    },
    "Amounts are shown again.": {
        "en": "Amounts are shown again.",
        "ru": "Суммы снова отображаются.",
        "de": "Beträge werden wieder angezeigt.",
        "uk": "Суми знову відображаються."
    },
    "Amounts are hidden on the screen.": {
        "en": "Amounts are hidden on the screen.",
        "ru": "Суммы скрыты на экране.",
        "de": "Beträge sind auf dem Bildschirm ausgeblendet.",
        "uk": "Суми приховані на екрані."
    },
    "2FA is enabled for the current profile.": {
        "en": "2FA is enabled for the current profile.",
        "ru": "2FA включена для текущего профиля.",
        "de": "2FA ist für das aktuelle Profil aktiviert.",
        "uk": "2FA увімкнено для поточного профілю."
    },
    "2FA is disabled for the current profile.": {
        "en": "2FA is disabled for the current profile.",
        "ru": "2FA отключена для текущего профиля.",
        "de": "2FA ist für das aktuelle Profil deaktiviert.",
        "uk": "2FA вимкнено для поточного профілю."
    },
    "My profile": {
        "en": "My profile",
        "ru": "Мой профиль",
        "de": "Mein Profil",
        "uk": "Мій профіль"
    },
    "Status: active local session": {
        "en": "Status: active local session",
        "ru": "Статус: активная локальная сессия",
        "de": "Status: aktive lokale Sitzung",
        "uk": "Статус: активна локальна сесія"
    },
    "Transaction, goal and budget data is loaded from the backend using this email.": {
        "en": "Transaction, goal and budget data is loaded from the backend using this email.",
        "ru": "Данные операций, целей и бюджета загружаются с backend по этому email.",
        "de": "Transaktions-, Ziel- und Budgetdaten werden über diese E-Mail vom Backend geladen.",
        "uk": "Дані операцій, цілей і бюджету завантажуються з backend для цього email."
    },
    "Manage your finances more easily": {
        "en": "Manage your finances more easily",
        "ru": "Управляйте финансами проще",
        "de": "Verwalten Sie Ihre Finanzen einfacher",
        "uk": "Керуйте фінансами простіше"
    },
    "Track wallets, expenses, budgets and goals in one convenient app.": {
        "en": "Track wallets, expenses, budgets and goals in one convenient app.",
        "ru": "Следите за кошельками, расходами, бюджетами и целями в одном удобном приложении.",
        "de": "Behalten Sie Konten, Ausgaben, Budgets und Ziele in einer praktischen App im Blick.",
        "uk": "Стежте за гаманцями, витратами, бюджетами та цілями в одному зручному застосунку."
    },
    "Wallets and balance": {
        "en": "Wallets and balance",
        "ru": "Кошельки и баланс",
        "de": "Konten und Saldo",
        "uk": "Гаманці та баланс"
    },
    "Budgets and analytics": {
        "en": "Budgets and analytics",
        "ru": "Бюджеты и аналитика",
        "de": "Budgets und Analysen",
        "uk": "Бюджети та аналітика"
    },
    "Goals and planning": {
        "en": "Goals and planning",
        "ru": "Цели и планирование",
        "de": "Ziele und Planung",
        "uk": "Цілі та планування"
    },
    "Enter your email and password to continue.": {
        "en": "Enter your email and password to continue.",
        "ru": "Введите email и пароль, чтобы продолжить.",
        "de": "Geben Sie E-Mail und Passwort ein, um fortzufahren.",
        "uk": "Введіть email і пароль, щоб продовжити."
    },
    "Create a new account": {
        "en": "Create a new account",
        "ru": "Создать новый аккаунт",
        "de": "Neues Konto erstellen",
        "uk": "Створити новий акаунт"
    },
    "Already have an account? Log in": {
        "en": "Already have an account? Log in",
        "ru": "Уже есть аккаунт? Войти",
        "de": "Sie haben bereits ein Konto? Anmelden",
        "uk": "Уже маєте акаунт? Увійти"
    },
    "Create an account to start managing your finances.": {
        "en": "Create an account to start managing your finances.",
        "ru": "Создайте аккаунт, чтобы начать управлять финансами.",
        "de": "Erstellen Sie ein Konto, um Ihre Finanzen zu verwalten.",
        "uk": "Створіть акаунт, щоб почати керувати фінансами."
    },
    "Your name": {
        "en": "Your name",
        "ru": "Ваше имя",
        "de": "Ihr Name",
        "uk": "Ваше ім'я"
    },
    "Forgot password?": {
        "en": "Forgot password?",
        "ru": "Забыли пароль?",
        "de": "Passwort vergessen?",
        "uk": "Забули пароль?"
    },
    "or": {
        "en": "or",
        "ru": "или",
        "de": "oder",
        "uk": "або"
    },
    "Request a reset token, then enter a new password.": {
        "en": "Request a reset token, then enter a new password.",
        "ru": "Запросите токен сброса, затем укажите новый пароль.",
        "de": "Fordern Sie einen Reset-Token an und geben Sie danach ein neues Passwort ein.",
        "uk": "Запитайте токен скидання, а потім укажіть новий пароль."
    },
    "Back to login": {
        "en": "Back to login",
        "ru": "Вернуться ко входу",
        "de": "Zurück zur Anmeldung",
        "uk": "Повернутися до входу"
    },
    "Fill in all fields": {
        "en": "Fill in all fields",
        "ru": "Заполните все поля",
        "de": "Füllen Sie alle Felder aus",
        "uk": "Заповніть усі поля"
    },
    "Registration failed": {
        "en": "Registration failed",
        "ru": "Не удалось зарегистрироваться",
        "de": "Registrierung fehlgeschlagen",
        "uk": "Не вдалося зареєструватися"
    },
    "Registration error": {
        "en": "Registration error",
        "ru": "Ошибка регистрации",
        "de": "Registrierungsfehler",
        "uk": "Помилка реєстрації"
    },
    "Enter email": {
        "en": "Enter email",
        "ru": "Введите email",
        "de": "Geben Sie die E-Mail ein",
        "uk": "Введіть email"
    },
    "Enter the token and new password": {
        "en": "Enter the token and new password",
        "ru": "Введите токен и новый пароль",
        "de": "Geben Sie den Token und das neue Passwort ein",
        "uk": "Введіть токен і новий пароль"
    },
    "Invalid email or password": {
        "en": "Invalid email or password",
        "ru": "Неверный email или пароль",
        "de": "Falsche E-Mail oder falsches Passwort",
        "uk": "Неправильний email або пароль"
    },
    // ==================================================
    // BLOCK 2.9 — FAMILY PAGE TRANSLATIONS
    // Used mainly by family.html / family.js:
    // participants, parent/child control, invitations, assigned goals and family analytics.
    // ==================================================

    "Control": {
        "en": "Control",
        "ru": "Контроль",
        "de": "Kontrolle",
        "uk": "Контроль"
    },
    "Analytics, goals, budgets and recurring payments for the selected participant.": {
        "en": "Analytics, goals, budgets and recurring payments for the selected participant.",
        "ru": "Аналитика, цели, бюджеты и регулярные платежи для выбранного участника.",
        "de": "Analysen, Ziele, Budgets und regelmäßige Zahlungen für den ausgewählten Teilnehmer.",
        "uk": "Аналітика, цілі, бюджети та регулярні платежі для вибраного учасника."
    },
    "Participants": {
        "en": "Participants",
        "ru": "Участники",
        "de": "Teilnehmer",
        "uk": "Учасники"
    },
    "Me": {
        "en": "Me",
        "ru": "Я",
        "de": "Ich",
        "uk": "Я"
    },
    "You": {
        "en": "You",
        "ru": "Вы",
        "de": "Sie",
        "uk": "Ви"
    },
    "Add child": {
        "en": "Add child",
        "ru": "Добавить ребёнка",
        "de": "Kind hinzufügen",
        "uk": "Додати дитину"
    },
    "Selected participant": {
        "en": "Selected participant",
        "ru": "Выбранный участник",
        "de": "Ausgewählter Teilnehmer",
        "uk": "Вибраний учасник"
    },
    "This month": {
        "en": "This month",
        "ru": "Этот месяц",
        "de": "Dieser Monat",
        "uk": "Цей місяць"
    },
    "Participant profile": {
        "en": "Participant profile",
        "ru": "Профиль участника",
        "de": "Teilnehmerprofil",
        "uk": "Профіль учасника"
    },
    "Email not found": {
        "en": "Email not found",
        "ru": "Email не найден",
        "de": "E-Mail nicht gefunden",
        "uk": "Email не знайдено"
    },
    "Checking...": {
        "en": "Checking...",
        "ru": "Проверяется...",
        "de": "Wird geprüft...",
        "uk": "Перевіряється..."
    },
    "Invite participant": {
        "en": "Invite participant",
        "ru": "Пригласить участника",
        "de": "Teilnehmer einladen",
        "uk": "Запросити учасника"
    },
    "Add a new participant under your control": {
        "en": "Add a new participant under your control",
        "ru": "Добавьте нового участника под свой контроль",
        "de": "Fügen Sie einen neuen Teilnehmer zu Ihrer Kontrolle hinzu",
        "uk": "Додайте нового учасника під свій контроль"
    },
    "Invitations": {
        "en": "Invitations",
        "ru": "Приглашения",
        "de": "Einladungen",
        "uk": "Запрошення"
    },
    "No new invitations": {
        "en": "No new invitations",
        "ru": "Новых приглашений нет",
        "de": "Keine neuen Einladungen",
        "uk": "Нових запрошень немає"
    },
    "Participant email": {
        "en": "Participant email",
        "ru": "Email участника",
        "de": "E-Mail des Teilnehmers",
        "uk": "Email учасника"
    },
    "Invite": {
        "en": "Invite",
        "ru": "Пригласить",
        "de": "Einladen",
        "uk": "Запросити"
    },
    "Participant goals": {
        "en": "Participant goals",
        "ru": "Цели участника",
        "de": "Ziele des Teilnehmers",
        "uk": "Цілі учасника"
    },
    "Number, progress and upcoming goals": {
        "en": "Number, progress and upcoming goals",
        "ru": "Количество, прогресс и ближайшие цели",
        "de": "Anzahl, Fortschritt und nächste Ziele",
        "uk": "Кількість, прогрес і найближчі цілі"
    },
    "+ Set goal": {
        "en": "+ Set goal",
        "ru": "+ Поставить цель",
        "de": "+ Ziel setzen",
        "uk": "+ Поставити ціль"
    },
    "active goals": {
        "en": "active goals",
        "ru": "активных целей",
        "de": "aktive Ziele",
        "uk": "активних цілей"
    },
    "View all goals": {
        "en": "View all goals",
        "ru": "Посмотреть все цели",
        "de": "Alle Ziele ansehen",
        "uk": "Переглянути всі цілі"
    },
    "Set goal": {
        "en": "Set goal",
        "ru": "Поставить цель",
        "de": "Ziel setzen",
        "uk": "Поставити ціль"
    },
    "The goal will be added to the selected participant": {
        "en": "The goal will be added to the selected participant",
        "ru": "Цель будет добавлена выбранному участнику",
        "de": "Das Ziel wird dem ausgewählten Teilnehmer hinzugefügt",
        "uk": "Ціль буде додано вибраному учаснику"
    },
    "For example: New laptop": {
        "en": "For example: New laptop",
        "ru": "Например: Новый ноутбук",
        "de": "Zum Beispiel: Neuer Laptop",
        "uk": "Наприклад: Новий ноутбук"
    },
    "Goal amount": {
        "en": "Goal amount",
        "ru": "Сумма цели",
        "de": "Zielbetrag",
        "uk": "Сума цілі"
    },
    "For example: 1200": {
        "en": "For example: 1200",
        "ru": "Например: 1200",
        "de": "Zum Beispiel: 1200",
        "uk": "Наприклад: 1200"
    },
    "Laptop": {
        "en": "Laptop",
        "ru": "Ноутбук",
        "de": "Laptop",
        "uk": "Ноутбук"
    },
    "Phone": {
        "en": "Phone",
        "ru": "Телефон",
        "de": "Telefon",
        "uk": "Телефон"
    },
    "Car": {
        "en": "Car",
        "ru": "Машина",
        "de": "Auto",
        "uk": "Машина"
    },
    "House": {
        "en": "House",
        "ru": "Дом",
        "de": "Haus",
        "uk": "Будинок"
    },
    "Travel": {
        "en": "Travel",
        "ru": "Путешествие",
        "de": "Reise",
        "uk": "Подорож"
    },
    "Games": {
        "en": "Games",
        "ru": "Игры",
        "de": "Spiele",
        "uk": "Ігри"
    },
    "Study": {
        "en": "Study",
        "ru": "Учёба",
        "de": "Lernen",
        "uk": "Навчання"
    },
    "Save goal": {
        "en": "Save goal",
        "ru": "Сохранить цель",
        "de": "Ziel speichern",
        "uk": "Зберегти ціль"
    },
    "Edit goal": {
        "en": "Edit goal",
        "ru": "Изменить цель",
        "de": "Ziel bearbeiten",
        "uk": "Змінити ціль"
    },
    "Update the goal name, amount or icon": {
        "en": "Update the goal name, amount or icon",
        "ru": "Обновите название, сумму или иконку цели",
        "de": "Aktualisieren Sie Name, Betrag oder Icon des Ziels",
        "uk": "Оновіть назву, суму або іконку цілі"
    },
    "Save changes": {
        "en": "Save changes",
        "ru": "Сохранить изменения",
        "de": "Änderungen speichern",
        "uk": "Зберегти зміни"
    },
    "Delete goal?": {
        "en": "Delete goal?",
        "ru": "Удалить цель?",
        "de": "Ziel löschen?",
        "uk": "Видалити ціль?"
    },
    "Do you really want to delete this goal?": {
        "en": "Do you really want to delete this goal?",
        "ru": "Вы действительно хотите удалить эту цель?",
        "de": "Möchten Sie dieses Ziel wirklich löschen?",
        "uk": "Ви дійсно хочете видалити цю ціль?"
    },
    "Delete budget limit?": {
        "en": "Delete budget limit?",
        "ru": "Удалить лимит бюджета?",
        "de": "Budgetlimit löschen?",
        "uk": "Видалити бюджетний ліміт?"
    },
    "Do you really want to delete this budget limit?": {
        "en": "Do you really want to delete this budget limit?",
        "ru": "Вы действительно хотите удалить этот лимит бюджета?",
        "de": "Möchten Sie dieses Budgetlimit wirklich löschen?",
        "uk": "Ви дійсно хочете видалити цей бюджетний ліміт?"
    },
    "Delete budget limit": {
        "en": "Delete budget limit",
        "ru": "Удалить лимит",
        "de": "Budgetlimit löschen",
        "uk": "Видалити ліміт"
    },
    "Failed to delete budget limit": {
        "en": "Failed to delete budget limit",
        "ru": "Не удалось удалить лимит бюджета",
        "de": "Budgetlimit konnte nicht gelöscht werden",
        "uk": "Не вдалося видалити бюджетний ліміт"
    },
    "Participant": {
        "en": "Participant",
        "ru": "Участник",
        "de": "Teilnehmer",
        "uk": "Учасник"
    },
    "Add amount": {
        "en": "Add amount",
        "ru": "Добавить сумму",
        "de": "Betrag hinzufügen",
        "uk": "Додати суму"
    },
    "For example: 25": {
        "en": "For example: 25",
        "ru": "Например: 25",
        "de": "Zum Beispiel: 25",
        "uk": "Наприклад: 25"
    },
    "Monthly activity": {
        "en": "Monthly activity",
        "ru": "Активность за месяц",
        "de": "Monatsaktivität",
        "uk": "Активність за місяць"
    },
    "Daily income and expense movement": {
        "en": "Daily income and expense movement",
        "ru": "Движение доходов и расходов по дням",
        "de": "Tägliche Entwicklung von Einnahmen und Ausgaben",
        "uk": "Рух доходів і витрат за днями"
    },
    "Expense structure": {
        "en": "Expense structure",
        "ru": "Структура расходов",
        "de": "Ausgabenstruktur",
        "uk": "Структура витрат"
    },
    "Operation history of the selected participant": {
        "en": "Operation history of the selected participant",
        "ru": "История операций выбранного участника",
        "de": "Buchungsverlauf des ausgewählten Teilnehmers",
        "uk": "Історія операцій вибраного учасника"
    },
    "No wallets": {
        "en": "No wallets",
        "ru": "Нет кошельков",
        "de": "Keine Konten",
        "uk": "Немає гаманців"
    },
    "No account selected": {
        "en": "No account selected",
        "ru": "Счёт не выбран",
        "de": "Kein Konto ausgewählt",
        "uk": "Рахунок не вибрано"
    },
    "Deleted account": {
        "en": "Deleted account",
        "ru": "Удалённый счёт",
        "de": "Gelöschtes Konto",
        "uk": "Видалений рахунок"
    },
    "No financial goals yet": {
        "en": "No financial goals yet",
        "ru": "Пока нет финансовых целей",
        "de": "Noch keine finanziellen Ziele",
        "uk": "Поки що немає фінансових цілей"
    },
    "Add a wallet": {
        "en": "Add a wallet",
        "ru": "Добавьте кошелёк",
        "de": "Konto hinzufügen",
        "uk": "Додайте гаманець"
    },
    "Next payment: no data": {
        "en": "Next payment: no data",
        "ru": "Следующий платёж: нет данных",
        "de": "Nächste Zahlung: keine Daten",
        "uk": "Наступний платіж: немає даних"
    },
    "You are on track": {
        "en": "You are on track",
        "ru": "Вы идёте по плану",
        "de": "Sie liegen im Plan",
        "uk": "Ви йдете за планом"
    },
    "Create a budget or goal": {
        "en": "Create a budget or goal",
        "ru": "Создайте бюджет или цель",
        "de": "Erstellen Sie ein Budget oder ein Ziel",
        "uk": "Створіть бюджет або ціль"
    },
    "Add money": {
        "en": "Add money",
        "ru": "Пополнить",
        "de": "Aufladen",
        "uk": "Поповнити"
    },
    "Saved": {
        "en": "Saved",
        "ru": "Накоплено",
        "de": "Gespart",
        "uk": "Накопичено"
    },
    "yearly": {
        "en": "yearly",
        "ru": "ежегодно",
        "de": "jährlich",
        "uk": "щороку"
    },
    "Recurring payments of the selected participant": {
        "en": "Recurring payments of the selected participant",
        "ru": "Постоянные платежи выбранного участника",
        "de": "Regelmäßige Zahlungen des ausgewählten Teilnehmers",
        "uk": "Постійні платежі вибраного учасника"
    },
    "Frequency": {
        "en": "Frequency",
        "ru": "Частота",
        "de": "Häufigkeit",
        "uk": "Частота"
    },
    "All category budgets": {
        "en": "All category budgets",
        "ru": "Все бюджеты по категориям",
        "de": "Alle Kategorie-Budgets",
        "uk": "Усі бюджети за категоріями"
    },
    "Limits, spending and remaining amount for the selected participant": {
        "en": "Limits, spending and remaining amount for the selected participant",
        "ru": "Лимиты, траты и остаток по выбранному участнику",
        "de": "Limits, Ausgaben und Restbetrag des ausgewählten Teilnehmers",
        "uk": "Ліміти, витрати та залишок для вибраного учасника"
    },
    "Spent": {
        "en": "Spent",
        "ru": "Потрачено",
        "de": "Ausgegeben",
        "uk": "Витрачено"
    },
    "Limit": {
        "en": "Limit",
        "ru": "Лимит",
        "de": "Limit",
        "uk": "Ліміт"
    },
    "Remaining": {
        "en": "Remaining",
        "ru": "Осталось",
        "de": "Übrig",
        "uk": "Залишилось"
    },
    "Progress": {
        "en": "Progress",
        "ru": "Прогресс",
        "de": "Fortschritt",
        "uk": "Прогрес"
    },
    // ==================================================
    // BLOCK 2.10 — TRANSACTION FORM AND SHARED FINANCE OPTIONS
    // Used by transactions, dashboard, family and planning:
    // transaction form fields, categories, wallet/account names and empty states.
    // ==================================================

    "Add transaction": {
        "en": "Add transaction",
        "ru": "Добавить транзакцию",
        "de": "Transaktion hinzufügen",
        "uk": "Додати транзакцію"
    },
    "Update transaction": {
        "en": "Update transaction",
        "ru": "Обновить транзакцию",
        "de": "Transaktion aktualisieren",
        "uk": "Оновити транзакцію"
    },
    "Type": {
        "en": "Type",
        "ru": "Тип",
        "de": "Typ",
        "uk": "Тип"
    },
    "↑ Income": {
        "en": "↑ Income",
        "ru": "↑ Доход",
        "de": "↑ Einnahme",
        "uk": "↑ Дохід"
    },
    "↓ Expense": {
        "en": "↓ Expense",
        "ru": "↓ Расход",
        "de": "↓ Ausgabe",
        "uk": "↓ Витрата"
    },
    "Expenses": {
        "en": "Expenses",
        "ru": "Расходы",
        "de": "Ausgaben",
        "uk": "Витрати"
    },
    "Category": {
        "en": "Category",
        "ru": "Категория",
        "de": "Kategorie",
        "uk": "Категорія"
    },

    "Description": {
        "en": "Description",
        "ru": "Описание",
        "de": "Beschreibung",
        "uk": "Опис"
    },
    "Groceries": {
        "en": "Groceries",
        "ru": "Продукты",
        "de": "Lebensmittel",
        "uk": "Продукти"
    },
    "Food": {
        "en": "Food",
        "ru": "Еда",
        "de": "Essen",
        "uk": "Їжа"
    },
    "Transport": {
        "en": "Transport",
        "ru": "Транспорт",
        "de": "Transport",
        "uk": "Транспорт"
    },
    "Housing": {
        "en": "Housing",
        "ru": "Жильё",
        "de": "Wohnen",
        "uk": "Житло"
    },
    "Rent": {
        "en": "Rent",
        "ru": "Аренда",
        "de": "Miete",
        "uk": "Оренда"
    },
    "Shopping": {
        "en": "Shopping",
        "ru": "Покупки",
        "de": "Einkäufe",
        "uk": "Покупки"
    },
    "Health": {
        "en": "Health",
        "ru": "Здоровье",
        "de": "Gesundheit",
        "uk": "Здоров'я"
    },
    "Entertainment": {
        "en": "Entertainment",
        "ru": "Развлечения",
        "de": "Unterhaltung",
        "uk": "Розваги"
    },
    "Education": {
        "en": "Education",
        "ru": "Образование",
        "de": "Bildung",
        "uk": "Освіта"
    },
    "Subscriptions": {
        "en": "Subscriptions",
        "ru": "Подписки",
        "de": "Abos",
        "uk": "Підписки"
    },
    "Salary": {
        "en": "Salary",
        "ru": "Зарплата",
        "de": "Gehalt",
        "uk": "Зарплата"
    },
    "Gifts": {
        "en": "Gifts",
        "ru": "Подарки",
        "de": "Geschenke",
        "uk": "Подарунки"
    },
    "Gift": {
        "en": "Gift",
        "ru": "Подарок",
        "de": "Geschenk",
        "uk": "Подарунок"
    },
    "Freelance": {
        "en": "Freelance",
        "ru": "Фриланс",
        "de": "Freelance",
        "uk": "Фриланс"
    },
    "Main card": {
        "en": "Main card",
        "ru": "Основная карта",
        "de": "Hauptkarte",
        "uk": "Основна картка"
    },
    "Cash": {
        "en": "Cash",
        "ru": "Наличные",
        "de": "Bargeld",
        "uk": "Готівка"
    },
    "Savings": {
        "en": "Savings",
        "ru": "Сбережения",
        "de": "Ersparnisse",
        "uk": "Заощадження"
    },
    "Piggy bank": {
        "en": "Piggy bank",
        "ru": "Копилка",
        "de": "Spardose",
        "uk": "Скарбничка"
    },
    "Bank account": {
        "en": "Bank account",
        "ru": "Банковский счёт",
        "de": "Bankkonto",
        "uk": "Банківський рахунок"
    },
    "Date": {
        "en": "Date",
        "ru": "Дата",
        "de": "Datum",
        "uk": "Дата"
    },
    "Description (optional)": {
        "en": "Description (optional)",
        "ru": "Описание (необязательно)",
        "de": "Beschreibung (optional)",
        "uk": "Опис (необов'язково)"
    },
    "Show filters": {
        "en": "Show filters",
        "ru": "Показать фильтры",
        "de": "Filter anzeigen",
        "uk": "Показати фільтри"
    },
    "Hide filters": {
        "en": "Hide filters",
        "ru": "Скрыть фильтры",
        "de": "Filter ausblenden",
        "uk": "Приховати фільтри"
    },
    "Clear filters": {
        "en": "Clear filters",
        "ru": "Очистить фильтры",
        "de": "Filter zurücksetzen",
        "uk": "Очистити фільтри"
    },
    "All accounts": {
        "en": "All accounts",
        "ru": "Все счета",
        "de": "Alle Konten",
        "uk": "Усі рахунки"
    },
    "For example: salary, groceries, rent...": {
        "en": "For example: salary, groceries, rent...",
        "ru": "Например: зарплата, продукты, аренда...",
        "de": "Zum Beispiel: Gehalt, Lebensmittel, Miete...",
        "uk": "Наприклад: зарплата, продукти, оренда..."
    },
    "Search by description": {
        "en": "Search by description",
        "ru": "Поиск по описанию",
        "de": "Nach Beschreibung suchen",
        "uk": "Пошук за описом"
    },
    "Min. amount": {
        "en": "Min. amount",
        "ru": "Мин. сумма",
        "de": "Min. Betrag",
        "uk": "Мін. сума"
    },
    "Max. amount": {
        "en": "Max. amount",
        "ru": "Макс. сумма",
        "de": "Max. Betrag",
        "uk": "Макс. сума"
    },
    "No analytics yet": {
        "en": "No analytics yet",
        "ru": "Пока нет аналитики",
        "de": "Noch keine Analysen",
        "uk": "Поки немає аналітики"
    },
    "No recent transactions yet": {
        "en": "No recent transactions yet",
        "ru": "Пока нет последних транзакций",
        "de": "Noch keine letzten Transaktionen",
        "uk": "Поки немає останніх транзакцій"
    },
    "No monthly data yet": {
        "en": "No monthly data yet",
        "ru": "Пока нет месячных данных",
        "de": "Noch keine Monatsdaten",
        "uk": "Поки немає місячних даних"
    },
    "No income and expense data yet": {
        "en": "No income and expense data yet",
        "ru": "Пока нет данных по доходам и расходам",
        "de": "Noch keine Daten zu Einnahmen und Ausgaben",
        "uk": "Поки що немає даних про доходи та витрати"
    },
    "No daily balance data yet": {
        "en": "No daily balance data yet",
        "ru": "Пока нет данных по дневному балансу",
        "de": "Noch keine Tagesbilanzdaten",
        "uk": "Поки немає даних про денний баланс"
    },
    "No alerts yet": {
        "en": "No alerts yet",
        "ru": "Пока нет предупреждений",
        "de": "Noch keine Hinweise",
        "uk": "Поки немає попереджень"
    },
    "No goals yet": {
        "en": "No goals yet",
        "ru": "Пока нет целей",
        "de": "Noch keine Ziele",
        "uk": "Поки що немає цілей"
    },
    "No limits yet": {
        "en": "No limits yet",
        "ru": "Пока нет лимитов",
        "de": "Noch keine Limits",
        "uk": "Поки немає лімітів"
    },
    "No payments yet": {
        "en": "No payments yet",
        "ru": "Пока нет платежей",
        "de": "Noch keine Zahlungen",
        "uk": "Поки що немає платежів"
    },
    "Loading...": {
        "en": "Loading...",
        "ru": "Загрузка...",
        "de": "Wird geladen...",
        "uk": "Завантаження..."
    },
    "Goals for": {
        "en": "Goals for",
        "ru": "Цели для",
        "de": "Ziele für",
        "uk": "Цілі для"
    },
    "Goals assigned to you": {
        "en": "Goals assigned to you",
        "ru": "Цели, назначенные вам",
        "de": "Ihnen zugewiesene Ziele",
        "uk": "Цілі, призначені вам"
    },
    "Not connected": {
        "en": "Not connected",
        "ru": "Не подключён",
        "de": "Nicht verbunden",
        "uk": "Не підключено"
    },
    "Access": {
        "en": "Access",
        "ru": "Доступ",
        "de": "Zugriff",
        "uk": "Доступ"
    },
    "Parent": {
        "en": "Parent",
        "ru": "Родитель",
        "de": "Elternteil",
        "uk": "Батько/мати"
    },
    "Child": {
        "en": "Child",
        "ru": "Ребёнок",
        "de": "Kind",
        "uk": "Дитина"
    },
    "Open": {
        "en": "Open",
        "ru": "Открыть",
        "de": "Öffnen",
        "uk": "Відкрити"
    },
    "Are you sure?": {
        "en": "Are you sure?",
        "ru": "Вы уверены?",
        "de": "Sind Sie sicher?",
        "uk": "Ви впевнені?"
    },
    "Confirm": {
        "en": "Confirm",
        "ru": "Подтвердить",
        "de": "Bestätigen",
        "uk": "Підтвердити"
    },

    "Remove": {
        "en": "Remove",
        "ru": "Удалить",
        "de": "Entfernen",
        "uk": "Видалити"
    },

    "Remove participant": {
        "en": "Remove participant",
        "ru": "Удалить участника",
        "de": "Teilnehmer entfernen",
        "uk": "Видалити учасника"
    },
    "Remove participant?": {
        "en": "Remove participant?",
        "ru": "Удалить участника?",
        "de": "Teilnehmer entfernen?",
        "uk": "Видалити учасника?"
    },
    "This participant will be removed from your control list.": {
        "en": "This participant will be removed from your control list.",
        "ru": "Этот участник будет удалён из вашего списка контроля.",
        "de": "Dieser Teilnehmer wird aus Ihrer Kontrollliste entfernt.",
        "uk": "Цього учасника буде видалено з вашого списку контролю."
    },
    "Participant removed": {
        "en": "Participant removed",
        "ru": "Участник удалён",
        "de": "Teilnehmer entfernt",
        "uk": "Учасника видалено"
    },
    "Failed to remove participant": {
        "en": "Failed to remove participant",
        "ru": "Не удалось удалить участника",
        "de": "Teilnehmer konnte nicht entfernt werden",
        "uk": "Не вдалося видалити учасника"
    },
    "Participant link was not found": {
        "en": "Participant link was not found",
        "ru": "Связь с участником не найдена",
        "de": "Teilnehmerverbindung wurde nicht gefunden",
        "uk": "Зв’язок з учасником не знайдено"
    },
    "No connected children yet": {
        "en": "No connected children yet",
        "ru": "Пока нет подключённых детей",
        "de": "Noch keine verbundenen Kinder",
        "uk": "Поки немає підключених дітей"
    },
    "Failed to load children": {
        "en": "Failed to load children",
        "ru": "Не удалось загрузить детей",
        "de": "Kinder konnten nicht geladen werden",
        "uk": "Не вдалося завантажити дітей"
    },
    "Enter the child's email": {
        "en": "Enter the child's email",
        "ru": "Введите email ребёнка",
        "de": "Geben Sie die E-Mail des Kindes ein",
        "uk": "Введіть email дитини"
    },
    "Failed to send invitation": {
        "en": "Failed to send invitation",
        "ru": "Не удалось отправить приглашение",
        "de": "Einladung konnte nicht gesendet werden",
        "uk": "Не вдалося надіслати запрошення"
    },
    "Invitation sent": {
        "en": "Invitation sent",
        "ru": "Приглашение отправлено",
        "de": "Einladung gesendet",
        "uk": "Запрошення надіслано"
    },
    "Control request": {
        "en": "Control request",
        "ru": "Запрос контроля",
        "de": "Kontrollanfrage",
        "uk": "Запит контролю"
    },
    "wants to connect to your profile": {
        "en": "wants to connect to your profile",
        "ru": "хочет подключиться к вашему профилю",
        "de": "möchte sich mit Ihrem Profil verbinden",
        "uk": "хоче підключитися до вашого профілю"
    },
    "Accept": {
        "en": "Accept",
        "ru": "Принять",
        "de": "Annehmen",
        "uk": "Прийняти"
    },
    "Decline": {
        "en": "Decline",
        "ru": "Отклонить",
        "de": "Ablehnen",
        "uk": "Відхилити"
    },
    "Failed to accept invitation": {
        "en": "Failed to accept invitation",
        "ru": "Не удалось принять приглашение",
        "de": "Einladung konnte nicht angenommen werden",
        "uk": "Не вдалося прийняти запрошення"
    },
    "Invitation accepted": {
        "en": "Invitation accepted",
        "ru": "Приглашение принято",
        "de": "Einladung angenommen",
        "uk": "Запрошення прийнято"
    },
    "Declining is not connected to the backend yet": {
        "en": "Declining is not connected to the backend yet",
        "ru": "Отклонение пока не подключено на backend",
        "de": "Ablehnen ist im Backend noch nicht verbunden",
        "uk": "Відхилення ще не підключено на backend"
    },
    "Select a participant first.": {
        "en": "Select a participant first.",
        "ru": "Сначала выберите участника.",
        "de": "Wählen Sie zuerst einen Teilnehmer aus.",
        "uk": "Спочатку виберіть учасника."
    },
    "Failed to create goal": {
        "en": "Failed to create goal",
        "ru": "Не удалось создать цель",
        "de": "Ziel konnte nicht erstellt werden",
        "uk": "Не вдалося створити ціль"
    },
    "Delete goal": {
        "en": "Delete goal",
        "ru": "Удалить цель",
        "de": "Ziel löschen",
        "uk": "Видалити ціль"
    },
    "Untitled": {
        "en": "Untitled",
        "ru": "Без названия",
        "de": "Ohne Titel",
        "uk": "Без назви"
    },
    "not selected": {
        "en": "not selected",
        "ru": "не выбран",
        "de": "nicht ausgewählt",
        "uk": "не вибрано"
    },
    "Failed to edit goal": {
        "en": "Failed to edit goal",
        "ru": "Не удалось изменить цель",
        "de": "Ziel konnte nicht geändert werden",
        "uk": "Не вдалося змінити ціль"
    },
    "Enter a valid amount": {
        "en": "Enter a valid amount",
        "ru": "Введите правильную сумму",
        "de": "Geben Sie einen gültigen Betrag ein",
        "uk": "Введіть правильну суму"
    },
    "Failed to delete goal": {
        "en": "Failed to delete goal",
        "ru": "Не удалось удалить цель",
        "de": "Ziel konnte nicht gelöscht werden",
        "uk": "Не вдалося видалити ціль"
    },
    "Add the first goal for the selected participant": {
        "en": "Add the first goal for the selected participant",
        "ru": "Добавьте первую цель для выбранного участника",
        "de": "Fügen Sie das erste Ziel für den ausgewählten Teilnehmer hinzu",
        "uk": "Додайте першу ціль для вибраного учасника"
    },
    "No goals have been assigned to you yet": {
        "en": "No goals have been assigned to you yet",
        "ru": "Цели вам ещё не назначены",
        "de": "Ihnen wurden noch keine Ziele zugewiesen",
        "uk": "Вам ще не призначено цілей"
    },
    "Financial goal": {
        "en": "Financial goal",
        "ru": "Финансовая цель",
        "de": "Finanzielles Ziel",
        "uk": "Фінансова ціль"
    },
    "of": {
        "en": "of",
        "ru": "из",
        "de": "von",
        "uk": "з"
    },
    "No recurring payments yet": {
        "en": "No recurring payments yet",
        "ru": "Пока нет регулярных платежей",
        "de": "Noch keine regelmäßigen Zahlungen",
        "uk": "Поки що немає регулярних платежів"
    },
    "Card": {
        "en": "Card",
        "ru": "Карта",
        "de": "Karte",
        "uk": "Картка"
    },
    "Bank card": {
        "en": "Bank card",
        "ru": "Банковская карта",
        "de": "Bankkarte",
        "uk": "Банківська картка"
    },
    "Laptop / tech": {
        "en": "Laptop / tech",
        "ru": "Ноутбук / техника",
        "de": "Laptop / Technik",
        "uk": "Ноутбук / техніка"
    },
    "The account was deleted. Choose a new account.": {
        "en": "The account was deleted. Choose a new account.",
        "ru": "Счёт удалён. Выберите новый счёт.",
        "de": "Das Konto wurde gelöscht. Wählen Sie ein neues Konto.",
        "uk": "Рахунок видалено. Виберіть новий рахунок."
    },
    "No recurring payments": {
        "en": "No recurring payments",
        "ru": "Нет регулярных платежей",
        "de": "Keine regelmäßigen Zahlungen",
        "uk": "Немає регулярних платежів"
    },
    "No active payments": {
        "en": "No active payments",
        "ru": "Нет активных платежей",
        "de": "Keine aktiven Zahlungen",
        "uk": "Немає активних платежів"
    },
    "Update goal": {
        "en": "Update goal",
        "ru": "Обновить цель",
        "de": "Ziel aktualisieren",
        "uk": "Оновити ціль"
    },
    "Delete this goal?": {
        "en": "Delete this goal?",
        "ru": "Удалить эту цель?",
        "de": "Dieses Ziel löschen?",
        "uk": "Видалити цю ціль?"
    },
    "Jan": {
        "en": "Jan",
        "ru": "Янв",
        "de": "Jan",
        "uk": "Січ"
    },
    "Feb": {
        "en": "Feb",
        "ru": "Фев",
        "de": "Feb",
        "uk": "Лют"
    },
    "Mar": {
        "en": "Mar",
        "ru": "Мар",
        "de": "Mär",
        "uk": "Бер"
    },
    "Apr": {
        "en": "Apr",
        "ru": "Апр",
        "de": "Apr",
        "uk": "Кві"
    },
    "Jun": {
        "en": "Jun",
        "ru": "Июн",
        "de": "Jun",
        "uk": "Чер"
    },
    "Jul": {
        "en": "Jul",
        "ru": "Июл",
        "de": "Jul",
        "uk": "Лип"
    },
    "Aug": {
        "en": "Aug",
        "ru": "Авг",
        "de": "Aug",
        "uk": "Сер"
    },
    "Sep": {
        "en": "Sep",
        "ru": "Сен",
        "de": "Sep",
        "uk": "Вер"
    },
    "Oct": {
        "en": "Oct",
        "ru": "Окт",
        "de": "Okt",
        "uk": "Жов"
    },
    "Nov": {
        "en": "Nov",
        "ru": "Ноя",
        "de": "Nov",
        "uk": "Лис"
    },
    "Dec": {
        "en": "Dec",
        "ru": "Дек",
        "de": "Dez",
        "uk": "Гру"
    },
    // ==================================================
    // BLOCK 2.11 — TRANSACTIONS PAGE TRANSLATIONS
    // Used mainly by transactions.html / transactions.js:
    // filters, operation table, sorting, export, details modal and delete modal.
    // ==================================================

    "Control income and expenses, filter operations and export history.": {
        "en": "Control income and expenses, filter operations and export history.",
        "ru": "Контролируйте доходы, расходы, фильтруйте операции и экспортируйте историю.",
        "de": "Kontrollieren Sie Einnahmen und Ausgaben, filtern Sie Buchungen und exportieren Sie den Verlauf.",
        "uk": "Контролюйте доходи, витрати, фільтруйте операції та експортуйте історію."
    },
    "Income for period": {
        "en": "Income for period",
        "ru": "Доход за период",
        "de": "Einnahmen im Zeitraum",
        "uk": "Дохід за період"
    },
    "Expense for period": {
        "en": "Expense for period",
        "ru": "Расход за период",
        "de": "Ausgaben im Zeitraum",
        "uk": "Витрати за період"
    },
    "Operation history": {
        "en": "Operation history",
        "ru": "История операций",
        "de": "Buchungsverlauf",
        "uk": "Історія операцій"
    },
    "+ Add transaction": {
        "en": "+ Add transaction",
        "ru": "+ Добавить транзакцию",
        "de": "+ Transaktion hinzufügen",
        "uk": "+ Додати транзакцію"
    },
    "New transaction": {
        "en": "New transaction",
        "ru": "Новая транзакция",
        "de": "Neue Transaktion",
        "uk": "Нова транзакція"
    },
    "Example: salary": {
        "en": "Example: salary",
        "ru": "Например: зарплата",
        "de": "Zum Beispiel: Gehalt",
        "uk": "Наприклад: зарплата"
    },
    "Search operations...": {
        "en": "Search operations...",
        "ru": "Поиск операций...",
        "de": "Buchungen suchen...",
        "uk": "Пошук операцій..."
    },
    "Newest first": {
        "en": "Newest first",
        "ru": "Сначала новые",
        "de": "Neueste zuerst",
        "uk": "Спочатку нові"
    },
    "Oldest first": {
        "en": "Oldest first",
        "ru": "Сначала старые",
        "de": "Älteste zuerst",
        "uk": "Спочатку старі"
    },
    "Highest amount first": {
        "en": "Highest amount first",
        "ru": "Сначала большая сумма",
        "de": "Höchster Betrag zuerst",
        "uk": "Спочатку найбільша сума"
    },
    "Lowest amount first": {
        "en": "Lowest amount first",
        "ru": "Сначала маленькая сумма",
        "de": "Niedrigster Betrag zuerst",
        "uk": "Спочатку найменша сума"
    },
    "Largest first": {
        "en": "Largest first",
        "ru": "Сначала большие",
        "de": "Größte zuerst",
        "uk": "Спочатку великі"
    },
    "Smallest first": {
        "en": "Smallest first",
        "ru": "Сначала маленькие",
        "de": "Kleinste zuerst",
        "uk": "Спочатку малі"
    },
    "All types": {
        "en": "All types",
        "ru": "Все типы",
        "de": "Alle Typen",
        "uk": "Усі типи"
    },
    "Transfers": {
        "en": "Transfers",
        "ru": "Переводы",
        "de": "Überweisungen",
        "uk": "Перекази"
    },
    "All wallets": {
        "en": "All wallets",
        "ru": "Все кошельки",
        "de": "Alle Konten",
        "uk": "Усі гаманці"
    },
    "Wallet / Route": {
        "en": "Wallet / Route",
        "ru": "Кошелёк / Маршрут",
        "de": "Konto",
        "uk": "Гаманець / Маршрут"
    },
    "Actions": {
        "en": "Actions",
        "ru": "Действия",
        "de": "Aktionen",
        "uk": "Дії"
    },
    "Showing 0 operations": {
        "en": "Showing 0 operations",
        "ru": "Показано 0 операций",
        "de": "0 Buchungen angezeigt",
        "uk": "Показано 0 операцій"
    },
    "Showing operations range": {
        "en": "Showing {start}–{end} of {total} operations",
        "ru": "Показано {start}–{end} из {total} операций",
        "de": "{start}–{end} von {total} Buchungen angezeigt",
        "uk": "Показано {start}–{end} з {total} операцій"
    },
    "Show per page:": {
        "en": "Show per page:",
        "ru": "Показывать по:",
        "de": "Anzeigen pro Seite:",
        "uk": "Показувати по:"
    },
    "Show:": {
        "en": "Show:",
        "ru": "Показать:",
        "de": "Anzeigen:",
        "uk": "Показати:"
    },
    "Balance by wallets": {
        "en": "Balance by wallets",
        "ru": "Баланс по кошелькам",
        "de": "Saldo nach Konten",
        "uk": "Баланс за гаманцями"
    },
    "Wallet balances": {
        "en": "Wallet balances",
        "ru": "Балансы кошельков",
        "de": "Kontostände",
        "uk": "Баланси гаманців"
    },
    "Create a wallet on the “Wallets” page": {
        "en": "Create a wallet on the “Wallets” page",
        "ru": "Создайте кошелёк на странице “Кошельки”",
        "de": "Erstellen Sie ein Konto auf der Seite „Konten“",
        "uk": "Створіть гаманець на сторінці “Гаманці”"
    },
    "Export": {
        "en": "Export",
        "ru": "Экспорт",
        "de": "Export",
        "uk": "Експорт"
    },
    "Download operation history in a convenient format.": {
        "en": "Download operation history in a convenient format.",
        "ru": "Скачайте историю операций в удобном формате.",
        "de": "Laden Sie den Buchungsverlauf in einem praktischen Format herunter.",
        "uk": "Завантажте історію операцій у зручному форматі."
    },
    "Download your operation history in a convenient format.": {
        "en": "Download your operation history in a convenient format.",
        "ru": "Скачайте историю операций в удобном формате.",
        "de": "Laden Sie Ihren Buchungsverlauf in einem praktischen Format herunter.",
        "uk": "Завантажте історію операцій у зручному форматі."
    },
    "📗 Export to CSV": {
        "en": "📗 Export to CSV",
        "ru": "📗 Экспорт в CSV",
        "de": "📗 Export als CSV",
        "uk": "📗 Експорт у CSV"
    },
    "Export to CSV": {
        "en": "Export to CSV",
        "ru": "Экспорт в CSV",
        "de": "Export als CSV",
        "uk": "Експорт у CSV"
    },
    "📄 Export to PDF": {
        "en": "📄 Export to PDF",
        "ru": "📄 Экспорт в PDF",
        "de": "📄 Export als PDF",
        "uk": "📄 Експорт у PDF"
    },
    "Export to PDF": {
        "en": "Export to PDF",
        "ru": "Экспорт в PDF",
        "de": "Export als PDF",
        "uk": "Експорт у PDF"
    },
    "The file will contain all filtered operations for the selected period.": {
        "en": "The file will contain all filtered operations for the selected period.",
        "ru": "Файл будет содержать все отфильтрованные операции за выбранный период.",
        "de": "Die Datei enthält alle gefilterten Buchungen für den ausgewählten Zeitraum.",
        "uk": "Файл міститиме всі відфільтровані операції за вибраний період."
    },
    "Operation details": {
        "en": "Operation details",
        "ru": "Детали операции",
        "de": "Buchungsdetails",
        "uk": "Деталі операції"
    },
    "Transfer details": {
        "en": "Transfer details",
        "ru": "Детали перевода",
        "de": "Überweisungsdetails",
        "uk": "Деталі переказу"
    },
    "No description": {
        "en": "No description",
        "ru": "Описание отсутствует",
        "de": "Keine Beschreibung",
        "uk": "Опис відсутній"
    },
    "Delete transfer?": {
        "en": "Delete transfer?",
        "ru": "Удалить перевод?",
        "de": "Überweisung löschen?",
        "uk": "Видалити переказ?"
    },
    "Delete transaction?": {
        "en": "Delete transaction?",
        "ru": "Удалить транзакцию?",
        "de": "Transaktion löschen?",
        "uk": "Видалити транзакцію?"
    },
    "Do you really want to delete this transfer?": {
        "en": "Do you really want to delete this transfer?",
        "ru": "Вы действительно хотите удалить этот перевод?",
        "de": "Möchten Sie diese Überweisung wirklich löschen?",
        "uk": "Ви дійсно хочете видалити цей переказ?"
    },
    "Do you really want to delete this transaction?": {
        "en": "Do you really want to delete this transaction?",
        "ru": "Вы действительно хотите удалить эту транзакцию?",
        "de": "Möchten Sie diese Transaktion wirklich löschen?",
        "uk": "Ви дійсно хочете видалити цю транзакцію?"
    },
    "Delete transfer": {
        "en": "Delete transfer",
        "ru": "Удалить перевод",
        "de": "Überweisung löschen",
        "uk": "Видалити переказ"
    },
    "Delete transaction": {
        "en": "Delete transaction",
        "ru": "Удалить транзакцию",
        "de": "Transaktion löschen",
        "uk": "Видалити транзакцію"
    },
    "Deleting...": {
        "en": "Deleting...",
        "ru": "Удаление...",
        "de": "Wird gelöscht...",
        "uk": "Видалення..."
    },
    "View": {
        "en": "View",
        "ru": "Посмотреть",
        "de": "Anzeigen",
        "uk": "Переглянути"
    },
    "No messages yet.": {
        "en": "No messages yet.",
        "ru": "Пока нет сообщений.",
        "de": "Noch keine Nachrichten.",
        "uk": "Поки немає повідомлень."
    },
    "Goal already reached": {
        "en": "Goal already reached",
        "ru": "Цель уже достигнута",
        "de": "Ziel bereits erreicht",
        "uk": "Ціль уже досягнута"
    },
    "You will reach this goal in 1 month": {
        "en": "You will reach this goal in 1 month",
        "ru": "Вы достигнете этой цели через 1 месяц",
        "de": "Sie erreichen dieses Ziel in 1 Monat",
        "uk": "Ви досягнете цієї цілі через 1 місяць"
    },
    "You will reach this goal in {months} months": {
        "en": "You will reach this goal in {months} months",
        "ru": "Вы достигнете этой цели через {months} месяцев",
        "de": "Sie erreichen dieses Ziel in {months} Monaten",
        "uk": "Ви досягнете цієї цілі через {months} місяців"
    }
};
// ==================================================
// BLOCK 3 — TRANSLATION STATE
// ==================================================

const SFT_TRANSLATABLE_ATTRIBUTES = [
    "placeholder",
    "title",
    "aria-label",
    "value"
];

const sftI18nNodes = new Set();
const sftI18nAttributes = new Set();
let sftApplyingLanguage = false;
let sftRerenderingDynamicPage = false;


// ==================================================
// BLOCK 4 — LANGUAGE HELPERS
// ==================================================

function normalizeLanguage(language) {
    return SFT_LANGUAGE_ALIASES[language] || "en";
}

function getCurrentLanguage() {
    const storedLanguage = localStorage.getItem("sftLanguage") || "en";
    return normalizeLanguage(storedLanguage);
}

function getLanguageMeta(language = getCurrentLanguage()) {
    const normalizedLanguage = normalizeLanguage(language);
    return SFT_LANGUAGES.find(item => item.code === normalizedLanguage) || SFT_LANGUAGES[0];
}

function getLanguageLabel(language = getCurrentLanguage()) {
    return getLanguageMeta(language).label;
}

function t(key, language = getCurrentLanguage()) {
    if (key === null || key === undefined) {
        return "";
    }

    const textKey = String(key);
    const normalizedLanguage = normalizeLanguage(language);
    const entry = SFT_I18N[textKey];

    if (!entry) {
        return textKey;
    }

    return entry[normalizedLanguage] || entry.en || textKey;
}

function translateTemplate(key, values = {}, language = getCurrentLanguage()) {
    let translatedText = t(key, language);

    Object.entries(values).forEach(([name, value]) => {
        translatedText = translatedText.replaceAll(`{${name}}`, String(value));
    });

    return translatedText;
}


// ==================================================
// BLOCK 5 — CONTENT COLLECTION HELPERS
// ==================================================

function getI18nKeyFromElement(element) {
    if (!element) return "";

    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    let node = walker.nextNode();

    while (node) {
        if (node.__sftI18nKey) return node.__sftI18nKey;
        node = walker.nextNode();
    }

    return element.textContent.trim();
}

function rememberTextNodeForI18n(node) {
    const trimmedText = node.nodeValue.replace(/\s+/g, " ").trim();

    if (!trimmedText || !SFT_I18N[trimmedText] || node.__sftI18nKey) return;

    node.__sftI18nKey = trimmedText;
    node.__sftPrefix = node.nodeValue.match(/^\s*/)?.[0] || "";
    node.__sftSuffix = node.nodeValue.match(/\s*$/)?.[0] || "";

    sftI18nNodes.add(node);
}

function rememberAttributesForI18n(element) {
    if (!element.__sftI18nAttributes) {
        element.__sftI18nAttributes = {};
    }

    SFT_TRANSLATABLE_ATTRIBUTES.forEach(attribute => {
        const value = element.getAttribute?.(attribute);

        if (!value || !SFT_I18N[value]) return;

        if (!element.__sftI18nAttributes[attribute]) {
            element.__sftI18nAttributes[attribute] = value;
            sftI18nAttributes.add(element);
        }
    });
}

function collectTranslatableContent(root = document.body) {
    if (!root) return;

    if (root.nodeType === Node.TEXT_NODE) {
        rememberTextNodeForI18n(root);
        return;
    }

    if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_NODE) return;

    if (root.nodeType === Node.ELEMENT_NODE) {
        rememberAttributesForI18n(root);
    }

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
            const parent = node.parentElement;

            if (!parent || ["SCRIPT", "STYLE", "NOSCRIPT"].includes(parent.tagName)) {
                return NodeFilter.FILTER_REJECT;
            }

            const trimmedText = node.nodeValue.replace(/\s+/g, " ").trim();

            return trimmedText && SFT_I18N[trimmedText]
                ? NodeFilter.FILTER_ACCEPT
                : NodeFilter.FILTER_REJECT;
        }
    });

    let node = walker.nextNode();

    while (node) {
        rememberTextNodeForI18n(node);
        node = walker.nextNode();
    }

    root.querySelectorAll?.("[placeholder], [title], [aria-label], [value]").forEach(rememberAttributesForI18n);
}


// ==================================================
// BLOCK 6 — LANGUAGE APPLICATION
// ==================================================

function translateCollectedContent(language = getCurrentLanguage()) {
    if (sftApplyingLanguage) return;

    sftApplyingLanguage = true;

    sftI18nNodes.forEach(node => {
        if (!node.isConnected) {
            sftI18nNodes.delete(node);
            return;
        }

        const key = node.__sftI18nKey;

        if (key) {
            node.nodeValue = `${node.__sftPrefix || ""}${t(key, language)}${node.__sftSuffix || ""}`;
        }
    });

    sftI18nAttributes.forEach(element => {
        if (!element.isConnected) {
            sftI18nAttributes.delete(element);
            return;
        }

        SFT_TRANSLATABLE_ATTRIBUTES.forEach(attribute => {
            const key = element.__sftI18nAttributes?.[attribute];

            if (key) {
                element.setAttribute(attribute, t(key, language));
            }
        });
    });

    sftApplyingLanguage = false;
}

function applyLanguage(language = getCurrentLanguage(), options = {}) {
    const meta = getLanguageMeta(language);

    localStorage.setItem("sftLanguage", meta.code);
    document.documentElement.lang = meta.htmlLang;

    collectTranslatableContent(document.body);
    translateCollectedContent(meta.code);

    updateLanguageButtons(meta);

    if (options.rerenderDynamicPage !== false) {
        rerenderCurrentDynamicPageAfterLanguageChange();
    }
}

function rerenderCurrentDynamicPageAfterLanguageChange() {
    if (sftRerenderingDynamicPage) {
        return;
    }

    if (document.body.dataset.page !== "dashboardPage") {
        return;
    }

    if (typeof loadDashboardPageData !== "function") {
        return;
    }

    sftRerenderingDynamicPage = true;

    Promise.resolve(loadDashboardPageData())
        .finally(function () {
            sftRerenderingDynamicPage = false;
        });
}

function updateLanguageButtons(meta = getLanguageMeta()) {
    document.querySelectorAll(".profile-language-button").forEach(button => {
        button.textContent = `${meta.label}⌄`;
    });
}

function initializeI18n() {
    collectTranslatableContent(document.body);
    applyLanguage(getCurrentLanguage());
}
