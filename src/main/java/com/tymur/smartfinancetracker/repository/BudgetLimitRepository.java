package com.tymur.smartfinancetracker.repository;

import com.tymur.smartfinancetracker.model.BudgetLimit;
import com.tymur.smartfinancetracker.model.TransactionCategory;
import com.tymur.smartfinancetracker.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BudgetLimitRepository extends JpaRepository<BudgetLimit, Long> {

    List<BudgetLimit> findByUser(User user);

    List<BudgetLimit> findByUserAndMonthAndYear(User user, int month, int year);

    Optional<BudgetLimit> findByUserAndCategoryAndMonthAndYear(
            User user,
            TransactionCategory category,
            int month,
            int year
    );
}