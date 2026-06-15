package com.tymur.smartfinancetracker.service;

import com.tymur.smartfinancetracker.model.CategoryExpense;
import com.tymur.smartfinancetracker.model.DailyBalance;
import com.tymur.smartfinancetracker.model.FinanceSummary;
import com.tymur.smartfinancetracker.model.MonthlyIncomeExpense;
import com.tymur.smartfinancetracker.model.Transaction;
import com.tymur.smartfinancetracker.model.TransactionCategory;
import com.tymur.smartfinancetracker.model.TransactionType;
import com.tymur.smartfinancetracker.model.User;
import com.tymur.smartfinancetracker.model.Wallet;
import com.tymur.smartfinancetracker.repository.TransactionRepository;
import com.tymur.smartfinancetracker.repository.UserRepository;
import com.tymur.smartfinancetracker.repository.WalletRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.TreeMap;
import java.util.stream.Collectors;

@Service
public class TransactionService {

    private static final double MAX_MONEY_AMOUNT = 100_000_000;

    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;
    private final WalletRepository walletRepository;

    public TransactionService(TransactionRepository transactionRepository,
                              UserRepository userRepository,
                              WalletRepository walletRepository) {
        this.transactionRepository = transactionRepository;
        this.userRepository = userRepository;
        this.walletRepository = walletRepository;
    }

    private BigDecimal money(BigDecimal value) {
        if (value == null) {
            return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        }

        return value.setScale(2, RoundingMode.HALF_UP);
    }

    private BigDecimal money(double value) {
        return BigDecimal.valueOf(value).setScale(2, RoundingMode.HALF_UP);
    }

    private void validateTransaction(Transaction transaction) {
        if (transaction.getAmount() <= 0) {
            throw new RuntimeException("Amount must be greater than 0");
        }

        if (transaction.getAmount() > MAX_MONEY_AMOUNT) {
            throw new RuntimeException("Amount must not be greater than 100.000.000");
        }

        if (transaction.getType() == null) {
            throw new RuntimeException("Transaction type is required");
        }

        if (transaction.getDate() == null) {
            throw new RuntimeException("Transaction date is required");
        }

        if (transaction.getCategory() == null) {
            throw new RuntimeException("Transaction category is required");
        }

        if (transaction.getAccountType() == null || transaction.getAccountType().isBlank()) {
            throw new RuntimeException("Transaction account type is required");
        }
    }

    private boolean isCustomWalletAccount(String account) {
        return account != null && account.startsWith("CUSTOM_WALLET_");
    }

    private Long getCustomWalletId(String account) {
        try {
            return Long.parseLong(account.replace("CUSTOM_WALLET_", ""));
        } catch (NumberFormatException exception) {
            throw new RuntimeException("Invalid custom wallet account");
        }
    }

    private Wallet getUserWallet(User user, String account) {
        Wallet wallet = walletRepository.findById(getCustomWalletId(account))
                .orElseThrow(() -> new RuntimeException("Wallet not found"));

        if (wallet.getUser() == null || !wallet.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Wallet does not belong to current user");
        }

        if (wallet.isArchived()) {
            throw new RuntimeException("Wallet is archived");
        }

        return wallet;
    }

    private void applyCustomWalletTransaction(User user, Transaction transaction, int direction) {
        if (!isCustomWalletAccount(transaction.getAccountType())) {
            return;
        }

        Wallet wallet = getUserWallet(user, transaction.getAccountType());

        BigDecimal amount = money(transaction.getAmount());

        BigDecimal delta = transaction.getType() == TransactionType.INCOME
                ? amount
                : amount.negate();

        BigDecimal directionValue = BigDecimal.valueOf(direction);

        BigDecimal currentBalance = money(wallet.getBalance());
        BigDecimal newBalance = currentBalance.add(delta.multiply(directionValue));

        wallet.setBalance(money(newBalance));
        walletRepository.save(wallet);
    }

    public Transaction saveTransaction(Transaction transaction) {
        validateTransaction(transaction);
        return transactionRepository.save(transaction);
    }

    public Transaction saveTransactionForUser(String email, Transaction transaction) {
        validateTransaction(transaction);

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email " + email));

        transaction.setUser(user);
        applyCustomWalletTransaction(user, transaction, 1);

        return transactionRepository.save(transaction);
    }

    public List<Transaction> getAllTransactions() {
        return transactionRepository.findAll();
    }

    public List<Transaction> getTransactionsByUserEmail(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email " + email));

        return transactionRepository.findByUser(user);
    }

