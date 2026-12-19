
package com.expenseflow.expenseflow.controller;

import java.util.List;

import jakarta.validation.Valid;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import com.expenseflow.expenseflow.dto.BudgetSettlementRequestDTO;
import com.expenseflow.expenseflow.dto.BudgetSettlementResponseDTO;

import com.expenseflow.expenseflow.entity.User;
import com.expenseflow.expenseflow.service.BudgetSettlementService;

@RestController
@RequestMapping("/api/budget-settlements")
@CrossOrigin(origins = "http://localhost:5173")
public class BudgetSettlementController {

    private final BudgetSettlementService settlementService;

    public BudgetSettlementController(
            BudgetSettlementService settlementService) {

        this.settlementService = settlementService;
    }

    @PostMapping
    public BudgetSettlementResponseDTO createSettlement(
            @Valid @RequestBody BudgetSettlementRequestDTO requestDTO,
            @AuthenticationPrincipal User currentUser) {

        return settlementService.createSettlement(
                requestDTO, currentUser);
    }

    @GetMapping
    public List<BudgetSettlementResponseDTO> getAllSettlements(
            @AuthenticationPrincipal User currentUser) {

        return settlementService.getAllSettlements(currentUser);
    }
}
