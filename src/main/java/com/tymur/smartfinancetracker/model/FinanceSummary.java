package com.tymur.smartfinancetracker.model;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class FinanceSummary {
    private double totalIncome;
    private double totalExpense;
    private double balance;
}
