
package com.expenseflow.expenseflow.controller;

import com.expenseflow.expenseflow.dto.SavingRequestDTO;
import com.expenseflow.expenseflow.dto.SavingResponseDTO;

import com.expenseflow.expenseflow.entity.User;
import com.expenseflow.expenseflow.service.SavingService;

import jakarta.validation.Valid;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/savings")
@CrossOrigin(origins = "http://localhost:5173")
public class SavingController {

    private final SavingService savingService;

    public SavingController(SavingService savingService) {
        this.savingService = savingService;
    }

    @PostMapping
    public SavingResponseDTO addSaving(
            @Valid @RequestBody SavingRequestDTO requestDTO,
            @AuthenticationPrincipal User currentUser) {

        return savingService.addSaving(requestDTO, currentUser);
    }

    @PutMapping("/{id}")
    public SavingResponseDTO updateSaving(
            @PathVariable Long id,
            @Valid @RequestBody SavingRequestDTO requestDTO,
            @AuthenticationPrincipal User currentUser) {

        return savingService.updateSaving(id, requestDTO, currentUser);
    }

    @GetMapping
    public List<SavingResponseDTO> getAllSavings(
            @AuthenticationPrincipal User currentUser) {

        return savingService.getAllSavings(currentUser);
    }

    @GetMapping("/{id}")
    public SavingResponseDTO getSavingById(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {

        return savingService.getSavingById(id, currentUser);
    }

    @DeleteMapping("/{id}")
    public void deleteSaving(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {

        savingService.deleteSaving(id, currentUser);
    }
}
