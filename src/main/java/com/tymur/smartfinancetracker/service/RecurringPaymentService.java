package com.tymur.smartfinancetracker.service;

import com.tymur.smartfinancetracker.model.RecurringPayment;
import com.tymur.smartfinancetracker.model.Transaction;
import com.tymur.smartfinancetracker.model.TransactionType;
import com.tymur.smartfinancetracker.model.User;
import com.tymur.smartfinancetracker.model.Wallet;
import com.tymur.smartfinancetracker.repository.RecurringPaymentRepository;
import com.tymur.smartfinancetracker.repository.TransactionRepository;
import com.tymur.smartfinancetracker.repository.UserRepository;
import com.tymur.smartfinancetracker.repository.WalletRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
public class RecurringPaymentService {

    private static final double MAX_MONEY_AMOUNT = 100_000_000;

    private final RecurringPaymentRepository recurringPaymentRepository;
    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;
    private final WalletRepository walletRepository;

    public RecurringPaymentService(
            RecurringPaymentRepository recurringPaymentRepository,
            TransactionRepository transactionRepository,
            UserRepository userRepository,
            WalletRepository walletRepository
    ) {
        this.recurringPaymentRepository = recurringPaymentRepository;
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

    private void validateRecurringPayment(RecurringPayment recurringPayment) {
        if (recurringPayment == null) {
            throw new RuntimeException("Recurring payment is required");
        }

        if (recurringPayment.getTitle() == null || recurringPayment.getTitle().trim().isEmpty()) {
            throw new RuntimeException("Recurring payment title is required");
        }

        if (recurringPayment.getAmount() <= 0) {
            throw new RuntimeException("Amount must be greater than 0");
        }

        if (recurringPayment.getAmount() > MAX_MONEY_AMOUNT) {
            throw new RuntimeException("Amount must not be greater than 100.000.000");
        }

        if (recurringPayment.getType() == null) {
            throw new RuntimeException("Recurring payment type is required");
        }

        if (recurringPayment.getFrequency() == null) {
            throw new RuntimeException("Recurring payment frequency is required");
        }

        if (recurringPayment.getStartDate() == null) {
            throw new RuntimeException("Recurring payment start date is required");
        }

        if (recurringPayment.getCategory() == null) {
            throw new RuntimeException("Recurring payment category is required");
        }

        if (recurringPayment.getAccountType() == null || recurringPayment.getAccountType().isBlank()) {
            throw new RuntimeException("Recurring payment account type is required");
        }
    }

    private boolean isCustomWalletAccount(String accountType) {
        return accountType != null && accountType.startsWith("CUSTOM_WALLET_");
    }

    private Long getCustomWalletId(String accountType) {
        try {
            return Long.parseLong(accountType.replace("CUSTOM_WALLET_", ""));
        } catch (NumberFormatException exception) {
            throw new RuntimeException("Invalid custom wallet account");
        }
    }

    private Wallet getActiveUserWallet(User user, String accountType) {
        Wallet wallet = walletRepository.findById(getCustomWalletId(accountType))
                .orElseThrow(() -> new RuntimeException("Wallet not found"));

        if (wallet.getUser() == null || !wallet.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Wallet does not belong to current user");
        }

        if (wallet.isArchived()) {
            throw new RuntimeException("Wallet is archived");
        }

        return wallet;
    }

    private void applyRecurringPaymentToWallet(User user, RecurringPayment payment) {
        if (!isCustomWalletAccount(payment.getAccountType())) {
            return;
        }

        Wallet wallet = getActiveUserWallet(user, payment.getAccountType());

        BigDecimal amount = money(BigDecimal.valueOf(payment.getAmount()));

        BigDecimal delta = payment.getType() == TransactionType.INCOME
                ? amount
                : amount.negate();

        BigDecimal currentBalance = money(wallet.getBalance());
        BigDecimal newBalance = currentBalance.add(delta);

        wallet.setBalance(money(newBalance));
        walletRepository.save(wallet);
    }

    private boolean shouldProcessRecurringPayment(RecurringPayment payment, LocalDate today) {
        if (payment.getStartDate().isAfter(today)) {
            return false;
        }

        LocalDate lastProcessedDate = payment.getLastProcessedDate();

        if (lastProcessedDate == null) {
            return true;
        }

        return switch (payment.getFrequency()) {
            case DAILY -> lastProcessedDate.plusDays(1).isBefore(today)
                    || lastProcessedDate.plusDays(1).isEqual(today);

            case WEEKLY -> lastProcessedDate.plusWeeks(1).isBefore(today)
                    || lastProcessedDate.plusWeeks(1).isEqual(today);

            case MONTHLY -> lastProcessedDate.plusMonths(1).isBefore(today)
                    || lastProcessedDate.plusMonths(1).isEqual(today);
        };
    }

    public RecurringPayment saveRecurringPaymentForUser(String email, RecurringPayment recurringPayment) {
        validateRecurringPayment(recurringPayment);

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email " + email));

        recurringPayment.setTitle(recurringPayment.getTitle().trim());
        recurringPayment.setUser(user);

        return recurringPaymentRepository.save(recurringPayment);
    }

    public List<RecurringPayment> getRecurringPaymentsByUserEmail(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email " + email));

        return recurringPaymentRepository.findByUser(user);
    }

    public Optional<RecurringPayment> getRecurringPaymentById(Long id) {
        return recurringPaymentRepository.findById(id);
    }

    public void deleteRecurringPaymentById(Long id) {
        recurringPaymentRepository.deleteById(id);
    }

    public RecurringPayment updateRecurringPayment(Long id, RecurringPayment updatedRecurringPayment) {
        return recurringPaymentRepository.findById(id)
                .map(recurringPayment -> {
                    validateRecurringPayment(updatedRecurringPayment);

                    recurringPayment.setTitle(updatedRecurringPayment.getTitle().trim());
                    recurringPayment.setAmount(updatedRecurringPayment.getAmount());
                    recurringPayment.setType(updatedRecurringPayment.getType());
                    recurringPayment.setFrequency(updatedRecurringPayment.getFrequency());
                    recurringPayment.setStartDate(updatedRecurringPayment.getStartDate());
                    recurringPayment.setCategory(updatedRecurringPayment.getCategory());
                    recurringPayment.setAccountType(updatedRecurringPayment.getAccountType());

                    return recurringPaymentRepository.save(recurringPayment);
                })
                .orElseThrow(() -> new RuntimeException("Recurring payment not found with id " + id));
    }

    private void createTransactionFromRecurringPayment(User user, RecurringPayment payment, LocalDate date) {
        Transaction transaction = new Transaction();

        transaction.setAmount(payment.getAmount());
        transaction.setType(payment.getType());
        transaction.setDate(date);
        transaction.setDescription(payment.getTitle());
        transaction.setCategory(payment.getCategory());
        transaction.setAccountType(payment.getAccountType());
        transaction.setUser(user);

        transactionRepository.save(transaction);
    }

    private int processRecurringPaymentsForUser(User user) {
        List<RecurringPayment> recurringPayments = recurringPaymentRepository.findByUser(user);

        LocalDate today = LocalDate.now();

        int createdTransactionsCount = 0;

        for (RecurringPayment payment : recurringPayments) {
            if (!shouldProcessRecurringPayment(payment, today)) {
                continue;
            }

            try {
                applyRecurringPaymentToWallet(user, payment);
                createTransactionFromRecurringPayment(user, payment, today);

                payment.setLastProcessedDate(today);
                recurringPaymentRepository.save(payment);

                createdTransactionsCount++;

            } catch (RuntimeException exception) {
                System.out.println(
                        "Skipped recurring payment " + payment.getId() + ": " + exception.getMessage()
                );
            }
        }

        return createdTransactionsCount;
    }

    public String processRecurringPayments(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email " + email));

        int createdTransactionsCount = processRecurringPaymentsForUser(user);

        return "Recurring payments processed successfully. Created transactions: " + createdTransactionsCount;
    }

    public String processSingleRecurringPayment(Long id, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email " + email));

        RecurringPayment payment = recurringPaymentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Recurring payment not found with id " + id));

        if (payment.getUser() == null || !payment.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Recurring payment does not belong to current user");
        }

        LocalDate today = LocalDate.now();

        applyRecurringPaymentToWallet(user, payment);
        createTransactionFromRecurringPayment(user, payment, today);

        payment.setLastProcessedDate(today);
        recurringPaymentRepository.save(payment);

        return "Recurring payment processed successfully.";
    }

    @Scheduled(cron = "0 0 8 * * *")
    public void processRecurringPaymentsAutomatically() {
        List<User> users = userRepository.findAll();

        int totalCreatedTransactions = 0;

        for (User user : users) {
            totalCreatedTransactions += processRecurringPaymentsForUser(user);
        }

        System.out.println("Automatic recurring payments processed. Created transactions: " + totalCreatedTransactions);
    }
}