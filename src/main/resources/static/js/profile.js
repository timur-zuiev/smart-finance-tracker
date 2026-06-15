// ==================================================
// PROFILE.JS
// Profile page module for Smart Finance Tracker.
//
// profile.html contains only:
// <section id="profilePage"></section>
//
// Responsibilities:
// 1. Render the Profile page layout
// 2. Show current user information
// 3. Handle logout
// 4. Handle profile settings and language switching
// 5. Handle profile edit and password modals
//
// Important:
// This file owns only the Profile page.
// User-created data such as names and email addresses is not translated.
// ==================================================


// ==================================================
// BLOCK 1 — DOM GETTERS
// ==================================================

function getProfilePage() {
    return document.getElementById("profilePage");
}

function getProfileElement(id) {
    return document.getElementById(id);
}





function getLogoutBtn() {
    return document.getElementById("logoutBtn");
}

function getAccountMessageCard() {
    return document.getElementById("accountMessageCard");
}

function getAccountMessageText() {
    return document.getElementById("accountMessageText");
}


// ==================================================
// BLOCK 1.1 — I18N HELPERS
// ==================================================

function profileT(key) {
    if (typeof t === "function") {
        return t(key);
    }

    return key;
}

function profileTranslateMessage(message) {
    if (!message) return "";

    return String(message)
        .split("\n")
        .map(line => profileT(line))
        .join("\n");
}

function applyProfileLanguage() {
    if (typeof applyLanguage === "function") {
        applyLanguage(typeof getCurrentLanguage === "function" ? getCurrentLanguage() : "en");
    }
}


// ==================================================
// BLOCK 2 — PAGE STRUCTURE
// ==================================================

