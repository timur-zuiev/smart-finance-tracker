package com.tymur.smartfinancetracker.repository;

import com.tymur.smartfinancetracker.model.User;
import com.tymur.smartfinancetracker.model.Wallet;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface WalletRepository extends JpaRepository<Wallet, Long> {

    List<Wallet> findByUser(User user);

    List<Wallet> findByUserAndArchivedFalse(User user);
}