    public Optional<Transaction> getTransactionById(Long id) {
        return transactionRepository.findById(id);
    }

    public void deleteTransactionById(Long id) {
        Transaction transaction = transactionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Transaction not found with id " + id));

        applyCustomWalletTransaction(transaction.getUser(), transaction, -1);
        transactionRepository.deleteById(id);
    }

    public Transaction updateTransaction(Long id, Transaction updatedTransaction) {
        return transactionRepository.findById(id)
                .map(transaction -> {
                    validateTransaction(updatedTransaction);

                    applyCustomWalletTransaction(transaction.getUser(), transaction, -1);

                    transaction.setAmount(updatedTransaction.getAmount());
                    transaction.setType(updatedTransaction.getType());
                    transaction.setDate(updatedTransaction.getDate());
                    transaction.setDescription(updatedTransaction.getDescription());
                    transaction.setCategory(updatedTransaction.getCategory());
                    transaction.setAccountType(updatedTransaction.getAccountType());

                    applyCustomWalletTransaction(transaction.getUser(), transaction, 1);

                    return transactionRepository.save(transaction);
                })
                .orElseThrow(() -> new RuntimeException("Transaction not found with id " + id));
    }

    public FinanceSummary getFinanceSummary() {
        List<Transaction> transactions = transactionRepository.findAll();

        double totalIncome = transactions.stream()
                .filter(transaction -> transaction.getType() == TransactionType.INCOME)
                .mapToDouble(Transaction::getAmount)
                .sum();

        double totalExpense = transactions.stream()
                .filter(transaction -> transaction.getType() == TransactionType.EXPENSE)
                .mapToDouble(Transaction::getAmount)
                .sum();

        double balance = totalIncome - totalExpense;

        return new FinanceSummary(totalIncome, totalExpense, balance);
    }

    public FinanceSummary getFinanceSummaryByUserEmail(String email) {
        List<Transaction> transactions = getTransactionsByUserEmail(email);

        double totalIncome = transactions.stream()
                .filter(transaction -> transaction.getType() == TransactionType.INCOME)
                .mapToDouble(Transaction::getAmount)
                .sum();

        double totalExpense = transactions.stream()
                .filter(transaction -> transaction.getType() == TransactionType.EXPENSE)
                .mapToDouble(Transaction::getAmount)
                .sum();

        double balance = totalIncome - totalExpense;

        return new FinanceSummary(totalIncome, totalExpense, balance);
    }

    public List<CategoryExpense> getExpensesByCategory(String email) {
        List<Transaction> transactions = getTransactionsByUserEmail(email);

        Map<TransactionCategory, Double> expensesByCategory = transactions.stream()
                .filter(transaction -> transaction.getType() == TransactionType.EXPENSE)
                .collect(Collectors.groupingBy(
                        transaction -> transaction.getCategory() != null
                                ? transaction.getCategory()
                                : TransactionCategory.OTHER,
                        Collectors.summingDouble(Transaction::getAmount)
                ));

        return expensesByCategory.entrySet().stream()
                .map(entry -> new CategoryExpense(entry.getKey(), entry.getValue()))
                .toList();
    }

    public List<Transaction> getTopExpenses(String email) {
        List<Transaction> transactions = getTransactionsByUserEmail(email);

        return transactions.stream()
                .filter(transaction -> transaction.getType() == TransactionType.EXPENSE)
                .sorted((t1, t2) -> Double.compare(t2.getAmount(), t1.getAmount()))
                .limit(5)
                .toList();
    }

    public FinanceSummary getMonthlySummary(String email) {
        List<Transaction> transactions = getTransactionsByUserEmail(email);

        LocalDate today = LocalDate.now();
        int currentYear = today.getYear();
        int currentMonth = today.getMonthValue();

        List<Transaction> monthlyTransactions = transactions.stream()
                .filter(transaction -> transaction.getDate() != null)
                .filter(transaction -> transaction.getDate().getYear() == currentYear)
                .filter(transaction -> transaction.getDate().getMonthValue() == currentMonth)
                .toList();

        double totalIncome = monthlyTransactions.stream()
                .filter(transaction -> transaction.getType() == TransactionType.INCOME)
                .mapToDouble(Transaction::getAmount)
                .sum();

        double totalExpense = monthlyTransactions.stream()
                .filter(transaction -> transaction.getType() == TransactionType.EXPENSE)
                .mapToDouble(Transaction::getAmount)
                .sum();

        double balance = totalIncome - totalExpense;

        return new FinanceSummary(totalIncome, totalExpense, balance);
    }

