package com.tymur.smartfinancetracker.repository;

import com.tymur.smartfinancetracker.model.Transfer;
import com.tymur.smartfinancetracker.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TransferRepository extends JpaRepository<Transfer, Long> {

    List<Transfer> findByUser(User user);
}