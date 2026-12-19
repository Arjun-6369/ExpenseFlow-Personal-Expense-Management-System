
package com.expenseflow.expenseflow.service;

import com.expenseflow.expenseflow.dto.AllocationRequestDTO;
import com.expenseflow.expenseflow.dto.AllocationResponseDTO;
import com.expenseflow.expenseflow.dto.AllocationSummaryDTO;

import com.expenseflow.expenseflow.entity.Allocation;
import com.expenseflow.expenseflow.entity.Expense;
import com.expenseflow.expenseflow.entity.MonthlyBudget;
import com.expenseflow.expenseflow.entity.User;

import com.expenseflow.expenseflow.exception.ResourceNotFoundException;

import com.expenseflow.expenseflow.repository.AllocationRepository;
import com.expenseflow.expenseflow.repository.ExpenseRepository;
import com.expenseflow.expenseflow.repository.IncomeRepository;
import com.expenseflow.expenseflow.repository.MonthlyBudgetRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;

@Service
public class AllocationService {

    private final AllocationRepository allocationRepository;
    private final MonthlyBudgetRepository monthlyBudgetRepository;
    private final IncomeRepository incomeRepository;
    private final ExpenseRepository expenseRepository;

    public AllocationService(
            AllocationRepository allocationRepository,
            MonthlyBudgetRepository monthlyBudgetRepository,
            IncomeRepository incomeRepository,
            ExpenseRepository expenseRepository) {

        this.allocationRepository = allocationRepository;
        this.monthlyBudgetRepository = monthlyBudgetRepository;
        this.incomeRepository = incomeRepository;
        this.expenseRepository = expenseRepository;
    }

    private void validateAllocation(
            MonthlyBudget budget,
            BigDecimal newAmount,
            Long excludedAllocationId,
            User currentUser) {

        LocalDate startDate = LocalDate.of(
                budget.getYear(), budget.getMonth(), 1);

        LocalDate endDate = startDate.withDayOfMonth(
                startDate.lengthOfMonth());

        BigDecimal monthlyIncome = incomeRepository
                .findByUser_IdAndDateBetween(
                        currentUser.getId(), startDate, endDate)
                .stream()
                .map(income -> income.getAmount())
                .reduce(
                        BigDecimal.ZERO,
                        (total, value) -> total.add(value));

        BigDecimal savingsAmount = monthlyIncome
                .multiply(budget.getSavingsPercentage())
                .divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);

        BigDecimal allocationLimit = monthlyIncome.subtract(savingsAmount);

        BigDecimal existingAllocations = allocationRepository
                .findByMonthlyBudgetId(budget.getId())
                .stream()
                .filter(allocation ->
                        excludedAllocationId == null ||
                        !allocation.getId().equals(excludedAllocationId))
                .map(allocation -> allocation.getAmount())
                .reduce(
                        BigDecimal.ZERO,
                        (total, value) -> total.add(value));

