package com.tymur.smartfinancetracker.controller;

import com.tymur.smartfinancetracker.model.FinanceSummary;
import com.tymur.smartfinancetracker.model.Goal;
import com.tymur.smartfinancetracker.model.Transaction;
import com.tymur.smartfinancetracker.service.FamilyLinkService;
import com.tymur.smartfinancetracker.service.GoalService;
import com.tymur.smartfinancetracker.service.TransactionService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/family")
@CrossOrigin
public class ParentChildViewController {

    private final FamilyLinkService familyLinkService;
    private final TransactionService transactionService;
    private final GoalService goalService;

    public ParentChildViewController(
            FamilyLinkService familyLinkService,
            TransactionService transactionService,
            GoalService goalService
    ) {
        this.familyLinkService = familyLinkService;
        this.transactionService = transactionService;
        this.goalService = goalService;
    }

    @GetMapping("/children/{childId}/transactions")
    public List<Transaction> getChildTransactions(
            @PathVariable Long childId,
            @RequestParam String parentEmail
    ) {
        if (!familyLinkService.isParentLinkedToChild(parentEmail, childId)) {
            throw new RuntimeException("Access denied");
        }

        return transactionService.getTransactionsByUserId(childId);
    }

    @GetMapping("/children/{childId}/summary")
    public FinanceSummary getChildSummary(
            @PathVariable Long childId,
            @RequestParam String parentEmail
    ) {
        if (!familyLinkService.isParentLinkedToChild(parentEmail, childId)) {
            throw new RuntimeException("Access denied");
        }

        return transactionService.getFinanceSummaryByUserId(childId);
    }

    @GetMapping("/children/{childId}/goals")
    public List<Goal> getChildGoals(
            @PathVariable Long childId,
            @RequestParam String parentEmail
    ) {
        if (!familyLinkService.isParentLinkedToChild(parentEmail, childId)) {
            throw new RuntimeException("Access denied");
        }

        return goalService.getGoalsByUserId(childId);
    }

    @PostMapping("/children/{childId}/goals")
    public Goal createChildGoal(
            @PathVariable Long childId,
            @RequestParam String parentEmail,
            @RequestBody Goal goal
    ) {
        if (!familyLinkService.isParentLinkedToChild(parentEmail, childId)) {
            throw new RuntimeException("Access denied");
        }

        return goalService.saveGoalForUserId(childId, goal);
    }
}
