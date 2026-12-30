
package com.expenseflow.expenseflow.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.expenseflow.expenseflow.dto.MonthlyBudgetSummaryDTO;
import com.expenseflow.expenseflow.entity.MonthlyBudget;
import com.expenseflow.expenseflow.entity.User;
import com.expenseflow.expenseflow.exception.ResourceNotFoundException;
import com.expenseflow.expenseflow.repository.AllocationRepository;
import com.expenseflow.expenseflow.repository.IncomeRepository;
import com.expenseflow.expenseflow.repository.MonthlyBudgetRepository;

@Service
public class MonthlyBudgetService {

    private final MonthlyBudgetRepository monthlyBudgetRepository;
    private final IncomeRepository incomeRepository;
    private final AllocationRepository allocationRepository;

    public MonthlyBudgetService(
            MonthlyBudgetRepository monthlyBudgetRepository,
            IncomeRepository incomeRepository,
            AllocationRepository allocationRepository) {

        this.monthlyBudgetRepository = monthlyBudgetRepository;
        this.incomeRepository = incomeRepository;
        this.allocationRepository = allocationRepository;
    }

    private void applyPlanTemplate(MonthlyBudget budget) {

        if (budget.getPlanType() == null) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Budget plan type is required"
            );
        }

        String plan = budget.getPlanType().trim().toLowerCase();

        switch (plan) {
            case "balanced":
            case "a balanced":
                budget.setNeedsPercentage(new BigDecimal("60"));
                budget.setWantsPercentage(new BigDecimal("20"));
                budget.setSavingsPercentage(new BigDecimal("20"));
                break;

            case "savings-focused":
            case "b savings-focused":
                budget.setNeedsPercentage(new BigDecimal("50"));
                budget.setWantsPercentage(new BigDecimal("20"));
                budget.setSavingsPercentage(new BigDecimal("30"));
                break;

            case "essential-focused":
            case "c essential-focused":
                budget.setNeedsPercentage(new BigDecimal("70"));
                budget.setWantsPercentage(new BigDecimal("15"));
                budget.setSavingsPercentage(new BigDecimal("15"));
                break;

            case "custom":
                break;

            default:
                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid budget plan type"
                );
        }
    }

    public void validatePercentages(
            BigDecimal needs,
            BigDecimal wants,
            BigDecimal savings) {

        if (needs == null || wants == null || savings == null) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "All percentage values are required"
            );
        }

        if (needs.signum() < 0 ||
                wants.signum() < 0 ||
                savings.signum() < 0) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Percentages cannot be negative"
            );
        }

        BigDecimal total = needs.add(wants).add(savings);

        if (total.compareTo(new BigDecimal("100")) != 0) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Needs, Wants and Savings percentages must total 100%"
            );
        }
    }


    @Transactional(readOnly = true)
    public List<MonthlyBudget> getAllMonthlyBudgets(User currentUser) {

        return monthlyBudgetRepository.findAllByUser_Id(
            currentUser.getId()
        );
    }

    @Transactional(readOnly = true)
    public MonthlyBudget getMonthlyBudgetById(
            Long id, User currentUser) {

        return monthlyBudgetRepository
            .findByIdAndUser_Id(id, currentUser.getId())
            .orElseThrow(() -> new ResourceNotFoundException(
                "Monthly budget not found with id: " + id
            ));
    }

@Transactional
public MonthlyBudget createMonthlyBudget(
        MonthlyBudget budget, User currentUser) {

    applyPlanTemplate(budget);

    validatePercentages(
        budget.getNeedsPercentage(),
        budget.getWantsPercentage(),
        budget.getSavingsPercentage()
    );

    boolean alreadyExists =
        monthlyBudgetRepository.existsByUser_IdAndMonthAndYear(
            currentUser.getId(),
            budget.getMonth(),
            budget.getYear()
        );

    if (alreadyExists) {
        throw new ResponseStatusException(
            HttpStatus.CONFLICT,
            "A budget already exists for this month and year."
        );
    }

    budget.setUser(currentUser);

    return monthlyBudgetRepository.save(budget);
}