        if (existingAllocations.add(newAmount)
                .compareTo(allocationLimit) > 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Allocation exceeds the available monthly budget");
        }
    }

    private AllocationResponseDTO convertToDTO(Allocation allocation) {

        AllocationResponseDTO responseDTO = new AllocationResponseDTO();

        responseDTO.setId(allocation.getId());
        responseDTO.setCategory(allocation.getCategory());
        responseDTO.setAmount(allocation.getAmount());

        if (allocation.getMonthlyBudget() != null) {
            responseDTO.setMonthlyBudgetId(
                    allocation.getMonthlyBudget().getId());
        }

        return responseDTO;
    }

    @Transactional
    public AllocationResponseDTO addAllocation(
            AllocationRequestDTO requestDTO,
            User currentUser) {

        MonthlyBudget monthlyBudget = monthlyBudgetRepository
                .findByIdAndUser_Id(
                        requestDTO.getMonthlyBudgetId(),
                        currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Monthly budget not found with id: "
                                + requestDTO.getMonthlyBudgetId()));

        validateAllocation(
                monthlyBudget,
                requestDTO.getAmount(),
                null,
                currentUser);

        Allocation allocation = new Allocation();

        allocation.setCategory(requestDTO.getCategory().trim());
        allocation.setAmount(requestDTO.getAmount());
        allocation.setMonthlyBudget(monthlyBudget);

        Allocation savedAllocation = allocationRepository.save(allocation);

        return convertToDTO(savedAllocation);
    }

    @Transactional
    public AllocationResponseDTO updateAllocation(
            Long id,
            AllocationRequestDTO requestDTO,
            User currentUser) {

        Allocation allocation = allocationRepository
                .findByIdAndMonthlyBudget_User_Id(
                        id, currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Allocation not found with id: " + id));

        MonthlyBudget monthlyBudget = allocation.getMonthlyBudget();

        if (monthlyBudget == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Cannot update an allocation that is not linked to a monthly budget");
        }

        List<Expense> linkedExpenses =
                expenseRepository.findByAllocationId(id);

        BigDecimal totalSpent = linkedExpenses.stream()
                .map(expense -> expense.getAmount())
                .reduce(
                        BigDecimal.ZERO,
                        (total, value) -> total.add(value));

        if (requestDTO.getAmount().compareTo(totalSpent) < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Allocation cannot be lower than the amount already spent: "
                            + totalSpent);
        }

        validateAllocation(
                monthlyBudget,
                requestDTO.getAmount(),
                id,
                currentUser);

        String updatedCategory = requestDTO.getCategory().trim();

        allocation.setCategory(updatedCategory);
        allocation.setAmount(requestDTO.getAmount());

        linkedExpenses.forEach(
                expense -> expense.setCategory(updatedCategory));

        expenseRepository.saveAll(linkedExpenses);

        Allocation updatedAllocation =
                allocationRepository.save(allocation);

        return convertToDTO(updatedAllocation);
    }

    @Transactional(readOnly = true)
    public List<AllocationResponseDTO> getAllAllocations(
            User currentUser) {

        return allocationRepository
                .findAllByMonthlyBudget_User_Id(currentUser.getId())
                .stream()
                .map(this::convertToDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<AllocationResponseDTO> getAllocationsByMonthlyBudgetId(
            Long monthlyBudgetId,
            User currentUser) {

        if (!monthlyBudgetRepository.existsByIdAndUser_Id(
                monthlyBudgetId, currentUser.getId())) {

            throw new ResourceNotFoundException(
                    "Monthly budget not found with id: " + monthlyBudgetId);
        }

        return allocationRepository
                .findByMonthlyBudget_IdAndMonthlyBudget_User_Id(
                        monthlyBudgetId, currentUser.getId())
                .stream()
                .map(this::convertToDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public AllocationResponseDTO getAllocationById(
            Long id,
            User currentUser) {

        Allocation allocation = allocationRepository
                .findByIdAndMonthlyBudget_User_Id(
                        id, currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Allocation not found with id: " + id));

        return convertToDTO(allocation);
    }

    @Transactional(readOnly = true)
    public List<AllocationSummaryDTO> getAllocationSummariesByMonthlyBudgetId(
            Long monthlyBudgetId,
            User currentUser) {

        if (!monthlyBudgetRepository.existsByIdAndUser_Id(
                monthlyBudgetId, currentUser.getId())) {

            throw new ResourceNotFoundException(
                    "Monthly budget not found with id: " + monthlyBudgetId);
        }

        return allocationRepository
                .findByMonthlyBudget_IdAndMonthlyBudget_User_Id(
                        monthlyBudgetId, currentUser.getId())
                .stream()
                .map(allocation -> {

                    BigDecimal totalSpent = expenseRepository
                            .findByAllocationId(allocation.getId())
                            .stream()
                            .map(expense -> expense.getAmount())
                            .reduce(
                                    BigDecimal.ZERO,
                                    (total, value) -> total.add(value));

                    AllocationSummaryDTO summary = new AllocationSummaryDTO();

                    summary.setAllocationId(allocation.getId());
                    summary.setCategory(allocation.getCategory());
                    summary.setAllocatedAmount(allocation.getAmount());
                    summary.setTotalSpent(totalSpent);
                    summary.setRemainingAmount(
                            allocation.getAmount().subtract(totalSpent));

                    return summary;
                })
                .toList();
    }

    @Transactional
    public void deleteAllocation(Long id, User currentUser) {

        Allocation allocation = allocationRepository
                .findByIdAndMonthlyBudget_User_Id(
                        id, currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Allocation not found with id: " + id));

        boolean hasExpenses = !expenseRepository
                .findByAllocationId(id)
                .isEmpty();

        if (hasExpenses) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cannot delete an allocation that has linked expenses");
        }

        allocationRepository.delete(allocation);
    }
}