function renderProfilePageStructure() {
    const page = getProfilePage();

    if (!page) {
        console.error("profile.js: #profilePage not found");
        return;
    }

    page.innerHTML = `
        <!-- BLOCK 1 — PROFILE HEADER -->
        <div class="page-header profile-reference-header">
            <div>
                <h1>${profileT("Profile")}</h1>
                <p>${profileT("Manage your account, security and access")}</p>
            </div>
        </div>

        <!-- BLOCK 2 — PROFILE GRID -->
        <div class="profile-reference-grid">

            <!-- BLOCK 2.1 — ACCOUNT STATUS -->
            <section class="card profile-status-card" id="authStatusBox">
                <div class="card-header">
                    <h2>${profileT("Account status")}</h2>
                </div>

                <div class="profile-status-body">
                    <div class="profile-avatar-large" id="profileAvatarLarge">?</div>

                    <div class="profile-status-main">
                        <p>${profileT("Logged in as:")}</p>
                        <strong id="profileAccountEmail">${profileT("Guest")}</strong>
                        <span class="profile-active-badge" id="profileActiveBadge">${profileT("Account inactive")}</span>
                    </div>

                    <div class="profile-status-actions">
                        <button id="logoutBtn" type="button" class="profile-primary-action">${profileT("↪ Log out")}</button>
                        <button type="button" class="profile-secondary-action">${profileT("♙ My profile")}</button>
                    </div>
                </div>

                <div class="profile-meta-row">
                    <span id="profileLastLogin">${profileT("◷ Last login: no data")}</span>
                    <span id="profileLocation">${profileT("⌖ Local session")}</span>
                </div>

                <p id="authStatus" class="profile-hidden-status">${profileT("You are not logged in")}</p>
            </section>

            <!-- BLOCK 2.2 — ACCOUNT MESSAGE -->
            <section class="card account-message-card profile-welcome-card" id="accountMessageCard">
                <div class="card-header">
                    <h2>${profileT("Account message")}</h2>
                </div>

                <div class="profile-welcome-body">
                    <div class="profile-checkmark" id="accountMessageIcon">✓</div>
                    <p id="accountMessageText" class="account-message-text">
                        ${profileT("Welcome.")}<br>
                        <span>${profileT("Account messages and profile settings are shown here.")}</span>
                    </p>
                </div>
            </section>

            <!-- BLOCK 2.3 — PROFILE DATA -->
            <section class="card profile-data-card">
                <div class="card-header">
                    <h2>${profileT("Personal data")}</h2>
                </div>

                <div class="profile-info-row">
                    <span>♙</span>
                    <div>
                        <small>${profileT("Name")}</small>
                        <strong id="profileUserName">${profileT("Guest")}</strong>
                    </div>
                    <button type="button" data-profile-field="name">${profileT("✎ Edit")}</button>
                </div>

                <div class="profile-info-row">
                    <span>✉</span>
                    <div>
                        <small>${profileT("Email")}</small>
                        <strong id="profileUserEmail">${profileT("No email")}</strong>
                    </div>
                    <button type="button" data-profile-field="email">${profileT("✎ Edit")}</button>
                </div>

                <div class="profile-info-row">
                    <span>◎</span>
                    <div>
                        <small>${profileT("Language")}</small>
                        <strong id="profileUserLanguage">${getProfileLanguageLabel()}</strong>
                    </div>
                    <button type="button" data-profile-field="language">${profileT("✎ Edit")}</button>
                </div>
            </section>

            <!-- BLOCK 2.4 — SECURITY -->
            <section class="card profile-security-card">
                <div class="card-header">
                    <h2>${profileT("Security")}</h2>
                </div>

                <button type="button" class="profile-settings-row" data-profile-change-password="true">
                    <span>🔒</span>
                    <div>
                        <strong>${profileT("Change password")}</strong>
                        <small>${profileT("Update your password to protect your account")}</small>
                    </div>
                    <b>›</b>
                </button>
            </section>

        </div>

        <!-- BLOCK 3 — PROFILE MODALS -->
        <div class="profile-modal" id="profileEditModal">
            <div class="profile-modal-card">
                <div class="profile-modal-header">
                    <div>
                        <h2 id="profileEditModalTitle">${profileT("Edit data")}</h2>
                        <p id="profileEditModalSubtitle">${profileT("Enter a new value and save changes.")}</p>
                    </div>

                    <button type="button" class="profile-modal-close" id="profileEditModalClose">×</button>
                </div>

                <form class="profile-modal-form" id="profileEditModalForm">
                    <input type="hidden" id="profileEditFieldInput">

                    <label>
                        <span id="profileEditInputLabel">${profileT("New value")}</span>
                        <input type="text" id="profileEditValueInput" required>
                    </label>

                    <div class="profile-modal-actions">
                        <button type="button" class="profile-modal-cancel" id="profileEditCancel">
                            ${profileT("Cancel")}
                        </button>

                        <button type="submit" class="profile-modal-save">
                            ${profileT("Save")}
                        </button>
                    </div>
                </form>
            </div>
        </div>

        <div class="profile-modal" id="profilePasswordModal">
            <div class="profile-modal-card">
                <div class="profile-modal-header">
                    <div>
                        <h2>${profileT("Change password")}</h2>
                        <p>${profileT("Enter a new password for your account.")}</p>
                    </div>

                    <button type="button" class="profile-modal-close" id="profilePasswordModalClose">×</button>
                </div>

                <form class="profile-modal-form" id="profilePasswordForm">
                    <label>
                        <span>${profileT("New password")}</span>
                        <input type="password" id="profileNewPasswordInput" required>
                    </label>

                    <label>
                        <span>${profileT("Repeat password")}</span>
                        <input type="password" id="profileRepeatPasswordInput" required>
                    </label>

                    <p class="profile-modal-note">
                        ${profileT("The password will be updated for the current account.")}
                    </p>

                    <div class="profile-modal-actions">
                        <button type="button" class="profile-modal-cancel" id="profilePasswordCancel">
                            ${profileT("Cancel")}
                        </button>

                        <button type="submit" class="profile-modal-save">
                            ${profileT("Save password")}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    `;

    bindProfileAuthEvents();
    applyProfileLanguage();
    updateAuthStatus();
}


