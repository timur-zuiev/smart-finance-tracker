package com.tymur.smartfinancetracker.service;

import com.tymur.smartfinancetracker.model.AccountType;
import com.tymur.smartfinancetracker.model.Transaction;
import com.tymur.smartfinancetracker.model.TransactionType;
import com.tymur.smartfinancetracker.model.Transfer;
import com.tymur.smartfinancetracker.model.User;
import com.tymur.smartfinancetracker.model.Wallet;
import com.tymur.smartfinancetracker.repository.TransactionRepository;
import com.tymur.smartfinancetracker.repository.TransferRepository;
import com.tymur.smartfinancetracker.repository.UserRepository;
import com.tymur.smartfinancetracker.repository.WalletRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Optional;

@Service
public class TransferService {

    private static final BigDecimal MAX_MONEY_AMOUNT = new BigDecimal("100000000");

    private final TransferRepository transferRepository;
    private final UserRepository userRepository;
    private final TransactionRepository transactionRepository;
    private final WalletRepository walletRepository;

    public TransferService(
            TransferRepository transferRepository,
            UserRepository userRepository,
            TransactionRepository transactionRepository,
            WalletRepository walletRepository
    ) {
        this.transferRepository = transferRepository;
        this.userRepository = userRepository;
        this.transactionRepository = transactionRepository;
        this.walletRepository = walletRepository;
    }

    private BigDecimal money(BigDecimal value) {
        if (value == null) {
            return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        }

        return value.setScale(2, RoundingMode.HALF_UP);
    }

    private void validateTransfer(Transfer transfer) {
        if (transfer.getFromAccount() == null || transfer.getFromAccount().isBlank()) {
            throw new RuntimeException("From account is required");
        }

        if (transfer.getToAccount() == null || transfer.getToAccount().isBlank()) {
            throw new RuntimeException("To account is required");
        }

        if (transfer.getFromAccount().equals(transfer.getToAccount())) {
            throw new RuntimeException("From account and to account must be different");
        }

        if (transfer.getAmount() == null || transfer.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException("Transfer amount must be greater than 0");
        }

        if (transfer.getAmount().compareTo(MAX_MONEY_AMOUNT) > 0) {
            throw new RuntimeException("Transfer amount must not be greater than 100.000.000");
        }

        if (transfer.getDate() == null) {
            throw new RuntimeException("Transfer date is required");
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

        return wallet;
    }

    private AccountType getStaticAccountType(String account) {
        try {
            return AccountType.valueOf(account);
        } catch (IllegalArgumentException exception) {
            throw new RuntimeException("Unknown account: " + account);
        }
    }

    private BigDecimal calculateAccountBalance(User user, String account) {
        if (isCustomWalletAccount(account)) {
            return money(getUserWallet(user, account).getBalance());
        }

        AccountType accountType = getStaticAccountType(account);

        List<Transaction> transactions = transactionRepository.findByUser(user);
        List<Transfer> transfers = transferRepository.findByUser(user);

        BigDecimal balance = BigDecimal.ZERO;

        for (Transaction transaction : transactions) {
            if (!accountType.name().equals(transaction.getAccountType())) {
                continue;
            }

            BigDecimal amount = money(BigDecimal.valueOf(transaction.getAmount()));

            if (transaction.getType() == TransactionType.INCOME) {
                balance = balance.add(amount);
            } else if (transaction.getType() == TransactionType.EXPENSE) {
                balance = balance.subtract(amount);
            }
        }

        for (Transfer transfer : transfers) {
            BigDecimal amount = money(transfer.getAmount());

            if (accountType.name().equals(transfer.getFromAccount())) {
                balance = balance.subtract(amount);
            }

            if (accountType.name().equals(transfer.getToAccount())) {
                balance = balance.add(amount);
            }
        }

        return money(balance);
    }

    public Transfer saveTransferForUser(String email, Transfer transfer) {
        validateTransfer(transfer);

        transfer.setAmount(money(transfer.getAmount()));

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email " + email));

        BigDecimal fromAccountBalance = calculateAccountBalance(user, transfer.getFromAccount());

        if (transfer.getAmount().compareTo(fromAccountBalance) > 0) {
            throw new RuntimeException(
                    "Not enough money on " + transfer.getFromAccount()
                            + ". Current balance: " + fromAccountBalance
            );
        }

        transfer.setUser(user);

        applyCustomWalletTransfer(user, transfer, 1);

        return transferRepository.save(transfer);
    }

    public List<Transfer> getTransfersByUserEmail(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email " + email));

        return transferRepository.findByUser(user);
    }

    public Optional<Transfer> getTransferById(Long id) {
        return transferRepository.findById(id);
    }

    public void deleteTransferById(Long id) {
        Transfer transfer = transferRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Transfer not found"));

        applyCustomWalletTransfer(transfer.getUser(), transfer, -1);

        transferRepository.deleteById(id);
    }

    private void applyCustomWalletTransfer(User user, Transfer transfer, int direction) {
        BigDecimal amount = money(transfer.getAmount());
        BigDecimal directionValue = BigDecimal.valueOf(direction);

        transfer.setAmount(amount);

        if (isCustomWalletAccount(transfer.getFromAccount())) {
            Wallet fromWallet = getUserWallet(user, transfer.getFromAccount());

            BigDecimal currentBalance = money(fromWallet.getBalance());
            BigDecimal newBalance = currentBalance.subtract(amount.multiply(directionValue));

            fromWallet.setBalance(money(newBalance));

            walletRepository.save(fromWallet);
        }

        if (isCustomWalletAccount(transfer.getToAccount())) {
            Wallet toWallet = getUserWallet(user, transfer.getToAccount());

            BigDecimal currentBalance = money(toWallet.getBalance());
            BigDecimal newBalance = currentBalance.add(amount.multiply(directionValue));

            toWallet.setBalance(money(newBalance));

            walletRepository.save(toWallet);
        }
    }
}