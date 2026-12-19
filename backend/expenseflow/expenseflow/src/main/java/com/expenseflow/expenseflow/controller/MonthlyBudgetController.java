
package com.expenseflow.expenseflow.controller;

import java.util.List;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import com.expenseflow.expenseflow.dto.MonthlyBudgetSummaryDTO;
import com.expenseflow.expenseflow.entity.MonthlyBudget;
import com.expenseflow.expenseflow.entity.User;
import com.expenseflow.expenseflow.service.MonthlyBudgetService;

@RestController
@RequestMapping("/api/monthly-budgets")
@RequiredArgsConstructor
public class MonthlyBudgetController {

    private final MonthlyBudgetService monthlyBudgetService;

    @PostMapping
    public MonthlyBudget createMonthlyBudget(
            @Valid @RequestBody MonthlyBudget budget,
            @AuthenticationPrincipal User currentUser) {

        return monthlyBudgetService.createMonthlyBudget(
            budget, currentUser
        );
    }

    @GetMapping
    public List<MonthlyBudget> getAllMonthlyBudgets(
            @AuthenticationPrincipal User currentUser) {

        return monthlyBudgetService.getAllMonthlyBudgets(currentUser);
    }

    @GetMapping("/{id}")
    public MonthlyBudget getMonthlyBudgetById(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {

        return monthlyBudgetService.getMonthlyBudgetById(
            id, currentUser
        );
    }

    @GetMapping("/{id}/summary")
    public MonthlyBudgetSummaryDTO getBudgetSummary(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {

        return monthlyBudgetService.getBudgetSummary(
            id, currentUser
        );
    }

    @PutMapping("/{id}")
    public MonthlyBudget updateMonthlyBudget(
            @PathVariable Long id,
            @Valid @RequestBody MonthlyBudget budget,
            @AuthenticationPrincipal User currentUser) {

        return monthlyBudgetService.updateMonthlyBudget(
            id, budget, currentUser
        );
    }

    @DeleteMapping("/{id}")
    public void deleteMonthlyBudget(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {

        monthlyBudgetService.deleteMonthlyBudget(id, currentUser);
    }
}
