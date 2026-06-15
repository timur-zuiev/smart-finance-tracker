package com.tymur.smartfinancetracker.controller;

import com.tymur.smartfinancetracker.model.BudgetLimit;
import com.tymur.smartfinancetracker.model.TransactionCategory;
import com.tymur.smartfinancetracker.service.BudgetLimitService;
import org.springframework.web.bind.annotation.*;
import com.tymur.smartfinancetracker.model.SmartWarning;

import java.util.List;

@RestController
@RequestMapping("/budget-limits")
public class BudgetLimitController {

    private final BudgetLimitService budgetLimitService;

    public BudgetLimitController(BudgetLimitService budgetLimitService) {
        this.budgetLimitService = budgetLimitService;
    }

    @PostMapping
    public BudgetLimit addBudgetLimit(@RequestParam String email, @RequestBody BudgetLimit budgetLimit) {
        return budgetLimitService.saveBudgetLimitForUser(email, budgetLimit);
    }

    @GetMapping
    public List<BudgetLimit> getBudgetLimits(@RequestParam String email) {
        return budgetLimitService.getBudgetLimitsByUserEmail(email);
    }

    @GetMapping("/current-month")
    public List<BudgetLimit> getCurrentMonthBudgetLimits(@RequestParam String email) {
        return budgetLimitService.getCurrentMonthBudgetLimits(email);
    }

    @PutMapping("/{id}")
    public BudgetLimit updateBudgetLimit(@PathVariable Long id, @RequestBody BudgetLimit updatedBudgetLimit) {
        return budgetLimitService.updateBudgetLimit(id, updatedBudgetLimit);
    }

    @DeleteMapping("/{id}")
    public String deleteBudgetLimit(@PathVariable Long id) {
        budgetLimitService.deleteBudgetLimitById(id);
        return "Budget limit with id " + id + " was deleted.";
    }

    @GetMapping("/spent")
    public double getSpentForBudget(
            @RequestParam String email,
            @RequestParam TransactionCategory category,
            @RequestParam int month,
            @RequestParam int year
    ) {
        return budgetLimitService.calculateSpentForBudget(email, category, month, year);
    }

    @GetMapping("/warnings")
    public List<SmartWarning> getSmartWarnings(@RequestParam String email) {
        return budgetLimitService.getSmartWarnings(email);
    }
}