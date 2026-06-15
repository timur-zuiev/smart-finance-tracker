package com.tymur.smartfinancetracker.controller;

import com.tymur.smartfinancetracker.model.Goal;
import com.tymur.smartfinancetracker.service.GoalService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/goals")
public class GoalController {

    private final GoalService goalService;

    public GoalController(GoalService goalService) {
        this.goalService = goalService;
    }

    @PostMapping
    public Goal addGoal(@RequestParam String email, @RequestBody Goal goal) {
        return goalService.saveGoalForUser(email, goal);
    }

    @GetMapping
    public List<Goal> getAllGoals(@RequestParam String email) {
        return goalService.getGoalsByUserEmail(email);
    }

    @GetMapping("/{id}")
    public Optional<Goal> getGoalById(@PathVariable Long id) {
        return goalService.getGoalById(id);
    }

    @PutMapping("/{id}")
    public Goal updateGoal(@PathVariable Long id, @RequestBody Goal updatedGoal) {
        return goalService.updateGoal(id, updatedGoal);
    }

    @PatchMapping("/{id}/contribution")
    public Goal addContribution(@PathVariable Long id, @RequestParam double amount) {
        return goalService.addContribution(id, amount);
    }

    @DeleteMapping("/{id}")
    public String deleteGoalById(@PathVariable Long id) {
        goalService.deleteGoalById(id);
        return "Goal with id " + id + " was deleted.";
    }
}
