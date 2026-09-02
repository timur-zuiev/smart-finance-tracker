# 💰 Smart Finance Tracker
## 📌 Project Overview

Smart Finance Tracker is a full-stack web application designed to help users manage personal and family finances.

Key capabilities:
- Financial analytics dashboard
- Wallet management
- Income and expense tracking
- Budget planning
- Financial goals
- Family control system
- PDF and CSV export
- Multi-language support

---

# 🚀 Main Features

### 📊 Dashboard

* Financial overview
* Income and expense statistics
* Balance tracking
* Forecast calculations
* Interactive charts and analytics

### 💳 Wallet Management

* Multiple wallets support
* Custom wallet colors and icons
* Deposit and withdrawal operations
* Transfers between wallets
* Balance distribution analytics

### 💸 Transaction Management

* Income and expense tracking
* Categories and filtering
* Search functionality
* Transaction history
* CSV export
* PDF export

### 🎯 Financial Goals

* Create savings goals
* Track progress
* Add funds to goals
* Visual progress indicators

### 📅 Budget Planning

* Budget limits by category
* Spending monitoring
* Monthly planning
* Payment calendar

### 🔄 Recurring Payments

* Monthly recurring expenses
* Scheduled payments
* Forecast calculations

### 👨‍👩‍👧 Family Control System

* Parent / Child roles
* Participant management
* Shared financial monitoring
* Goal assignment
* Family analytics dashboard

### 🌍 Multi-language Support

* English
* German
* Russian
* Ukrainian

---

# 🛠 Technologies

## Backend

* Java
* Spring Boot
* Spring Data JPA
* Hibernate
* REST API
* Maven

## Database

* PostgreSQL

## Frontend

* HTML5
* CSS3
* JavaScript (ES6+)

## Libraries

* Chart.js
* iText PDF

## Development Tools

* IntelliJ IDEA
* Git
* GitHub
* pgAdmin

---

# 📷 Screenshots

## Dashboard

![Dashboard](screenshots/dashboard.png)

## Wallets

![Wallets](screenshots/wallets.png)

## Transactions

![Transactions](screenshots/transactions.png)

## Planning

![Planning](screenshots/planning.png)

## Family Control

![Family Control](screenshots/control.png)

## ⚙ Local Setup

### Requirements

- Java 17
- PostgreSQL
- Git

### 1. Clone the repository

```bash
git clone https://github.com/timur-zuiev/smart-finance-tracker.git
cd smart-finance-tracker
```

### 2. Create the PostgreSQL database

```bash
createdb smart_finance_tracker
```

### 3. Configure database environment variables

```bash
export DB_URL="jdbc:postgresql://localhost:5432/smart_finance_tracker"
export DB_USERNAME="your_postgresql_username"
export DB_PASSWORD="your_postgresql_password"
```

If your PostgreSQL installation does not require a password, DB_PASSWORD can be empty.

### 4. Run the application

macOS / Linux:

```bash
./mvnw spring-boot:run
```

Windows:

```bash
mvnw.cmd spring-boot:run
```

Hibernate will create the required database tables automatically.

### 5. Open the application

```text
http://localhost:8080/auth.html
```


---

# 👨‍💻 Author

**Timur Zuiev**

Frontend & Backend Developer

Austria 🇦🇹
