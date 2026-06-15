package com.tymur.smartfinancetracker.repository;

import com.tymur.smartfinancetracker.model.RecurringPayment;
import com.tymur.smartfinancetracker.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RecurringPaymentRepository extends JpaRepository<RecurringPayment, Long> {
    List<RecurringPayment> findByUser(User user);
}