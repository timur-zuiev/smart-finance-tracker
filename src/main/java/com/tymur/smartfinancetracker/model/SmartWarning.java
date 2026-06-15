package com.tymur.smartfinancetracker.model;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class SmartWarning {

    private String type;
    private String message;
}
