package com.tymur.smartfinancetracker.service;

import com.tymur.smartfinancetracker.model.FinanceSummary;
import com.tymur.smartfinancetracker.model.SmartWarning;
import com.tymur.smartfinancetracker.model.BudgetLimit;
import com.tymur.smartfinancetracker.model.Transaction;
import com.tymur.smartfinancetracker.model.TransactionCategory;
import com.tymur.smartfinancetracker.model.TransactionType;
import com.tymur.smartfinancetracker.model.User;
import com.tymur.smartfinancetracker.repository.BudgetLimitRepository;
import com.tymur.smartfinancetracker.repository.TransactionRepository;
import com.tymur.smartfinancetracker.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class BudgetLimitService {

    private static final double MAX_MONEY_AMOUNT = 100_000_000;

    private final BudgetLimitRepository budgetLimitRepository;
    private final UserRepository userRepository;
    private final TransactionRepository transactionRepository;
    private final TransactionService transactionService;

    public BudgetLimitService(BudgetLimitRepository budgetLimitRepository,
                              UserRepository userRepository,
                              TransactionRepository transactionRepository,
                              TransactionService transactionService) {
        this.budgetLimitRepository = budgetLimitRepository;
        this.userRepository = userRepository;
        this.transactionRepository = transactionRepository;
        this.transactionService = transactionService;
    }

    private void validateBudgetLimit(BudgetLimit budgetLimit) {
        if (budgetLimit.getCategory() == null) {
            throw new RuntimeException("Budget category is required");
        }

        if (budgetLimit.getLimitAmount() <= 0) {
            throw new RuntimeException("Budget limit amount must be greater than 0");
        }

        if (budgetLimit.getLimitAmount() > MAX_MONEY_AMOUNT) {
            throw new RuntimeException("Budget limit amount must not be greater than 100.000.000");
        }

        if (budgetLimit.getMonth() < 1 || budgetLimit.getMonth() > 12) {
            throw new RuntimeException("Month must be between 1 and 12");
        }

        if (budgetLimit.getYear() < 2000) {
            throw new RuntimeException("Year is invalid");
        }
    }

    public BudgetLimit saveBudgetLimitForUser(String email, BudgetLimit budgetLimit) {
        validateBudgetLimit(budgetLimit);

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email " + email));

        return budgetLimitRepository
                .findByUserAndCategoryAndMonthAndYear(
                        user,
                        budgetLimit.getCategory(),
                        budgetLimit.getMonth(),
                        budgetLimit.getYear()
                )
                .map(existingBudgetLimit -> {
                    existingBudgetLimit.setLimitAmount(budgetLimit.getLimitAmount());
                    return budgetLimitRepository.save(existingBudgetLimit);
                })
                .orElseGet(() -> {
                    budgetLimit.setUser(user);
                    return budgetLimitRepository.save(budgetLimit);
                });
    }

    public List<BudgetLimit> getBudgetLimitsByUserEmail(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email " + email));

        return budgetLimitRepository.findByUser(user);
    }

    public List<BudgetLimit> getCurrentMonthBudgetLimits(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email " + email));

        LocalDate today = LocalDate.now();

        return budgetLimitRepository.findByUserAndMonthAndYear(
                user,
                today.getMonthValue(),
                today.getYear()
        );
    }

    public void deleteBudgetLimitById(Long id) {
        budgetLimitRepository.deleteById(id);
    }

    public BudgetLimit updateBudgetLimit(Long id, BudgetLimit updatedBudgetLimit) {
        validateBudgetLimit(updatedBudgetLimit);

        return budgetLimitRepository.findById(id)
                .map(budgetLimit -> {
                    User user = budgetLimit.getUser();

                    budgetLimitRepository
                            .findByUserAndCategoryAndMonthAndYear(
                                    user,
                                    updatedBudgetLimit.getCategory(),
                                    updatedBudgetLimit.getMonth(),
                                    updatedBudgetLimit.getYear()
                            )
                            .ifPresent(existingBudgetLimit -> {
                                if (!existingBudgetLimit.getId().equals(id)) {
                                    throw new RuntimeException(
                                            "Budget limit already exists for this category, month and year"
                                    );
                                }
                            });

                    budgetLimit.setCategory(updatedBudgetLimit.getCategory());
                    budgetLimit.setLimitAmount(updatedBudgetLimit.getLimitAmount());
                    budgetLimit.setMonth(updatedBudgetLimit.getMonth());
                    budgetLimit.setYear(updatedBudgetLimit.getYear());

                    return budgetLimitRepository.save(budgetLimit);
                })
                .orElseThrow(() -> new RuntimeException("Budget limit not found with id " + id));
    }

    public double calculateSpentForBudget(String email, TransactionCategory category, int month, int year) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email " + email));

        List<Transaction> transactions = transactionRepository.findByUser(user);

        return transactions.stream()
                .filter(transaction -> transaction.getType() == TransactionType.EXPENSE)
                .filter(transaction -> transaction.getCategory() == category)
                .filter(transaction -> transaction.getDate() != null)
                .filter(transaction -> transaction.getDate().getMonthValue() == month)
                .filter(transaction -> transaction.getDate().getYear() == year)
                .mapToDouble(Transaction::getAmount)
                .sum();
    }

    private double calculateSpentForPreviousMonth(String email, TransactionCategory category) {
        LocalDate today = LocalDate.now();
        LocalDate previousMonthDate = today.minusMonths(1);

        return calculateSpentForBudget(
                email,
                category,
                previousMonthDate.getMonthValue(),
                previousMonthDate.getYear()
        );
    }

    private boolean isMoneyLeftTooLow(FinanceSummary monthlySummary) {
        double income = monthlySummary.getTotalIncome();
        double balance = monthlySummary.getBalance();

        if (income <= 0) {
            return false;
        }

        return balance > 0 && balance <= income * 0.2;
    }

    public List<SmartWarning> getSmartWarnings(String email) {
        List<SmartWarning> warnings = new java.util.ArrayList<>();

        List<BudgetLimit> currentMonthLimits = getCurrentMonthBudgetLimits(email);

        for (BudgetLimit budgetLimit : currentMonthLimits) {
            double spent = calculateSpentForBudget(
                    email,
                    budgetLimit.getCategory(),
                    budgetLimit.getMonth(),
                    budgetLimit.getYear()
            );

            double limit = budgetLimit.getLimitAmount();

            double previousMonthSpent = calculateSpentForPreviousMonth(email, budgetLimit.getCategory());

            if (previousMonthSpent > 0 && spent > previousMonthSpent * 1.3) {
                warnings.add(new SmartWarning(
                        "INFO",
                        "Your spending for " + budgetLimit.getCategory()
                                + " increased by more than 30% compared to last month. Previous month: "
                                + previousMonthSpent + " / Current month: " + spent
                ));
            }

            if (spent > limit) {
                warnings.add(new SmartWarning(
                        "DANGER",
                        "You exceeded your " + budgetLimit.getCategory() + " budget. Spent: "
                                + spent + " / Limit: " + limit
                ));
            } else if (spent >= limit * 0.8) {
                warnings.add(new SmartWarning(
                        "WARNING",
                        "You are close to your " + budgetLimit.getCategory() + " budget limit. Spent: "
                                + spent + " / Limit: " + limit
                ));
            }
        }

        FinanceSummary monthlySummary = transactionService.getMonthlySummary(email);

        if (monthlySummary.getBalance() < 0) {
            warnings.add(new SmartWarning(
                    "DANGER",
                    "You spent more than your monthly income. Monthly balance: "
                            + monthlySummary.getBalance()
            ));
        }

        if (isMoneyLeftTooLow(monthlySummary)) {
            warnings.add(new SmartWarning(
                    "WARNING",
                    "You have little money left this month. Remaining balance: "
                            + monthlySummary.getBalance()
            ));
        }

        if (warnings.isEmpty()) {
            warnings.add(new SmartWarning(
                    "INFO",
                    "No financial warnings right now."
            ));
        }

        return warnings;
    }
}