// ==================================================
// BLOCK 3 — ACCOUNT MESSAGE
// ==================================================

function clearAccountMessage() {
    const accountMessageText = getAccountMessageText();

    if (!accountMessageText) return;

    accountMessageText.innerHTML = `
        ${profileT("Welcome.")}<br>
        <span>${profileT("Account messages and profile settings are shown here.")}</span>
    `;
}

function showAccountMessage(type, message) {
    const accountMessageText = getAccountMessageText();
    const accountMessageIcon = getProfileElement("accountMessageIcon");

    if (!accountMessageText) return;

    const iconMap = {
        success: "✓",
        error: "!",
        info: "i"
    };

    if (accountMessageIcon) {
        accountMessageIcon.textContent = iconMap[type] || "i";
    }

    const translatedMessage = profileTranslateMessage(message);
    accountMessageText.innerHTML = escapeHTML(translatedMessage).replaceAll("\n", "<br>");
}

function showActionMessage(title, details = []) {
    const lines = Array.isArray(details) ? details : [details];

    const translatedTitle = profileT(title);
    const translatedLines = lines.map(line => profileT(line));

    const message = [translatedTitle, ...translatedLines].filter(Boolean).join("\n");

    if (getAccountMessageText() && getProfilePage()?.classList.contains("active-page")) {
        showAccountMessage("info", message);

        getAccountMessageCard()?.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

        return;
    }

    alert(message);
}


// ==================================================
// BLOCK 4 — AUTH STATUS
// ==================================================

function getProfileEmail() {
    if (typeof getLoggedInUser === "function") {
        const loggedEmail = getLoggedInUser();

        if (loggedEmail) return loggedEmail;
    }

    return localStorage.getItem("loggedInUser") ||
        localStorage.getItem("userEmail") ||
        localStorage.getItem("email") ||
        "";
}

function getProfileName(email) {
    const savedName = localStorage.getItem("sftProfileName");

    if (savedName) return savedName;

    if (email && email.includes("@")) {
        return email.split("@")[0];
    }

    return email || profileT("Guest");
}


function updateAuthStatus() {
    const email = getProfileEmail();
    const name = getProfileName(email);
    const isLoggedIn = Boolean(email);

    const avatarLetter = isLoggedIn
        ? name.charAt(0).toUpperCase()
        : "?";

    const profileAvatarLarge = getProfileElement("profileAvatarLarge");
    const profileAccountEmail = getProfileElement("profileAccountEmail");
    const profileActiveBadge = getProfileElement("profileActiveBadge");
    const authStatus = getProfileElement("authStatus");

    const profileUserName = getProfileElement("profileUserName");
    const profileUserEmail = getProfileElement("profileUserEmail");
    if (profileAvatarLarge) {
        profileAvatarLarge.textContent = avatarLetter;
    }

    if (profileAccountEmail) {
        profileAccountEmail.textContent = isLoggedIn ? email : profileT("Guest");
    }

    if (profileActiveBadge) {
        profileActiveBadge.textContent = isLoggedIn
            ? profileT("✓ Account active")
            : profileT("Account inactive");

        profileActiveBadge.classList.toggle("is-inactive", !isLoggedIn);
    }

    if (authStatus) {
        authStatus.textContent = isLoggedIn
            ? `${profileT("Logged in as:")} ${email}`
            : profileT("You are not logged in");
    }

    if (profileUserName) {
        profileUserName.textContent = isLoggedIn ? name : profileT("Guest");
    }

    if (profileUserEmail) {
        profileUserEmail.textContent = isLoggedIn ? email : profileT("No email");
    }

    const lastLogin = getProfileElement("profileLastLogin");
    const savedLastLogin = localStorage.getItem("sftLastLogin");

    if (lastLogin) {
        lastLogin.textContent = savedLastLogin
            ? `${profileT("◷ Last login:")} ${savedLastLogin}`
            : profileT("◷ Last login: no data");
    }

    const profileLocation = getProfileElement("profileLocation");

    if (profileLocation) {
        profileLocation.textContent = profileT("⌖ Local session");
    }

    const languageLabel = getProfileLanguageLabel();
    const profileUserLanguage = getProfileElement("profileUserLanguage");
    const languageButton = document.querySelector(".profile-language-button");

    if (profileUserLanguage) {
        profileUserLanguage.textContent = languageLabel;
    }

    if (languageButton) {
        languageButton.textContent = `${languageLabel}⌄`;
    }

    if (typeof updateNavbarUser === "function") {
        updateNavbarUser();
    }
}