@Transactional
public MonthlyBudget updateMonthlyBudget(
        Long id,
        MonthlyBudget updatedBudget,
        User currentUser) {

    MonthlyBudget existingBudget =
        getMonthlyBudgetById(id, currentUser);

    applyPlanTemplate(updatedBudget);

    validatePercentages(
        updatedBudget.getNeedsPercentage(),
        updatedBudget.getWantsPercentage(),
        updatedBudget.getSavingsPercentage()
    );

    boolean alreadyExists =
        monthlyBudgetRepository
            .existsByUser_IdAndMonthAndYearAndIdNot(
                currentUser.getId(),
                updatedBudget.getMonth(),
                updatedBudget.getYear(),
                id
            );

    if (alreadyExists) {
        throw new ResponseStatusException(
            HttpStatus.CONFLICT,
            "Another budget already exists for this month and year."
        );
    }

    existingBudget.setMonth(updatedBudget.getMonth());
    existingBudget.setYear(updatedBudget.getYear());
    existingBudget.setPlanType(updatedBudget.getPlanType());
    existingBudget.setNeedsPercentage(
        updatedBudget.getNeedsPercentage()
    );
    existingBudget.setWantsPercentage(
        updatedBudget.getWantsPercentage()
    );
    existingBudget.setSavingsPercentage(
        updatedBudget.getSavingsPercentage()
    );

    return monthlyBudgetRepository.save(existingBudget);
}

    @Transactional(readOnly = true)
    public MonthlyBudgetSummaryDTO getBudgetSummary(
            Long id, User currentUser) {

        MonthlyBudget budget = getMonthlyBudgetById(id, currentUser);

        LocalDate startDate = LocalDate.of(
            budget.getYear(), budget.getMonth(), 1
        );

        LocalDate endDate = startDate.withDayOfMonth(
            startDate.lengthOfMonth()
        );

        BigDecimal monthlyIncome = incomeRepository
            .findByUser_IdAndDateBetween(
                currentUser.getId(),
                startDate,
                endDate
            )
            .stream()
            .map(income -> income.getAmount())
            .reduce(
                BigDecimal.ZERO,
                (first, second) -> first.add(second)
            );

        BigDecimal needsAmount = monthlyIncome
            .multiply(budget.getNeedsPercentage())
            .divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);

        BigDecimal wantsAmount = monthlyIncome
            .multiply(budget.getWantsPercentage())
            .divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);

        BigDecimal savingsTarget = monthlyIncome
            .multiply(budget.getSavingsPercentage())
            .divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);

        BigDecimal totalAllocated = allocationRepository
            .findByMonthlyBudgetId(id)
            .stream()
            .map(allocation -> allocation.getAmount())
            .reduce(
                BigDecimal.ZERO,
                (first, second) -> first.add(second)
            );

        BigDecimal remainingUnallocated = monthlyIncome
            .subtract(savingsTarget)
            .subtract(totalAllocated);

        MonthlyBudgetSummaryDTO summary = new MonthlyBudgetSummaryDTO();

        summary.setBudgetId(id);
        summary.setMonthlyIncome(monthlyIncome);
        summary.setNeedsAmount(needsAmount);
        summary.setWantsAmount(wantsAmount);
        summary.setSavingsTarget(savingsTarget);
        summary.setTotalAllocated(totalAllocated);
        summary.setRemainingUnallocated(remainingUnallocated);

        return summary;
    }


    @Transactional
    public void deleteMonthlyBudget(Long id, User currentUser) {

        MonthlyBudget budget = getMonthlyBudgetById(id, currentUser);

        boolean hasAllocations = !allocationRepository
            .findByMonthlyBudget_IdAndMonthlyBudget_User_Id(
                id,
                currentUser.getId()
            ).isEmpty();

        if (hasAllocations) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "This budget cannot be deleted because it contains allocations. Delete or move its allocations first."
            );
        }

        monthlyBudgetRepository.delete(budget);
    }
}
