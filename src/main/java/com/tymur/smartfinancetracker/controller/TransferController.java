package com.tymur.smartfinancetracker.controller;

import com.tymur.smartfinancetracker.model.Transfer;
import com.tymur.smartfinancetracker.service.TransferService;
import org.springframework.web.bind.annotation.*;

import org.springframework.http.ResponseEntity;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/transfers")
public class TransferController {

    private final TransferService transferService;

    public TransferController(TransferService transferService) {
        this.transferService = transferService;
    }

    @PostMapping
    public ResponseEntity<?> addTransfer(@RequestParam String email, @RequestBody Transfer transfer) {
        try {
            Transfer savedTransfer = transferService.saveTransferForUser(email, transfer);
            return ResponseEntity.ok(savedTransfer);
        } catch (RuntimeException exception) {
            return ResponseEntity.badRequest().body(exception.getMessage());
        }
    }

    @GetMapping
    public List<Transfer> getTransfers(@RequestParam String email) {
        return transferService.getTransfersByUserEmail(email);
    }

    @GetMapping("/{id}")
    public Optional<Transfer> getTransferById(@PathVariable Long id) {
        return transferService.getTransferById(id);
    }

    @DeleteMapping("/{id}")
    public String deleteTransfer(@PathVariable Long id) {
        transferService.deleteTransferById(id);
        return "Transfer with id " + id + " was deleted.";
    }
}