// ==================================================
// BLOCK 5 — PROFILE LANGUAGE / EDIT SETTINGS
// ==================================================

let profileLanguageMenu = null;



function getProfileLanguageLabel() {
    if (typeof getLanguageLabel === "function") {
        return getLanguageLabel();
    }

    return "English (EN)";
}

function setProfileLanguage(language) {
    const aliases = typeof SFT_LANGUAGE_ALIASES !== "undefined"
        ? SFT_LANGUAGE_ALIASES
        : {};

    const nextLanguage = aliases[language] || language || "en";

    if (typeof applyLanguage === "function") {
        applyLanguage(nextLanguage);
    } else {
        localStorage.setItem("sftLanguage", nextLanguage);
    }

    renderProfilePageStructure();

    showActionMessage(
        "Interface language",
        `${profileT("Selected language")}: ${getProfileLanguageLabel()}`
    );
}

function closeLanguageMenu() {
    profileLanguageMenu?.remove();
    profileLanguageMenu = null;
}

function openLanguageMenu(anchor) {
    closeLanguageMenu();

    const languages = typeof SFT_LANGUAGES !== "undefined"
        ? SFT_LANGUAGES
        : [
            { code: "en", label: "English (EN)" },
            { code: "ru", label: "Russian (RU)" },
            { code: "de", label: "Deutsch (DE)" },
            { code: "uk", label: "Ukrainian (UK)" }
        ];

    const currentLanguage = typeof getCurrentLanguage === "function"
        ? getCurrentLanguage()
        : localStorage.getItem("sftLanguage") || "en";

    const menu = document.createElement("div");
    menu.className = "profile-language-menu";

    languages.forEach(language => {
        const option = document.createElement("button");

        option.type = "button";
        option.textContent = language.label;
        option.classList.toggle("active", language.code === currentLanguage);

        option.addEventListener("click", function (event) {
            event.preventDefault();
            event.stopPropagation();

            setProfileLanguage(language.code);
            closeLanguageMenu();
        });

        menu.appendChild(option);
    });

    document.body.appendChild(menu);
    profileLanguageMenu = menu;

    const rect = anchor.getBoundingClientRect();
    const menuRect = menu.getBoundingClientRect();

    const gap = 10;
    const viewportPadding = 16;

    const pageX = window.scrollX || document.documentElement.scrollLeft;
    const pageY = window.scrollY || document.documentElement.scrollTop;

    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;

    let top;

    if (spaceBelow >= menuRect.height + gap + viewportPadding) {
        top = pageY + rect.bottom + gap;
    } else if (spaceAbove >= menuRect.height + gap + viewportPadding) {
        top = pageY + rect.top - menuRect.height - gap;
    } else {
        top = pageY + Math.max(
            viewportPadding,
            window.innerHeight - menuRect.height - viewportPadding
        );
    }

    let left = pageX + rect.right - menuRect.width;

    left = Math.max(pageX + viewportPadding, left);
    left = Math.min(left, pageX + window.innerWidth - menuRect.width - viewportPadding);

    menu.style.left = `${left}px`;
    menu.style.top = `${top}px`;

    setTimeout(function () {
        document.addEventListener("click", closeLanguageMenu, {
            once: true
        });
    }, 0);
}

