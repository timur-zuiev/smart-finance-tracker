package com.tymur.smartfinancetracker;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class SmartfinancetrackerApplication {

    public static void main(String[] args) {
        SpringApplication.run(SmartfinancetrackerApplication.class, args);
    }

}