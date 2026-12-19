
package com.expenseflow.expenseflow.controller;

import com.expenseflow.expenseflow.dto.ExpenseRequestDTO;
import com.expenseflow.expenseflow.dto.ExpenseResponseDTO;

import com.expenseflow.expenseflow.entity.User;
import com.expenseflow.expenseflow.service.ExpenseService;

import jakarta.validation.Valid;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/expenses")
@CrossOrigin(origins = "http://localhost:5173")
public class ExpenseController {

    private final ExpenseService expenseService;

    public ExpenseController(ExpenseService expenseService) {
        this.expenseService = expenseService;
    }

    @PostMapping
    public ExpenseResponseDTO addExpense(
            @Valid @RequestBody ExpenseRequestDTO requestDTO,
            @AuthenticationPrincipal User currentUser) {

        return expenseService.addExpense(requestDTO, currentUser);
    }

    @PutMapping("/{id}")
    public ExpenseResponseDTO updateExpense(
            @PathVariable Long id,
            @Valid @RequestBody ExpenseRequestDTO requestDTO,
            @AuthenticationPrincipal User currentUser) {

        return expenseService.updateExpense(id, requestDTO, currentUser);
    }

    @GetMapping
    public List<ExpenseResponseDTO> getAllExpenses(
            @AuthenticationPrincipal User currentUser) {

        return expenseService.getAllExpenses(currentUser);
    }

    @GetMapping("/{id}")
    public ExpenseResponseDTO getExpenseById(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {

        return expenseService.getExpenseById(id, currentUser);
    }

    @DeleteMapping("/{id}")
    public void deleteExpense(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {

        expenseService.deleteExpense(id, currentUser);
    }
}
