
package com.expenseflow.expenseflow.service;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.expenseflow.expenseflow.dto.BudgetSettlementRequestDTO;
import com.expenseflow.expenseflow.dto.BudgetSettlementResponseDTO;

import com.expenseflow.expenseflow.entity.Allocation;
import com.expenseflow.expenseflow.entity.BudgetSettlement;
import com.expenseflow.expenseflow.entity.Saving;
import com.expenseflow.expenseflow.entity.User;

import com.expenseflow.expenseflow.repository.AllocationRepository;
import com.expenseflow.expenseflow.repository.BudgetSettlementRepository;
import com.expenseflow.expenseflow.repository.ExpenseRepository;
import com.expenseflow.expenseflow.repository.SavingRepository;

@Service
public class BudgetSettlementService {

    private final BudgetSettlementRepository settlementRepository;
    private final AllocationRepository allocationRepository;
    private final ExpenseRepository expenseRepository;
    private final SavingRepository savingRepository;

    public BudgetSettlementService(
            BudgetSettlementRepository settlementRepository,
            AllocationRepository allocationRepository,
            ExpenseRepository expenseRepository,
            SavingRepository savingRepository) {

        this.settlementRepository = settlementRepository;
        this.allocationRepository = allocationRepository;
        this.expenseRepository = expenseRepository;
        this.savingRepository = savingRepository;
    }

    @Transactional
    public BudgetSettlementResponseDTO createSettlement(
            BudgetSettlementRequestDTO requestDTO,
            User currentUser) {

        Allocation sourceAllocation = allocationRepository
                .findByIdAndMonthlyBudget_User_Id(
                        requestDTO.getSourceAllocationId(),
                        currentUser.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Source allocation not found"));

        BigDecimal totalSpent = expenseRepository
                .findByAllocationId(sourceAllocation.getId())
                .stream()
                .map(expense -> expense.getAmount())
                .reduce(
                        BigDecimal.ZERO,
                        (total, value) -> total.add(value));

        BigDecimal availableAmount = sourceAllocation.getAmount()
                .subtract(totalSpent);

        if (requestDTO.getAmount().compareTo(availableAmount) > 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Settlement amount exceeds the available unspent amount");
        }

        String action = requestDTO.getAction()
                .trim()
                .toUpperCase();

        Allocation destinationAllocation = null;

        switch (action) {

            case "SAVINGS":

                if (requestDTO.getDestinationAllocationId() != null) {
                    throw new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "Destination allocation is not required for savings");
                }

                Saving saving = new Saving();

                saving.setAmount(requestDTO.getAmount());
                saving.setDate(requestDTO.getSettlementDate());
                saving.setDescription(
                        "Month-end settlement from "
                                + sourceAllocation.getCategory());

                // Savings created through settlement belong to current user.
                saving.setUser(currentUser);

                savingRepository.save(saving);

                sourceAllocation.setAmount(
                        sourceAllocation.getAmount()
                                .subtract(requestDTO.getAmount()));

                break;

            case "REALLOCATE":

                if (requestDTO.getDestinationAllocationId() == null) {
                    throw new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "Destination allocation is required for reallocation");
                }

                destinationAllocation = allocationRepository
                        .findByIdAndMonthlyBudget_User_Id(
                                requestDTO.getDestinationAllocationId(),
                                currentUser.getId())
                        .orElseThrow(() -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Destination allocation not found"));

                if (sourceAllocation.getId()
                        .equals(destinationAllocation.getId())) {

                    throw new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "Source and destination allocations cannot be the same");
                }

                if (sourceAllocation.getMonthlyBudget() == null
                        || destinationAllocation.getMonthlyBudget() == null
                        || !sourceAllocation.getMonthlyBudget().getId()
                                .equals(destinationAllocation.getMonthlyBudget().getId())) {

                    throw new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "Both allocations must belong to the same monthly budget");
                }

                sourceAllocation.setAmount(
                        sourceAllocation.getAmount()
                                .subtract(requestDTO.getAmount()));

                destinationAllocation.setAmount(
                        destinationAllocation.getAmount()
                                .add(requestDTO.getAmount()));

                break;

            case "LEAVE_UNALLOCATED":

                if (requestDTO.getDestinationAllocationId() != null) {
                    throw new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "Destination allocation is not required");
                }

                sourceAllocation.setAmount(
                        sourceAllocation.getAmount()
                                .subtract(requestDTO.getAmount()));

                break;

            default:

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Invalid settlement action");
        }

        allocationRepository.save(sourceAllocation);

        if (destinationAllocation != null) {
            allocationRepository.save(destinationAllocation);
        }

        BudgetSettlement settlement = new BudgetSettlement();

        settlement.setSourceAllocation(sourceAllocation);
        settlement.setDestinationAllocation(destinationAllocation);
        settlement.setAmount(requestDTO.getAmount());
        settlement.setAction(action);
        settlement.setSettlementDate(requestDTO.getSettlementDate());
        settlement.setDescription(requestDTO.getDescription());

        BudgetSettlement savedSettlement =
                settlementRepository.save(settlement);

        return convertToDTO(savedSettlement);
    }

    @Transactional(readOnly = true)
    public List<BudgetSettlementResponseDTO> getAllSettlements(
            User currentUser) {

        return settlementRepository
                .findAllBySourceAllocation_MonthlyBudget_User_Id(
                        currentUser.getId())
                .stream()
                .map(this::convertToDTO)
                .toList();
    }

    private BudgetSettlementResponseDTO convertToDTO(
            BudgetSettlement settlement) {

        BudgetSettlementResponseDTO dto =
                new BudgetSettlementResponseDTO();

        dto.setId(settlement.getId());

        dto.setSourceAllocationId(
                settlement.getSourceAllocation().getId());

        dto.setSourceCategory(
                settlement.getSourceAllocation().getCategory());

        if (settlement.getDestinationAllocation() != null) {

            dto.setDestinationAllocationId(
                    settlement.getDestinationAllocation().getId());

            dto.setDestinationCategory(
                    settlement.getDestinationAllocation().getCategory());
        }

        dto.setAmount(settlement.getAmount());
        dto.setAction(settlement.getAction());
        dto.setSettlementDate(settlement.getSettlementDate());
        dto.setDescription(settlement.getDescription());

        return dto;
    }
}
