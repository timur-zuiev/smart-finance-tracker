package com.tymur.smartfinancetracker.service;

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
import java.util.List;


// ==================================================
// WALLET SERVICE
// Business logic for user wallets.
//
// Responsibilities:
// 1. Create custom wallets for a user
// 2. Load active wallets by user email
// 3. Load one active wallet by id
// 4. Update wallet data
// 5. Soft-delete wallets by archiving them
// 6. Validate wallet input and normalize wallet data
// 7. Create an initial income transaction when a wallet starts with money
// ==================================================

@Service
public class WalletService {

    private static final BigDecimal MIN_WALLET_BALANCE = BigDecimal.ZERO;
    private static final BigDecimal MAX_WALLET_BALANCE = new BigDecimal("100000000");

    private static final String DEFAULT_WALLET_DESCRIPTION = "Custom wallet";
    private static final String DEFAULT_WALLET_ICON = "💼";
    private static final String DEFAULT_WALLET_COLOR = "#1f6bff";
    private static final String CUSTOM_WALLET_PREFIX = "CUSTOM_WALLET_";

    private final WalletRepository walletRepository;
    private final UserRepository userRepository;
    private final TransactionRepository transactionRepository;


    // ==================================================
    // BLOCK 1 — CONSTRUCTOR
    // Injects repositories through constructor injection.
    // ==================================================

    public WalletService(
            WalletRepository walletRepository,
            UserRepository userRepository,
            TransactionRepository transactionRepository
    ) {
        this.walletRepository = walletRepository;
        this.userRepository = userRepository;
        this.transactionRepository = transactionRepository;
    }


    // ==================================================
    // BLOCK 2 — MONEY HELPER
    // Normalizes money values to 2 decimal places.
    // ==================================================

    private BigDecimal money(BigDecimal value) {
        if (value == null) {
            return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        }

        return value.setScale(2, RoundingMode.HALF_UP);
    }


    // ==================================================
    // BLOCK 3 — CREATE CUSTOM WALLET
    // Creates a wallet for a user and optionally creates
    // an initial income transaction for the starting balance.
    // ==================================================

    public Wallet saveWalletForUser(String email, Wallet wallet) {
        User user = getUserByEmail(email);

        validateWallet(wallet);
        applyWalletDefaults(wallet);

        BigDecimal initialBalance = money(wallet.getBalance());

        wallet.setUser(user);
        wallet.setArchived(false);

        Wallet savedWallet = walletRepository.save(wallet);

        createInitialBalanceTransactionIfNeeded(
                user,
                savedWallet,
                initialBalance
        );

        return savedWallet;
    }


    // ==================================================
    // BLOCK 4 — CREATE INITIAL BALANCE TRANSACTION
    // Creates an income transaction when a new wallet starts
    // with a positive balance.
    // ==================================================

    private void createInitialBalanceTransactionIfNeeded(
            User user,
            Wallet wallet,
            BigDecimal initialBalance
    ) {
        if (user == null || wallet == null || wallet.getId() == null) {
            return;
        }

        BigDecimal safeInitialBalance = money(initialBalance);

        if (safeInitialBalance.compareTo(BigDecimal.ZERO) <= 0) {
            return;
        }

        Transaction transaction = new Transaction();

        transaction.setAmount(safeInitialBalance.doubleValue());
        transaction.setType(TransactionType.INCOME);
        transaction.setDate(LocalDate.now());
        transaction.setDescription("Initial wallet balance");
        transaction.setCategory(TransactionCategory.OTHER);
        transaction.setAccountType(CUSTOM_WALLET_PREFIX + wallet.getId());
        transaction.setUser(user);

        transactionRepository.save(transaction);
    }


    // ==================================================
    // BLOCK 5 — GET ACTIVE USER WALLETS
    // Returns all non-archived wallets for the given user email.
    // ==================================================

    public List<Wallet> getWalletsByUserEmail(String email) {
        User user = getUserByEmail(email);

        return walletRepository.findByUserAndArchivedFalse(user);
    }


    // ==================================================
    // BLOCK 6 — GET ACTIVE WALLET BY ID
    // Returns one wallet if it exists and is not archived.
    // ==================================================

    public Wallet getWalletById(Long id) {
        Wallet wallet = walletRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Wallet not found"));

        if (wallet.isArchived()) {
            throw new IllegalArgumentException("Wallet not found");
        }

        return wallet;
    }


    // ==================================================
    // BLOCK 7 — UPDATE WALLET
    // Updates editable wallet fields.
    // ==================================================

    public Wallet updateWallet(Long id, Wallet updatedWallet) {
        Wallet wallet = getWalletById(id);

        validateWallet(updatedWallet);

        wallet.setName(updatedWallet.getName().trim());
        wallet.setDescription(normalizeDescription(updatedWallet.getDescription()));
        wallet.setBalance(money(updatedWallet.getBalance()));
        wallet.setIcon(normalizeIcon(updatedWallet.getIcon()));
        wallet.setColor(normalizeColor(updatedWallet.getColor()));

        return walletRepository.save(wallet);
    }


    // ==================================================
    // BLOCK 8 — SOFT DELETE WALLET
    // Archives the wallet instead of permanently deleting it.
    // ==================================================

    public void deleteWalletById(Long id) {
        Wallet wallet = getWalletById(id);

        wallet.setArchived(true);

        walletRepository.save(wallet);
    }


    // ==================================================
    // BLOCK 9 — USER HELPER
    // Loads a user by email or throws a clear validation error.
    // ==================================================

    private User getUserByEmail(String email) {
        if (email == null || email.trim().isEmpty()) {
            throw new IllegalArgumentException("Email is required");
        }

        return userRepository.findByEmail(email.trim())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
    }


    // ==================================================
    // BLOCK 10 — WALLET VALIDATION
    // Validates the wallet object, name and balance range.
    // ==================================================

    private void validateWallet(Wallet wallet) {
        if (wallet == null) {
            throw new IllegalArgumentException("Wallet is required");
        }

        if (wallet.getName() == null || wallet.getName().trim().isEmpty()) {
            throw new IllegalArgumentException("Wallet name is required");
        }

        BigDecimal balance = money(wallet.getBalance());

        if (
                balance.compareTo(MIN_WALLET_BALANCE) < 0 ||
                        balance.compareTo(MAX_WALLET_BALANCE) > 0
        ) {
            throw new IllegalArgumentException("Wallet balance must be between 0 and 100000000");
        }

        wallet.setBalance(balance);
    }


    // ==================================================
    // BLOCK 11 — DEFAULTS / NORMALIZATION
    // Normalizes optional wallet fields before saving.
    // ==================================================

    private void applyWalletDefaults(Wallet wallet) {
        wallet.setName(wallet.getName().trim());
        wallet.setDescription(normalizeDescription(wallet.getDescription()));
        wallet.setBalance(money(wallet.getBalance()));
        wallet.setIcon(normalizeIcon(wallet.getIcon()));
        wallet.setColor(normalizeColor(wallet.getColor()));
    }

    private String normalizeDescription(String description) {
        if (description == null || description.trim().isEmpty()) {
            return DEFAULT_WALLET_DESCRIPTION;
        }

        return description.trim();
    }

    private String normalizeIcon(String icon) {
        if (icon == null || icon.trim().isEmpty()) {
            return DEFAULT_WALLET_ICON;
        }

        return icon.trim();
    }

    private String normalizeColor(String color) {
        if (color == null || color.trim().isEmpty()) {
            return DEFAULT_WALLET_COLOR;
        }

        return color.trim();
    }
}
