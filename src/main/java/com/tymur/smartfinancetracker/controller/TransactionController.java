package com.tymur.smartfinancetracker.controller;

import com.tymur.smartfinancetracker.model.CategoryExpense;
import com.tymur.smartfinancetracker.model.DailyBalance;
import com.tymur.smartfinancetracker.model.FinanceSummary;
import com.tymur.smartfinancetracker.model.MonthlyIncomeExpense;
import com.tymur.smartfinancetracker.model.Transaction;
import com.tymur.smartfinancetracker.service.PdfReportService;
import com.tymur.smartfinancetracker.service.TransactionService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/transactions")
public class TransactionController {

    private final TransactionService transactionService;
    private final PdfReportService pdfReportService;

    public TransactionController(TransactionService transactionService,
                                 PdfReportService pdfReportService) {
        this.transactionService = transactionService;
        this.pdfReportService = pdfReportService;
    }

    @PostMapping
    public Transaction addTransaction(@RequestParam String email, @RequestBody Transaction transaction) {
        return transactionService.saveTransactionForUser(email, transaction);
    }

    @GetMapping
    public List<Transaction> getAllTransactions(@RequestParam String email) {
        return transactionService.getTransactionsByUserEmail(email);
    }

    @GetMapping("/{id}")
    public Optional<Transaction> getTransactionById(@PathVariable Long id) {
        return transactionService.getTransactionById(id);
    }

    @DeleteMapping("/{id}")
    public String deleteTransactionById(@PathVariable Long id) {
        transactionService.deleteTransactionById(id);
        return "Transaction with id " + id + " was deleted.";
    }

    @PutMapping("/{id}")
    public Transaction updateTransaction(@PathVariable Long id, @RequestBody Transaction updatedTransaction) {
        return transactionService.updateTransaction(id, updatedTransaction);
    }

    @GetMapping("/summary")
    public FinanceSummary getFinanceSummary(@RequestParam String email) {
        return transactionService.getFinanceSummaryByUserEmail(email);
    }

    @GetMapping("/analytics/categories")
    public List<CategoryExpense> getExpensesByCategory(@RequestParam String email) {
        return transactionService.getExpensesByCategory(email);
    }

    @GetMapping("/analytics/top-expenses")
    public List<Transaction> getTopExpenses(@RequestParam String email) {
        return transactionService.getTopExpenses(email);
    }

    @GetMapping("/analytics/monthly-summary")
    public FinanceSummary getMonthlySummary(@RequestParam String email) {
        return transactionService.getMonthlySummary(email);
    }

    @GetMapping("/analytics/monthly-income-expense")
    public List<MonthlyIncomeExpense> getMonthlyIncomeExpense(@RequestParam String email) {
        return transactionService.getMonthlyIncomeExpense(email);
    }

    @GetMapping("/analytics/daily-balance")
    public List<DailyBalance> getDailyBalanceLast30Days(@RequestParam String email) {
        return transactionService.getDailyBalanceLast30Days(email);
    }

    @GetMapping("/export/csv")
    public ResponseEntity<String> exportTransactionsToCsv(@RequestParam String email) {
        String csv = transactionService.exportTransactionsToCsv(email);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=transactions.csv")
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(csv);
    }

    @GetMapping("/export/pdf")
    public ResponseEntity<byte[]> exportTransactionsToPdf(
            @RequestParam String email,
            @RequestParam(defaultValue = "ru") String lang,
            @RequestParam(required = false) String dateFrom,
            @RequestParam(required = false) String dateTo
    ) {
        byte[] pdfBytes = pdfReportService.generateFinanceReport(email, lang, dateFrom, dateTo);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=finance-report.pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdfBytes);
    }
}