let profileEditModalState = {
    field: "",
    valueElement: null
};

function openProfileEditModal(field, valueElement) {
    if (!valueElement) return;

    const fieldLabels = {
        name: "Name",
        email: "Email"
    };

    const label = fieldLabels[field] || field;
    const currentValue = valueElement.textContent.trim();

    profileEditModalState = {
        field,
        valueElement
    };

    const modal = getProfileElement("profileEditModal");
    const title = getProfileElement("profileEditModalTitle");
    const subtitle = getProfileElement("profileEditModalSubtitle");
    const fieldInput = getProfileElement("profileEditFieldInput");
    const inputLabel = getProfileElement("profileEditInputLabel");
    const valueInput = getProfileElement("profileEditValueInput");

    if (!modal || !valueInput) return;

    if (title) {
        title.textContent = `${profileT("Edit")}: ${profileT(label)}`;
    }

    if (subtitle) {
        subtitle.textContent = profileT("Enter a new value and save changes.");
    }

    if (fieldInput) {
        fieldInput.value = field;
    }

    if (inputLabel) {
        inputLabel.textContent = profileT("New value");
    }

    valueInput.type = field === "email" ? "email" : "text";
    valueInput.value = currentValue;
    valueInput.placeholder = profileT(label);

    modal.classList.add("is-open");

    setTimeout(function () {
        valueInput.focus();
        valueInput.select();
    }, 50);
}

function closeProfileEditModal() {
    getProfileElement("profileEditModal")?.classList.remove("is-open");

    profileEditModalState = {
        field: "",
        valueElement: null
    };
}

async function saveProfileEditModal(event) {
    event.preventDefault();

    const field = profileEditModalState.field;
    const valueInput = getProfileElement("profileEditValueInput");
    const nextValue = valueInput?.value.trim();

    if (!field || !nextValue) {
        showActionMessage("Field not changed", "The value cannot be empty.");
        return;
    }

    if (field === "email" && !nextValue.includes("@")) {
        showActionMessage("Email", "Enter a valid email");
        return;
    }

    if (field === "name") {
        localStorage.setItem("sftProfileName", nextValue);

        closeProfileEditModal();
        updateAuthStatus();

        showActionMessage("Profile updated", `${profileT("Name")}: ${nextValue}`);
        return;
    }

    if (field === "email") {
        const currentEmail = getProfileEmail();

        try {
            const response = await fetch("/users/email", {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    currentEmail,
                    newEmail: nextValue
                })
            });

            const resultText = await response.text();

            if (!response.ok) {
                showActionMessage("Email", resultText || "Failed to change email");
                return;
            }

            localStorage.setItem("loggedInUser", nextValue);

            closeProfileEditModal();
            updateAuthStatus();

            showActionMessage("Profile updated", `${profileT("Email")}: ${nextValue}`);
            return;

        } catch (error) {
            console.error("Email update failed:", error);
            showActionMessage("Email", "Failed to change email");
            return;
        }
    }

    closeProfileEditModal();
    updateAuthStatus();
}

function openPasswordModal() {
    const modal = getProfileElement("profilePasswordModal");
    const newPasswordInput = getProfileElement("profileNewPasswordInput");
    const repeatPasswordInput = getProfileElement("profileRepeatPasswordInput");

    if (!modal) return;

    if (newPasswordInput) newPasswordInput.value = "";
    if (repeatPasswordInput) repeatPasswordInput.value = "";

    modal.classList.add("is-open");

    setTimeout(function () {
        newPasswordInput?.focus();
    }, 50);
}

function closePasswordModal() {
    getProfileElement("profilePasswordModal")?.classList.remove("is-open");
}

