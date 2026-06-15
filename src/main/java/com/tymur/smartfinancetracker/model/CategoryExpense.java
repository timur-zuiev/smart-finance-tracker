package com.tymur.smartfinancetracker.model;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class CategoryExpense {

    private TransactionCategory category;
    private double totalExpense;
}