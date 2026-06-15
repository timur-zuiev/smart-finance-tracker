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

## Profile

![Profile](screenshots/profile.png)

---

# ⚙ Local Setup

Clone repository:

```bash
git clone https://github.com/timur-zuiev/smart-finance-tracker.git
```

Create local database:

```sql
CREATE DATABASE smart_finance_tracker;
```

Create:

```text
src/main/resources/application-local.properties
```

Example:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/smart_finance_tracker
spring.datasource.username=postgres
spring.datasource.password=your_password
```

Run application:

```bash
mvn spring-boot:run
```

Open:

```text
http://localhost:8080/auth.html
```

---

# 👨‍💻 Author

**Timur Zuiev**

Frontend & Backend Developer

Austria 🇦🇹