async function saveProfilePassword(event) {
    event.preventDefault();

    const email = getProfileEmail();
    const newPassword = getProfileElement("profileNewPasswordInput")?.value.trim();
    const repeatPassword = getProfileElement("profileRepeatPasswordInput")?.value.trim();

    if (!email) {
        showActionMessage("Error", "User not found");
        return;
    }

    if (!newPassword || !repeatPassword) {
        showActionMessage("Change password", "Fill in all fields");
        return;
    }

    if (newPassword.length < 4) {
        showActionMessage("Change password", "Password must contain at least 4 characters");
        return;
    }

    if (newPassword !== repeatPassword) {
        showActionMessage("Change password", "Passwords do not match");
        return;
    }

    try {
        const tokenResponse = await fetch("/users/request-password-reset", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email })
        });

        const tokenText = await tokenResponse.text();

        if (!tokenResponse.ok) {
            showActionMessage("Change password", tokenText || "Failed to request reset token");
            return;
        }

        const resetResponse = await fetch("/users/reset-password", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                token: tokenText,
                newPassword
            })
        });

        const resetText = await resetResponse.text();

        if (!resetResponse.ok) {
            showActionMessage("Change password", resetText || "Failed to reset password");
            return;
        }

        closePasswordModal();
        showActionMessage("Password updated", "New password saved.");

    } catch (error) {
        console.error("Password change failed:", error);
        showActionMessage("Change password", "Failed to update password");
    }
}

function editProfileField(field, valueElement) {
    if (field === "language") {
        return;
    }

    openProfileEditModal(field, valueElement);
}


// ==================================================
// BLOCK 6 — PROFILE BUTTONS
// ==================================================

function wireProfileButtons() {
    document.addEventListener("click", function (event) {
        const profileEditButton = event.target.closest(".profile-data-card .profile-info-row button");

        if (profileEditButton) {
            event.preventDefault();
            event.stopImmediatePropagation();

            const row = profileEditButton.closest(".profile-info-row");
            const field = profileEditButton.dataset.profileField;

            if (field === "language") {
                openLanguageMenu(profileEditButton);
                return;
            }

            editProfileField(field, row?.querySelector("strong"));
            return;
        }

        const languageButton = event.target.closest(".profile-language-button");

        if (languageButton) {
            event.preventDefault();
            event.stopImmediatePropagation();

            openLanguageMenu(languageButton);
            return;
        }
        const changePasswordButton = event.target.closest("[data-profile-change-password='true']");

        if (changePasswordButton) {
            event.preventDefault();
            event.stopImmediatePropagation();

            openPasswordModal();
            return;
        }

    }, true);


    getProfileElement("profileEditModalForm")?.addEventListener("submit", saveProfileEditModal);
    getProfileElement("profileEditModalClose")?.addEventListener("click", closeProfileEditModal);
    getProfileElement("profileEditCancel")?.addEventListener("click", closeProfileEditModal);

    getProfileElement("profilePasswordForm")?.addEventListener("submit", saveProfilePassword);
    getProfileElement("profilePasswordModalClose")?.addEventListener("click", closePasswordModal);
    getProfileElement("profilePasswordCancel")?.addEventListener("click", closePasswordModal);

    document.querySelectorAll(".profile-modal").forEach(modal => {
        modal.addEventListener("click", function (event) {
            if (event.target === modal) {
                modal.classList.remove("is-open");
            }
        });
    });

    document.querySelectorAll(".profile-secondary-action").forEach(button => {
        button.addEventListener("click", function () {
            const email = requireLogin();

            if (!email) return;

            showActionMessage("My profile", [
                `Email: ${email}`,
                "Status: active local session",
                "Transaction, goal and budget data is loaded from the backend using this email."
            ]);
        });
    });
}


// ==================================================
// BLOCK 7 — AUTH EVENTS
// ==================================================

function bindProfileAuthEvents() {

    getLogoutBtn()?.addEventListener("click", function () {
        if (typeof logoutUserAndRedirect === "function") {
            logoutUserAndRedirect();
            return;
        }

        if (typeof logoutUser === "function") {
            logoutUser();
        } else {
            localStorage.removeItem("loggedInUser");
        }

        window.location.href = "auth.html";
    });
}