    public List<DailyBalance> getDailyBalanceLast30Days(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email " + email));

        List<Wallet> wallets = walletRepository.findByUserAndArchivedFalse(user);
        List<Transaction> transactions = transactionRepository.findByUser(user);

        List<String> activeWalletKeys = wallets.stream()
                .map(wallet -> "CUSTOM_WALLET_" + wallet.getId())
                .toList();

        LocalDate today = LocalDate.now();
        LocalDate startDate = today.minusDays(29);

        double currentTotalBalance = wallets.stream()
                .map(wallet -> money(wallet.getBalance()).doubleValue())
                .mapToDouble(Double::doubleValue)
                .sum();

        List<DailyBalance> dailyBalances = new ArrayList<>();

        for (LocalDate date = startDate; !date.isAfter(today); date = date.plusDays(1)) {
            LocalDate currentDate = date;

            double futureTransactionEffect = transactions.stream()
                    .filter(transaction -> transaction.getDate() != null)
                    .filter(transaction -> !transaction.getDate().isAfter(today))
                    .filter(transaction -> transaction.getDate().isAfter(currentDate))
                    .filter(transaction -> activeWalletKeys.contains(transaction.getAccountType()))
                    .mapToDouble(transaction -> {
                        if (transaction.getType() == TransactionType.INCOME) {
                            return transaction.getAmount();
                        }

                        if (transaction.getType() == TransactionType.EXPENSE) {
                            return -transaction.getAmount();
                        }

                        return 0;
                    })
                    .sum();

            double balanceForDate = currentTotalBalance - futureTransactionEffect;

            dailyBalances.add(new DailyBalance(currentDate, balanceForDate));
        }

        return dailyBalances;
    }

    public List<MonthlyIncomeExpense> getMonthlyIncomeExpense(String email) {
        List<Transaction> transactions = getTransactionsByUserEmail(email);

        Map<String, MonthlyIncomeExpense> monthlyMap = new TreeMap<>();

        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM");

        for (Transaction transaction : transactions) {
            if (transaction.getDate() == null || transaction.getType() == null) {
                continue;
            }

            String month = transaction.getDate().format(formatter);

            monthlyMap.putIfAbsent(month, new MonthlyIncomeExpense(month, 0.0, 0.0));

            MonthlyIncomeExpense monthlyData = monthlyMap.get(month);

            if (transaction.getType() == TransactionType.INCOME) {
                monthlyData.setIncome(monthlyData.getIncome() + transaction.getAmount());
            } else if (transaction.getType() == TransactionType.EXPENSE) {
                monthlyData.setExpense(monthlyData.getExpense() + transaction.getAmount());
            }
        }

        return new ArrayList<>(monthlyMap.values());
    }

    public String exportTransactionsToCsv(String email) {
        List<Transaction> transactions = getTransactionsByUserEmail(email);

        StringBuilder csv = new StringBuilder();

        csv.append("Date,Type,Category,Account Type,Amount,Description\n");

        for (Transaction transaction : transactions) {
            csv.append(transaction.getDate()).append(",");
            csv.append(transaction.getType()).append(",");
            csv.append(transaction.getCategory()).append(",");
            csv.append(transaction.getAccountType()).append(",");
            csv.append(transaction.getAmount()).append(",");
            csv.append(escapeCsvValue(transaction.getDescription())).append("\n");
        }

        return csv.toString();
    }

    private String escapeCsvValue(String value) {
        if (value == null) {
            return "";
        }

        String escapedValue = value.replace("\"", "\"\"");

        if (escapedValue.contains(",") || escapedValue.contains("\"") || escapedValue.contains("\n")) {
            return "\"" + escapedValue + "\"";
        }

        return escapedValue;
    }

    public List<Transaction> getTransactionsByUserId(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return transactionRepository.findByUser(user);
    }

    public FinanceSummary getFinanceSummaryByUserId(Long userId) {
        List<Transaction> transactions = getTransactionsByUserId(userId);

        double totalIncome = 0;
        double totalExpense = 0;

        for (Transaction transaction : transactions) {
            if (transaction.getType() == TransactionType.INCOME) {
                totalIncome += transaction.getAmount();
            } else if (transaction.getType() == TransactionType.EXPENSE) {
                totalExpense += transaction.getAmount();
            }
        }

        return new FinanceSummary(totalIncome, totalExpense, totalIncome - totalExpense);
    }
}