package com.tymur.smartfinancetracker.model;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.time.LocalDate;

@Data
@AllArgsConstructor
public class DailyBalance {

    private LocalDate date;
    private double balance;
}
