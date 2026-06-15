package com.tymur.smartfinancetracker.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
public class Goal {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private double targetAmount;
    private double currentAmount;

    private String icon = "🎯";

    private String source = "PERSONAL";

    @ManyToOne
    @JoinColumn(name = "user_id")
    @JsonIgnore
    private User user;
}