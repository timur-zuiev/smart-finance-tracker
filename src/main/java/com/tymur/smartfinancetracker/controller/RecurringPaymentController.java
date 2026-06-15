package com.tymur.smartfinancetracker.controller;

import com.tymur.smartfinancetracker.model.RecurringPayment;
import com.tymur.smartfinancetracker.service.RecurringPaymentService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/recurring-payments")
public class RecurringPaymentController {

    private final RecurringPaymentService recurringPaymentService;

    public RecurringPaymentController(RecurringPaymentService recurringPaymentService) {
        this.recurringPaymentService = recurringPaymentService;
    }

    // Добавить регулярный платёж
    @PostMapping
    public RecurringPayment addRecurringPayment(@RequestParam String email,
                                                @RequestBody RecurringPayment recurringPayment) {
        return recurringPaymentService.saveRecurringPaymentForUser(email, recurringPayment);
    }

    // Получить все регулярные платежи пользователя
    @GetMapping
    public List<RecurringPayment> getAllRecurringPayments(@RequestParam String email) {
        return recurringPaymentService.getRecurringPaymentsByUserEmail(email);
    }

    // Получить один регулярный платёж по ID
    @GetMapping("/{id}")
    public Optional<RecurringPayment> getRecurringPaymentById(@PathVariable Long id) {
        return recurringPaymentService.getRecurringPaymentById(id);
    }

    // Обновить регулярный платёж
    @PutMapping("/{id}")
    public RecurringPayment updateRecurringPayment(@PathVariable Long id,
                                                   @RequestBody RecurringPayment updatedRecurringPayment) {
        return recurringPaymentService.updateRecurringPayment(id, updatedRecurringPayment);
    }

    // Удалить регулярный платёж
    @DeleteMapping("/{id}")
    public String deleteRecurringPaymentById(@PathVariable Long id) {
        recurringPaymentService.deleteRecurringPaymentById(id);
        return "Recurring payment with id " + id + " was deleted.";
    }

    // Обработать все регулярные платежи пользователя
    @PostMapping("/process")
    public String processRecurringPayments(@RequestParam String email) {
        return recurringPaymentService.processRecurringPayments(email);
    }

    // Обработать один конкретный регулярный платёж
    @PostMapping("/{id}/process")
    public String processSingleRecurringPayment(@PathVariable Long id,
                                                @RequestParam String email) {
        return recurringPaymentService.processSingleRecurringPayment(id, email);
    }
}