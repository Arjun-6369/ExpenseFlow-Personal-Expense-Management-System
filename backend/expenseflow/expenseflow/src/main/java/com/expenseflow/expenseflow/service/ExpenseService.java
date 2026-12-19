
package com.expenseflow.expenseflow.service;

import com.expenseflow.expenseflow.dto.ExpenseRequestDTO;
import com.expenseflow.expenseflow.dto.ExpenseResponseDTO;

import com.expenseflow.expenseflow.entity.Allocation;
import com.expenseflow.expenseflow.entity.Expense;
import com.expenseflow.expenseflow.entity.User;

import com.expenseflow.expenseflow.exception.ResourceNotFoundException;

import com.expenseflow.expenseflow.repository.AllocationRepository;
import com.expenseflow.expenseflow.repository.ExpenseRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;

@Service
public class ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final AllocationRepository allocationRepository;

    public ExpenseService(
            ExpenseRepository expenseRepository,
            AllocationRepository allocationRepository) {

        this.expenseRepository = expenseRepository;
        this.allocationRepository = allocationRepository;
    }

    private void validateExpense(
            Allocation allocation,
            BigDecimal newAmount,
            Long excludedExpenseId) {

        BigDecimal existingExpenses = expenseRepository
                .findByAllocationId(allocation.getId())
                .stream()
                .filter(expense ->
                        excludedExpenseId == null ||
                        !expense.getId().equals(excludedExpenseId))
                .map(expense -> expense.getAmount())
                .reduce(
                        BigDecimal.ZERO,
                        (total, value) -> total.add(value));

        if (existingExpenses.add(newAmount)
                .compareTo(allocation.getAmount()) > 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Expense exceeds the remaining allocation amount");
        }
    }

    private ExpenseResponseDTO convertToDTO(Expense expense) {

        ExpenseResponseDTO responseDTO = new ExpenseResponseDTO();

        responseDTO.setId(expense.getId());
        responseDTO.setTitle(expense.getTitle());
        responseDTO.setAmount(expense.getAmount());
        responseDTO.setCategory(expense.getCategory());
        responseDTO.setDate(expense.getDate());
        responseDTO.setDescription(expense.getDescription());

        responseDTO.setAllocationId(
                expense.getAllocation() != null
                        ? expense.getAllocation().getId()
                        : null
        );

        return responseDTO;
    }

    @Transactional
    public ExpenseResponseDTO addExpense(
            ExpenseRequestDTO requestDTO,
            User currentUser) {

        Allocation allocation = allocationRepository
                .findByIdAndMonthlyBudget_User_Id(
                        requestDTO.getAllocationId(),
                        currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Allocation not found with id: "
                                + requestDTO.getAllocationId()));

        if (!allocation.getCategory().equalsIgnoreCase(
                requestDTO.getCategory().trim())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Expense category must match allocation category");
        }

        validateExpense(allocation, requestDTO.getAmount(), null);

        Expense expense = new Expense();

        expense.setTitle(requestDTO.getTitle());
        expense.setAmount(requestDTO.getAmount());
        expense.setCategory(requestDTO.getCategory().trim());
        expense.setDate(requestDTO.getDate());
        expense.setDescription(requestDTO.getDescription());
        expense.setAllocation(allocation);

        return convertToDTO(expenseRepository.save(expense));
    }

    @Transactional(readOnly = true)
    public List<ExpenseResponseDTO> getAllExpenses(User currentUser) {

        return expenseRepository
                .findAllByAllocation_MonthlyBudget_User_Id(
                        currentUser.getId())
                .stream()
                .map(this::convertToDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public ExpenseResponseDTO getExpenseById(
            Long id,
            User currentUser) {

        Expense expense = expenseRepository
                .findByIdAndAllocation_MonthlyBudget_User_Id(
                        id, currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Expense not found with id: " + id));

        return convertToDTO(expense);
    }

    @Transactional
    public ExpenseResponseDTO updateExpense(
            Long id,
            ExpenseRequestDTO requestDTO,
            User currentUser) {

        Expense existingExpense = expenseRepository
                .findByIdAndAllocation_MonthlyBudget_User_Id(
                        id, currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Expense not found with id: " + id));

        Allocation allocation = allocationRepository
                .findByIdAndMonthlyBudget_User_Id(
                        requestDTO.getAllocationId(),
                        currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Allocation not found with id: "
                                + requestDTO.getAllocationId()));

        if (!allocation.getCategory().equalsIgnoreCase(
                requestDTO.getCategory().trim())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Expense category must match allocation category");
        }

        validateExpense(allocation, requestDTO.getAmount(), id);

        existingExpense.setTitle(requestDTO.getTitle());
        existingExpense.setAmount(requestDTO.getAmount());
        existingExpense.setCategory(requestDTO.getCategory().trim());
        existingExpense.setDate(requestDTO.getDate());
        existingExpense.setDescription(requestDTO.getDescription());
        existingExpense.setAllocation(allocation);

        return convertToDTO(expenseRepository.save(existingExpense));
    }

    @Transactional
    public void deleteExpense(Long id, User currentUser) {

        Expense expense = expenseRepository
                .findByIdAndAllocation_MonthlyBudget_User_Id(
                        id, currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Expense not found with id: " + id));

        expenseRepository.delete(expense);
    }
}
