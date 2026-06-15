package com.tymur.smartfinancetracker.service;

import com.tymur.smartfinancetracker.model.Goal;
import com.tymur.smartfinancetracker.model.User;
import com.tymur.smartfinancetracker.repository.GoalRepository;
import com.tymur.smartfinancetracker.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class GoalService {

    private static final double MAX_MONEY_AMOUNT = 100_000_000;

    private final GoalRepository goalRepository;
    private final UserRepository userRepository;

    public GoalService(GoalRepository goalRepository, UserRepository userRepository) {
        this.goalRepository = goalRepository;
        this.userRepository = userRepository;
    }

    private void validateGoal(Goal goal) {
        if (goal.getName() == null || goal.getName().trim().isEmpty()) {
            throw new RuntimeException("Goal name is required");
        }

        if (goal.getTargetAmount() <= 0) {
            throw new RuntimeException("Target amount must be greater than 0");
        }

        if (goal.getTargetAmount() > MAX_MONEY_AMOUNT) {
            throw new RuntimeException("Target amount must not be greater than 100.000.000");
        }

        if (goal.getCurrentAmount() < 0) {
            throw new RuntimeException("Current amount must not be negative");
        }

        if (goal.getCurrentAmount() > MAX_MONEY_AMOUNT) {
            throw new RuntimeException("Current amount must not be greater than 100.000.000");
        }

        if (goal.getCurrentAmount() > goal.getTargetAmount()) {
            throw new RuntimeException("Current amount must not be greater than target amount");
        }
    }

    public Goal saveGoal(Goal goal) {
        validateGoal(goal);
        return goalRepository.save(goal);
    }

    public Goal saveGoalForUser(String email, Goal goal) {
        validateGoal(goal);

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email " + email));

        goal.setUser(user);
        return goalRepository.save(goal);
    }

    public Goal saveGoalForUserId(Long userId, Goal goal) {
        validateGoal(goal);

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        goal.setUser(user);
        return goalRepository.save(goal);
    }

    public List<Goal> getAllGoals() {
        return goalRepository.findAll();
    }

    public List<Goal> getGoalsByUserEmail(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email " + email));

        return goalRepository.findByUser(user);
    }

    public Optional<Goal> getGoalById(Long id) {
        return goalRepository.findById(id);
    }

    public void deleteGoalById(Long id) {
        goalRepository.deleteById(id);
    }

    public Goal updateGoal(Long id, Goal updatedGoal) {
        return goalRepository.findById(id)
                .map(goal -> {
                    validateGoal(updatedGoal);

                    goal.setName(updatedGoal.getName());
                    goal.setTargetAmount(updatedGoal.getTargetAmount());
                    goal.setCurrentAmount(updatedGoal.getCurrentAmount());
                    goal.setIcon(updatedGoal.getIcon());
                    goal.setSource(updatedGoal.getSource());

                    return goalRepository.save(goal);
                })
                .orElseThrow(() -> new RuntimeException("Goal not found with id " + id));
    }

    public Goal addContribution(Long id, double amount) {
        if (amount <= 0) {
            throw new RuntimeException("Contribution amount must be greater than 0");
        }

        if (amount > MAX_MONEY_AMOUNT) {
            throw new RuntimeException("Contribution amount must not be greater than 100.000.000");
        }

        return goalRepository.findById(id)
                .map(goal -> {
                    double nextCurrentAmount = Math.min(
                            goal.getTargetAmount(),
                            goal.getCurrentAmount() + amount
                    );

                    goal.setCurrentAmount(nextCurrentAmount);
                    return goalRepository.save(goal);
                })
                .orElseThrow(() -> new RuntimeException("Goal not found with id " + id));
    }

    public List<Goal> getGoalsByUserId(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return goalRepository.findByUser(user);
    }
}
