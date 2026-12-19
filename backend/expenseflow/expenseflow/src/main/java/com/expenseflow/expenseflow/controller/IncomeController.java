
package com.expenseflow.expenseflow.controller;

import com.expenseflow.expenseflow.dto.IncomeRequestDTO;
import com.expenseflow.expenseflow.dto.IncomeResponseDTO;
import com.expenseflow.expenseflow.entity.User;
import com.expenseflow.expenseflow.service.IncomeService;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/incomes")
@RequiredArgsConstructor
public class IncomeController {

    private final IncomeService incomeService;

    @PostMapping
    public IncomeResponseDTO addIncome(
            @Valid @RequestBody IncomeRequestDTO incomeRequestDTO,
            @AuthenticationPrincipal User currentUser) {

        return incomeService.addIncome(incomeRequestDTO, currentUser);
    }

    @GetMapping
    public List<IncomeResponseDTO> getAllIncome(
            @AuthenticationPrincipal User currentUser) {

        return incomeService.getAllIncome(currentUser);
    }

    @GetMapping("/{id}")
    public IncomeResponseDTO getIncomeById(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {

        return incomeService.getIncomeById(id, currentUser);
    }

    @DeleteMapping("/{id}")
    public void deleteIncome(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {

        incomeService.deleteIncome(id, currentUser);
    }
}
