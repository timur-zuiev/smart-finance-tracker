package com.tymur.smartfinancetracker.dto;

import lombok.Data;

@Data
public class FamilyInviteRequest {
    private String parentEmail;
    private String childEmail;
}