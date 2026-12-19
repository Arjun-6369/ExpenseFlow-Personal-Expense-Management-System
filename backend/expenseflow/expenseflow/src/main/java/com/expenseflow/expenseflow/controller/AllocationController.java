
package com.expenseflow.expenseflow.controller;

import com.expenseflow.expenseflow.dto.AllocationRequestDTO;
import com.expenseflow.expenseflow.dto.AllocationResponseDTO;
import com.expenseflow.expenseflow.dto.AllocationSummaryDTO;

import com.expenseflow.expenseflow.entity.User;
import com.expenseflow.expenseflow.service.AllocationService;

import jakarta.validation.Valid;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/allocations")
@CrossOrigin(origins = "http://localhost:5173")
public class AllocationController {

    private final AllocationService allocationService;

    public AllocationController(AllocationService allocationService) {
        this.allocationService = allocationService;
    }

    @PostMapping
    public AllocationResponseDTO addAllocation(
            @Valid @RequestBody AllocationRequestDTO allocationRequestDTO,
            @AuthenticationPrincipal User currentUser) {

        return allocationService.addAllocation(
                allocationRequestDTO, currentUser);
    }

    @PutMapping("/{id}")
    public AllocationResponseDTO updateAllocation(
            @PathVariable Long id,
            @Valid @RequestBody AllocationRequestDTO allocationRequestDTO,
            @AuthenticationPrincipal User currentUser) {

        return allocationService.updateAllocation(
                id, allocationRequestDTO, currentUser);
    }

    @GetMapping
    public List<AllocationResponseDTO> getAllAllocations(
            @AuthenticationPrincipal User currentUser) {

        return allocationService.getAllAllocations(currentUser);
    }

    @GetMapping("/monthly-budget/{monthlyBudgetId}")
    public List<AllocationResponseDTO> getAllocationsByMonthlyBudgetId(
            @PathVariable Long monthlyBudgetId,
            @AuthenticationPrincipal User currentUser) {

        return allocationService.getAllocationsByMonthlyBudgetId(
                monthlyBudgetId, currentUser);
    }

    @GetMapping("/monthly-budget/{monthlyBudgetId}/summary")
    public List<AllocationSummaryDTO> getAllocationSummaries(
            @PathVariable Long monthlyBudgetId,
            @AuthenticationPrincipal User currentUser) {

        return allocationService.getAllocationSummariesByMonthlyBudgetId(
                monthlyBudgetId, currentUser);
    }

    @GetMapping("/{id}")
    public AllocationResponseDTO getAllocationById(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {

        return allocationService.getAllocationById(id, currentUser);
    }

    @DeleteMapping("/{id}")
    public void deleteAllocation(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {

        allocationService.deleteAllocation(id, currentUser);
    }
}
