package com.tymur.smartfinancetracker.controller;

import com.tymur.smartfinancetracker.model.Wallet;
import com.tymur.smartfinancetracker.service.WalletService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/wallets")
public class WalletController {

    private final WalletService walletService;

    public WalletController(WalletService walletService) {
        this.walletService = walletService;
    }

    // ==================================================
    // CREATE CUSTOM WALLET
    // ==================================================
    @PostMapping
    public ResponseEntity<?> createWallet(
            @RequestParam String email,
            @RequestBody Wallet wallet
    ) {
        try {
            Wallet savedWallet = walletService.saveWalletForUser(email, wallet);
            return ResponseEntity.ok(savedWallet);
        } catch (IllegalArgumentException exception) {
            return ResponseEntity.badRequest().body(exception.getMessage());
        }
    }

    // ==================================================
    // GET USER WALLETS
    // ==================================================
    @GetMapping
    public ResponseEntity<?> getWallets(@RequestParam String email) {
        try {
            List<Wallet> wallets = walletService.getWalletsByUserEmail(email);
            return ResponseEntity.ok(wallets);
        } catch (IllegalArgumentException exception) {
            return ResponseEntity.badRequest().body(exception.getMessage());
        }
    }

    // ==================================================
    // GET ONE WALLET BY ID
    // ==================================================
    @GetMapping("/{id}")
    public ResponseEntity<?> getWallet(@PathVariable Long id) {
        try {
            Wallet wallet = walletService.getWalletById(id);
            return ResponseEntity.ok(wallet);
        } catch (IllegalArgumentException exception) {
            return ResponseEntity.notFound().build();
        }
    }

    // ==================================================
    // UPDATE WALLET
    // ==================================================
    @PutMapping("/{id}")
    public ResponseEntity<?> updateWallet(
            @PathVariable Long id,
            @RequestBody Wallet wallet
    ) {
        try {
            Wallet updatedWallet = walletService.updateWallet(id, wallet);
            return ResponseEntity.ok(updatedWallet);
        } catch (IllegalArgumentException exception) {
            return ResponseEntity.badRequest().body(exception.getMessage());
        }
    }

    // ==================================================
    // DELETE WALLET
    // ==================================================
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteWallet(@PathVariable Long id) {
        try {
            walletService.deleteWalletById(id);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException exception) {
            return ResponseEntity.notFound().build();
        }
    }


}